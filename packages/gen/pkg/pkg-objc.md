---
title: objc
description: Objective-C interop. 153 public items.
---

```sh
blood pkg add objc
```

This page has the README from [pkg/objc](https://github.com/anomalyco/blood/tree/v0.0.27/pkg/objc) at v0.0.27, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Objective-C interop handles, `MainThread` / main-queue dispatch helpers, and the compiler-emitted `blood_objc_try` exception guards for Darwin (macOS and Apple app targets including iOS; `Foundation`).

## Files

- `objc.blood`, `retained.blood`, `block.blood` — Objective-C handles, retention, and blocks
- `cg.blood` — CoreGraphics 64-bit Darwin geometry types (`CgPoint`, `CgSize`, `CgRect`)
- `class_builder.blood` — runtime class registration
- `main_thread.blood` — main-thread affinity and `libdispatch` main-queue helpers (`dispatch_get_main_queue`, `dispatch_async_f`, `dispatch_async_main_f`)
- `try.blood` — `NSException` guard bridge over compiler-emitted `blood_objc_try`
- `weak.blood` — address-stable zeroing weak references (`Weak<T>`, `WeakSys`, `weak_new`, `weak_upgrade`, `weak_drop`)

## Block example

A minimal macOS package that captures a value in a repeatable block, runs it on an `NSOperationQueue` worker thread, and releases both the block and the queue (`ObjcBlock` and `Retained` are `linear`).

`package.blood` (omit `source: .Blood` when `objc` is a member of the same workspace):

```blood show
Package {
    name: "demo"
    entry: "demo.main"
    deps: [Dep { name: "objc", source: .Blood, allow_ffi: true }]
    ffi: Ffi {
        symbols: [
            "NSOperationQueue",
            "new",
            "addOperationWithBlock:",
            "waitUntilAllOperationsAreFinished",
            "_Block_copy",
            "pthread_main_np",
        ]
    }
}
```

`main.blood`:

```blood show
namespace demo

priv extern service Queue {
    @objc_class("NSOperationQueue") fn cls() -> objc.ObjcClass
    @objc("new") fn new(cls: objc.ObjcClass) -> objc.Retained<objc.AnyObj>
    @objc("addOperationWithBlock:") fn add(q: objc.Id<objc.AnyObj>, b: objc.ObjcBlock<fn() -> ()>)
    @objc("waitUntilAllOperationsAreFinished") fn wait(q: objc.Id<objc.AnyObj>)
    @objc_block("repeatable") fn block(f: () -> ()) -> objc.ObjcBlock<fn() -> ()>
    fn on_main() -> i32 = "pthread_main_np"
}

pub fn main() needs { std.sys.Stdio } {
    provide {
        Queue,
        objc.BlockSys,
        objc.DarwinBlockRuntime,
        objc.Runtime,
        objc.TryRuntime,
        objc.ArcRuntime,
        objc.DarwinArc,
    } {
        let base: u64 = 41
        let b = Queue.block() {
            std.sys.Stdio.eprintln("block: ${base + 1}, main: ${Queue.on_main()}")
        }
        defer objc.block_release(move b)

        let q = Queue.new(Queue.cls())
        defer objc.release(move q)

        objc.with_id(q) { id =>
            Queue.add(id, b)
            Queue.wait(id)
        }
    }
}
```

Run with:

```sh
blood pkg lock
blood check main.blood
blood build demo.main -o demo && ./demo
# block: 42, main: 0
```

- `objc` already links `Foundation` on macOS, so `demo` only lists its own selectors/classes, `pthread_main_np`, and `"_Block_copy"` (required by `@objc_block`).
- The `@objc_block` parameter uses a closure type (`() -> ()`), while the `ObjcBlock<...>` / `OnceBlock<...>` type argument must be a function type (`fn() -> ()`) because closures are second-class.
- For a single-shot block (traps on a second call; may also move owned captures), switch to `@objc_block("once")`, `objc.OnceBlock<fn() -> ()>`, and `objc.once_block_release(move b)`.
- External packages currently hit `std.Unsafe` refusals on 7 unused helpers in `class_builder.blood` under bare `blood check`; check `main.blood` directly or run `blood build` (inside the workspace, `blood check demo/` passes).

## Tests

```sh
blood check pkg/objc/
blood test pkg/objc/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="objc-ImmutableCopySendable"><a class="ref-name" href="#objc-ImmutableCopySendable">objc.ImmutableCopySendable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L144" target="_blank" rel="noopener" title="objc.ImmutableCopySendable on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub trait objc.ImmutableCopySendable
```

Sealed marker trait for Foundation value classes (`NsString`, `NsData`) whose Objective-C
type allows mutable subclasses (`NSMutableString`, `NSMutableData`) and therefore requires
an immutable `-copy` snapshot before entering `SendableRetained<T>`.

<div class="ref-item" id="objc-Sendable"><a class="ref-name" href="#objc-Sendable">objc.Sendable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L137" target="_blank" rel="noopener" title="objc.Sendable on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub trait objc.Sendable
```

Sealed marker trait for Objective-C object types that are intrinsically safe for
cross-thread transfer without defensive `-copy`. Mutable-subclassable Foundation types
(`NsString`, `NsData`) intentionally do NOT implement `Sendable`; convert them via
[`copy_into_sendable`] (`ImmutableCopySendable`), which invokes `-[obj copy]`.
AppKit UI classes (`NsWindow`, `NsView`) implement neither trait.


## Structs

<div class="ref-item" id="objc-AnyObj"><a class="ref-name" href="#objc-AnyObj">objc.AnyObj</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/objc.blood#L10" target="_blank" rel="noopener" title="objc.AnyObj on GitHub">pkg/objc/objc.blood ↗</a></div>

```blood sig
pub struct objc.AnyObj
```

<div class="ref-item" id="objc-BlockRef"><a class="ref-name" href="#objc-BlockRef">objc.BlockRef</a><a class="ref-of" href="#of-objc-BlockRef">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L22" target="_blank" rel="noopener" title="objc.BlockRef on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub linear struct objc.BlockRef<Sig>
```

Linear non-copyable borrowed view of a live heap `ObjcBlock<Sig>`; cannot escape `with_block_ref`.

<div class="ref-members" id="of-objc-BlockRef">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="objc-BlockRef-same" data-of="objc.BlockRef"><a class="ref-name" href="#objc-BlockRef-same">objc.BlockRef.same</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L103" target="_blank" rel="noopener" title="objc.BlockRef.same on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub fn objc.BlockRef.same<Sig>(a: BlockRef<Sig>, b: BlockRef<Sig>) -> bool
```

</div>

<div class="ref-item" id="objc-BlockView"><a class="ref-name" href="#objc-BlockView">objc.BlockView</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L20" target="_blank" rel="noopener" title="objc.BlockView on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub linear struct objc.BlockView<F>
```

Synchronous stack block (`_NSConcreteStackBlock`, zero heap allocation, valid strictly for one call).

<div class="ref-item" id="objc-CgPoint"><a class="ref-name" href="#objc-CgPoint">objc.CgPoint</a><a class="ref-of" href="#of-objc-CgPoint">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/cg.blood#L11" target="_blank" rel="noopener" title="objc.CgPoint on GitHub">pkg/objc/cg.blood ↗</a></div>

```blood sig
pub struct objc.CgPoint { x: f64, y: f64 }
```

A 2D point matching CoreGraphics `CGPoint` (16 bytes on 64-bit Darwin).

<div class="ref-members" id="of-objc-CgPoint">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="objc-CgPoint-new" data-of="objc.CgPoint"><a class="ref-name" href="#objc-CgPoint-new">objc.CgPoint.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/cg.blood#L38" target="_blank" rel="noopener" title="objc.CgPoint.new on GitHub">pkg/objc/cg.blood ↗</a></div>

```blood sig
pub fn objc.CgPoint.new(x: f64, y: f64) -> CgPoint
```

Constructs a `CgPoint` from `x` and `y` coordinates.

<div class="ref-item" id="objc-CgPoint-zero" data-of="objc.CgPoint"><a class="ref-name" href="#objc-CgPoint-zero">objc.CgPoint.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/cg.blood#L33" target="_blank" rel="noopener" title="objc.CgPoint.zero on GitHub">pkg/objc/cg.blood ↗</a></div>

```blood sig
pub fn objc.CgPoint.zero() -> CgPoint
```

Returns the origin point `(0.0, 0.0)`.

</div>

<div class="ref-item" id="objc-CgRect"><a class="ref-name" href="#objc-CgRect">objc.CgRect</a><a class="ref-of" href="#of-objc-CgRect">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/cg.blood#L27" target="_blank" rel="noopener" title="objc.CgRect on GitHub">pkg/objc/cg.blood ↗</a></div>

```blood sig
pub struct objc.CgRect { origin: CgPoint, size: CgSize }
```

A 2D rectangle matching CoreGraphics `CGRect` (32 bytes on 64-bit Darwin).

<div class="ref-members" id="of-objc-CgRect">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="objc-CgRect-new" data-of="objc.CgRect"><a class="ref-name" href="#objc-CgRect-new">objc.CgRect.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/cg.blood#L58" target="_blank" rel="noopener" title="objc.CgRect.new on GitHub">pkg/objc/cg.blood ↗</a></div>

```blood sig
pub fn objc.CgRect.new(x: f64, y: f64, width: f64, height: f64) -> CgRect
```

Constructs a `CgRect` from origin `(x, y)` and dimensions `(width, height)`.

<div class="ref-item" id="objc-CgRect-zero" data-of="objc.CgRect"><a class="ref-name" href="#objc-CgRect-zero">objc.CgRect.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/cg.blood#L53" target="_blank" rel="noopener" title="objc.CgRect.zero on GitHub">pkg/objc/cg.blood ↗</a></div>

```blood sig
pub fn objc.CgRect.zero() -> CgRect
```

Returns the zero rectangle at `(0.0, 0.0)` with size `(0.0, 0.0)`.

</div>

<div class="ref-item" id="objc-CgSize"><a class="ref-name" href="#objc-CgSize">objc.CgSize</a><a class="ref-of" href="#of-objc-CgSize">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/cg.blood#L19" target="_blank" rel="noopener" title="objc.CgSize on GitHub">pkg/objc/cg.blood ↗</a></div>

```blood sig
pub struct objc.CgSize { width: f64, height: f64 }
```

A 2D size matching CoreGraphics `CGSize` (16 bytes on 64-bit Darwin).

<div class="ref-members" id="of-objc-CgSize">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="objc-CgSize-new" data-of="objc.CgSize"><a class="ref-name" href="#objc-CgSize-new">objc.CgSize.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/cg.blood#L48" target="_blank" rel="noopener" title="objc.CgSize.new on GitHub">pkg/objc/cg.blood ↗</a></div>

```blood sig
pub fn objc.CgSize.new(width: f64, height: f64) -> CgSize
```

Constructs a `CgSize` from `width` and `height`.

<div class="ref-item" id="objc-CgSize-zero" data-of="objc.CgSize"><a class="ref-name" href="#objc-CgSize-zero">objc.CgSize.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/cg.blood#L43" target="_blank" rel="noopener" title="objc.CgSize.zero on GitHub">pkg/objc/cg.blood ↗</a></div>

```blood sig
pub fn objc.CgSize.zero() -> CgSize
```

Returns the zero size `(0.0, 0.0)`.

</div>

<div class="ref-item" id="objc-ClassBuilder"><a class="ref-name" href="#objc-ClassBuilder">objc.ClassBuilder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L36" target="_blank" rel="noopener" title="objc.ClassBuilder on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub linear struct objc.ClassBuilder
```

An unregistered class pair under construction; end it with `register_class` or `dispose_class`.

<div class="ref-item" id="objc-DispatchQueue"><a class="ref-name" href="#objc-DispatchQueue">objc.DispatchQueue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L221" target="_blank" rel="noopener" title="objc.DispatchQueue on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub struct objc.DispatchQueue
```

<div class="ref-item" id="objc-DispatchQueueRaw"><a class="ref-name" href="#objc-DispatchQueueRaw">objc.DispatchQueueRaw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L19" target="_blank" rel="noopener" title="objc.DispatchQueueRaw on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
pub struct objc.DispatchQueueRaw
```

Opaque marker for Darwin's static `struct dispatch_queue_s` (`&_dispatch_main_q`).

<div class="ref-item" id="objc-Exception"><a class="ref-name" href="#objc-Exception">objc.Exception</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/try.blood#L23" target="_blank" rel="noopener" title="objc.Exception on GitHub">pkg/objc/try.blood ↗</a></div>

```blood sig
pub struct objc.Exception { name: str, reason: str }
```

An Objective-C `NSException` caught at the FFI boundary.

<div class="ref-item" id="objc-Id"><a class="ref-name" href="#objc-Id">objc.Id</a><a class="ref-of" href="#of-objc-Id">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L10" target="_blank" rel="noopener" title="objc.Id on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub linear struct objc.Id<T>
```

Linear non-copyable borrowed Objective-C pointer; cannot escape a scoped `with_id` closure.

<div class="ref-members" id="of-objc-Id">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="objc-Id-same" data-of="objc.Id"><a class="ref-name" href="#objc-Id-same">objc.Id.same</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L119" target="_blank" rel="noopener" title="objc.Id.same on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.Id.same<T>(a: Id<T>, b: Id<T>) -> bool
```

</div>

<div class="ref-item" id="objc-Imp"><a class="ref-name" href="#objc-Imp">objc.Imp</a><a class="ref-of" href="#of-objc-Imp">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L39" target="_blank" rel="noopener" title="objc.Imp on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub struct objc.Imp
```

A method implementation (`IMP`): the address of an `@c_fn`, never `NULL`.

<div class="ref-members" id="of-objc-Imp">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="objc-Imp-from_c_fn" data-of="objc.Imp"><a class="ref-name" href="#objc-Imp-from_c_fn">objc.Imp.from_c_fn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L122" target="_blank" rel="noopener" title="objc.Imp.from_c_fn on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.Imp.from_c_fn<F>(f: std.ffi.CFn<F>) -> Option<Imp>
```

The `IMP` at `f`'s address, or `None` for a null `CFn`.

</div>

<div class="ref-item" id="objc-Ivar"><a class="ref-name" href="#objc-Ivar">objc.Ivar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L45" target="_blank" rel="noopener" title="objc.Ivar on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub struct objc.Ivar
```

An instance variable's byte offset from its object's base address.

<div class="ref-item" id="objc-MtlCommandQueue"><a class="ref-name" href="#objc-MtlCommandQueue">objc.MtlCommandQueue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L211" target="_blank" rel="noopener" title="objc.MtlCommandQueue on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub struct objc.MtlCommandQueue
```

<div class="ref-item" id="objc-MtlDevice"><a class="ref-name" href="#objc-MtlDevice">objc.MtlDevice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L209" target="_blank" rel="noopener" title="objc.MtlDevice on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub struct objc.MtlDevice
```

Standard phantom markers for thread-safe Apple objects (`Sendable`), copy-on-send Foundation
value classes (`ImmutableCopySendable`), and main-thread AppKit objects.
Note: `MtlTexture` is safe to share across threads for Metal command encoding; callers using
`MTLStorageModeShared` CPU mappings must synchronize host reads/writes externally.

<div class="ref-item" id="objc-MtlTexture"><a class="ref-name" href="#objc-MtlTexture">objc.MtlTexture</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L213" target="_blank" rel="noopener" title="objc.MtlTexture on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub struct objc.MtlTexture
```

<div class="ref-item" id="objc-NsData"><a class="ref-name" href="#objc-NsData">objc.NsData</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L217" target="_blank" rel="noopener" title="objc.NsData on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub struct objc.NsData
```

<div class="ref-item" id="objc-NsString"><a class="ref-name" href="#objc-NsString">objc.NsString</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L215" target="_blank" rel="noopener" title="objc.NsString on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub struct objc.NsString
```

<div class="ref-item" id="objc-NsUrl"><a class="ref-name" href="#objc-NsUrl">objc.NsUrl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L219" target="_blank" rel="noopener" title="objc.NsUrl on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub struct objc.NsUrl
```

<div class="ref-item" id="objc-NsView"><a class="ref-name" href="#objc-NsView">objc.NsView</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L225" target="_blank" rel="noopener" title="objc.NsView on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub struct objc.NsView
```

<div class="ref-item" id="objc-NsWindow"><a class="ref-name" href="#objc-NsWindow">objc.NsWindow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L223" target="_blank" rel="noopener" title="objc.NsWindow on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub struct objc.NsWindow
```

<div class="ref-item" id="objc-ObjcBlock"><a class="ref-name" href="#objc-ObjcBlock">objc.ObjcBlock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L24" target="_blank" rel="noopener" title="objc.ObjcBlock on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub linear struct objc.ObjcBlock<Sig>
```

Repeatable heap block (`_Block_copy`, linear owner; `Pinned` in `own/types.blood`).

<div class="ref-item" id="objc-ObjcClass"><a class="ref-name" href="#objc-ObjcClass">objc.ObjcClass</a><a class="ref-of" href="#of-objc-ObjcClass">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/objc.blood#L5" target="_blank" rel="noopener" title="objc.ObjcClass on GitHub">pkg/objc/objc.blood ↗</a></div>

```blood sig
pub struct objc.ObjcClass
```

<div class="ref-members" id="of-objc-ObjcClass">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="objc-ObjcClass-same" data-of="objc.ObjcClass"><a class="ref-name" href="#objc-ObjcClass-same">objc.ObjcClass.same</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L126" target="_blank" rel="noopener" title="objc.ObjcClass.same on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.ObjcClass.same(a: ObjcClass, b: ObjcClass) -> bool
```

</div>

<div class="ref-item" id="objc-ObjcProtocol"><a class="ref-name" href="#objc-ObjcProtocol">objc.ObjcProtocol</a><a class="ref-of" href="#of-objc-ObjcProtocol">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L42" target="_blank" rel="noopener" title="objc.ObjcProtocol on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub struct objc.ObjcProtocol
```

A runtime `Protocol *`.

<div class="ref-members" id="of-objc-ObjcProtocol">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="objc-ObjcProtocol-same" data-of="objc.ObjcProtocol"><a class="ref-name" href="#objc-ObjcProtocol-same">objc.ObjcProtocol.same</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L127" target="_blank" rel="noopener" title="objc.ObjcProtocol.same on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.ObjcProtocol.same(a: ObjcProtocol, b: ObjcProtocol) -> bool
```

</div>

<div class="ref-item" id="objc-ObjcSel"><a class="ref-name" href="#objc-ObjcSel">objc.ObjcSel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/objc.blood#L7" target="_blank" rel="noopener" title="objc.ObjcSel on GitHub">pkg/objc/objc.blood ↗</a></div>

```blood sig
pub struct objc.ObjcSel
```

<div class="ref-item" id="objc-OffMainThread"><a class="ref-name" href="#objc-OffMainThread">objc.OffMainThread</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L14" target="_blank" rel="noopener" title="objc.OffMainThread on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
pub struct objc.OffMainThread
```

Failure returned when a runtime main-thread check runs off the Darwin main thread.

<div class="ref-item" id="objc-OnceBlock"><a class="ref-name" href="#objc-OnceBlock">objc.OnceBlock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L26" target="_blank" rel="noopener" title="objc.OnceBlock on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub linear struct objc.OnceBlock<Sig>
```

Single-shot heap block (`_Block_copy`, atomic one-shot claim, linear owner; `Pinned` in `own/types.blood`).

<div class="ref-item" id="objc-RawException"><a class="ref-name" href="#objc-RawException">objc.RawException</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/try.blood#L11" target="_blank" rel="noopener" title="objc.RawException on GitHub">pkg/objc/try.blood ↗</a></div>

```blood sig
pub linear struct objc.RawException
```

Sealed linear retained `id` (the object an Objective-C `@throw` raised) consumed by `finish_try`
so a caught exception can neither be forged, double-released, nor silently leaked on any branch
(including `rc == 0`).

<div class="ref-item" id="objc-Retained"><a class="ref-name" href="#objc-Retained">objc.Retained</a><a class="ref-of" href="#of-objc-Retained">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L12" target="_blank" rel="noopener" title="objc.Retained on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub linear struct objc.Retained<T>
```

Linear `+1` Objective-C owner (pinned to current thread).

<div class="ref-members" id="of-objc-Retained">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="objc-Retained-same" data-of="objc.Retained"><a class="ref-name" href="#objc-Retained-same">objc.Retained.same</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L120" target="_blank" rel="noopener" title="objc.Retained.same on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.Retained.same<T>(a: Retained<T>, b: Retained<T>) -> bool
```

</div>

<div class="ref-item" id="objc-SendableRetained"><a class="ref-name" href="#objc-SendableRetained">objc.SendableRetained</a><a class="ref-of" href="#of-objc-SendableRetained">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L152" target="_blank" rel="noopener" title="objc.SendableRetained on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub linear struct objc.SendableRetained<T>
```

Thread-safe `+1` Objective-C owner (`linear`, structurally `Portable` via its `u64` handle).
Constructible only for `Sendable` types (`into_sendable`) or via defensive `-copy` on
`ImmutableCopySendable` types (`copy_into_sendable`). `Id<T>` and `Retained<T>` remain
`Pinned` so main-thread AppKit objects can never cross threads.

<div class="ref-members" id="of-objc-SendableRetained">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="objc-SendableRetained-same" data-of="objc.SendableRetained"><a class="ref-name" href="#objc-SendableRetained-same">objc.SendableRetained.same</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L188" target="_blank" rel="noopener" title="objc.SendableRetained.same on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.SendableRetained.same<T>(a: SendableRetained<T>, b: SendableRetained<T>) -> bool
```

</div>

<div class="ref-item" id="objc-Weak"><a class="ref-name" href="#objc-Weak">objc.Weak</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/weak.blood#L19" target="_blank" rel="noopener" title="objc.Weak on GitHub">pkg/objc/weak.blood ↗</a></div>

```blood sig
pub linear struct objc.Weak<T>
```

Linear, address-stable Objective-C zeroing weak reference.

`slot` points to a heap-allocated 8-byte `id __weak` cell (`0` is invalid / empty).
Consume with [`weak_drop`] to unregister the slot from `libobjc` and free the cell.


## Enums

<div class="ref-item" id="objc-ClassError"><a class="ref-name" href="#objc-ClassError">objc.ClassError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L13" target="_blank" rel="noopener" title="objc.ClassError on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub enum objc.ClassError { InvalidName, InvalidTypes, InvalidAlignment, NullImp, AlreadyExists, AddFailed, InvalidIvar, AllocateFailed }
```

Why a `ClassBuilder` step or lookup was refused.

- `InvalidName`: A class, ivar or protocol name that is empty or holds a NUL byte.
- `InvalidTypes`: A type encoding that is empty or holds a NUL byte.
- `InvalidAlignment`: An ivar alignment that is not a power of two in `1..=65536`.
- `NullImp`: An `Imp` whose address is `NULL`.
- `AlreadyExists`: A class of that name already exists.
- `AddFailed`: The runtime answered `NO`: the ivar, method or protocol is already on the class.
- `InvalidIvar`: A zero-size ivar, or one whose aligned cumulative instance size exceeds `0x7FFF_FFFF` bytes (`objc4` keeps ivar sizes and offsets in 32 bits).
- `AllocateFailed`: A null superclass, or `objc_allocateClassPair` refused a name no class holds yet.


## Services

<div class="ref-item" id="objc-ArcRuntime"><a class="ref-name" href="#objc-ArcRuntime">objc.ArcRuntime</a><a class="ref-of" href="#of-objc-ArcRuntime">2 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L18" target="_blank" rel="noopener" title="objc.ArcRuntime on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub extern service objc.ArcRuntime
```

<div class="ref-members" id="of-objc-ArcRuntime">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="objc-ArcRuntime-release_raw" data-of="objc.ArcRuntime"><a class="ref-name" href="#objc-ArcRuntime-release_raw">objc.ArcRuntime.release_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L20" target="_blank" rel="noopener" title="objc.ArcRuntime.release_raw on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
fn objc.ArcRuntime.release_raw(obj: ArcRaw)
```

<div class="ref-item" id="objc-ArcRuntime-retain_raw" data-of="objc.ArcRuntime"><a class="ref-name" href="#objc-ArcRuntime-retain_raw">objc.ArcRuntime.retain_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L19" target="_blank" rel="noopener" title="objc.ArcRuntime.retain_raw on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
fn objc.ArcRuntime.retain_raw(obj: ArcRaw) -> std.Option<ArcRaw>
```

</div>

<div class="ref-item" id="objc-AutoreleasePool"><a class="ref-name" href="#objc-AutoreleasePool">objc.AutoreleasePool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/objc.blood#L46" target="_blank" rel="noopener" title="objc.AutoreleasePool on GitHub">pkg/objc/objc.blood ↗</a></div>

```blood sig
pub service objc.AutoreleasePool
```

Sealed autorelease pool capability. External namespaces cannot implement this service or
push/pop `PoolToken` handles directly; live code binds `DarwinAutoreleasePool` (requiring
`Runtime`) and enters pools via `with_autorelease_pool`.

<div class="ref-item" id="objc-BlockRuntime"><a class="ref-name" href="#objc-BlockRuntime">objc.BlockRuntime</a><a class="ref-of" href="#of-objc-BlockRuntime">2 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L38" target="_blank" rel="noopener" title="objc.BlockRuntime on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub service objc.BlockRuntime
```

Sealed Objective-C block runtime service.

<div class="ref-members" id="of-objc-BlockRuntime">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="objc-BlockRuntime-copy_ptr" data-of="objc.BlockRuntime"><a class="ref-name" href="#objc-BlockRuntime-copy_ptr">objc.BlockRuntime.copy_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L40" target="_blank" rel="noopener" title="objc.BlockRuntime.copy_ptr on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
fn objc.BlockRuntime.copy_ptr(move blk: BlockRaw) -> std.Option<BlockRaw>
```

<div class="ref-item" id="objc-BlockRuntime-release_ptr" data-of="objc.BlockRuntime"><a class="ref-name" href="#objc-BlockRuntime-release_ptr">objc.BlockRuntime.release_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L41" target="_blank" rel="noopener" title="objc.BlockRuntime.release_ptr on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
fn objc.BlockRuntime.release_ptr(move blk: BlockRaw)
```

</div>

<div class="ref-item" id="objc-BlockSys"><a class="ref-name" href="#objc-BlockSys">objc.BlockSys</a><a class="ref-of" href="#of-objc-BlockSys">2 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L32" target="_blank" rel="noopener" title="objc.BlockSys on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub extern service objc.BlockSys
```

<div class="ref-members" id="of-objc-BlockSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="objc-BlockSys-copy_raw" data-of="objc.BlockSys"><a class="ref-name" href="#objc-BlockSys-copy_raw">objc.BlockSys.copy_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L33" target="_blank" rel="noopener" title="objc.BlockSys.copy_raw on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
fn objc.BlockSys.copy_raw(blk: BlockRaw) -> std.Option<BlockRaw>
```

<div class="ref-item" id="objc-BlockSys-release_raw" data-of="objc.BlockSys"><a class="ref-name" href="#objc-BlockSys-release_raw">objc.BlockSys.release_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L34" target="_blank" rel="noopener" title="objc.BlockSys.release_raw on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
fn objc.BlockSys.release_raw(blk: BlockRaw)
```

</div>

<div class="ref-item" id="objc-ClassRuntime"><a class="ref-name" href="#objc-ClassRuntime">objc.ClassRuntime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L73" target="_blank" rel="noopener" title="objc.ClassRuntime on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub extern service objc.ClassRuntime
```

<div class="ref-item" id="objc-MainQueueSys"><a class="ref-name" href="#objc-MainQueueSys">objc.MainQueueSys</a><a class="ref-of" href="#of-objc-MainQueueSys">2 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L36" target="_blank" rel="noopener" title="objc.MainQueueSys on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
pub shareable extern service objc.MainQueueSys
```

Low-level Darwin `libdispatch` main-queue bindings (`_dispatch_main_q`, `dispatch_async_f`).
`shareable` so background Blood tasks can wake AppKit/UIKit on the main queue.
`@target(os: "macos")` covers every Darwin target (`os_tag() == 1`: macOS, iOS, simulators, Catalyst).

<div class="ref-members" id="of-objc-MainQueueSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="objc-MainQueueSys-async_f" data-of="objc.MainQueueSys"><a class="ref-name" href="#objc-MainQueueSys-async_f">objc.MainQueueSys.async_f</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L39" target="_blank" rel="noopener" title="objc.MainQueueSys.async_f on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
fn objc.MainQueueSys.async_f(queue: std.ffi.Ptr<DispatchQueueRaw>, ctx: std.Option<std.ffi.Ptr<u8>>, work: std.ffi.CFn<fn(std.Option<std.ffi.Ptr<u8>>) -> ()>)
```

<div class="ref-item" id="objc-MainQueueSys-main_queue_ptr" data-of="objc.MainQueueSys"><a class="ref-name" href="#objc-MainQueueSys-main_queue_ptr">objc.MainQueueSys.main_queue_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L38" target="_blank" rel="noopener" title="objc.MainQueueSys.main_queue_ptr on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
fn objc.MainQueueSys.main_queue_ptr() -> std.ffi.Ptr<DispatchQueueRaw>
```

</div>

<div class="ref-item" id="objc-MainThread"><a class="ref-name" href="#objc-MainThread">objc.MainThread</a><a class="ref-of" href="#of-objc-MainThread">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L22" target="_blank" rel="noopener" title="objc.MainThread on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
pub service objc.MainThread
```

Sealed proof that execution is on the Darwin main thread (AppKit / UIKit).

<div class="ref-members" id="of-objc-MainThread">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="objc-MainThread-is_main_thread" data-of="objc.MainThread"><a class="ref-name" href="#objc-MainThread-is_main_thread">objc.MainThread.is_main_thread</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L25" target="_blank" rel="noopener" title="objc.MainThread.is_main_thread on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
fn objc.MainThread.is_main_thread() -> bool
```

Returns `true` when executing on the main thread (`pthread_main_np() != 0` on Darwin).

</div>

<div class="ref-item" id="objc-MainThreadSys"><a class="ref-name" href="#objc-MainThreadSys">objc.MainThreadSys</a><a class="ref-of" href="#of-objc-MainThreadSys">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L28" target="_blank" rel="noopener" title="objc.MainThreadSys on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
pub extern service objc.MainThreadSys
```

<div class="ref-members" id="of-objc-MainThreadSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="objc-MainThreadSys-pthread_main_np" data-of="objc.MainThreadSys"><a class="ref-name" href="#objc-MainThreadSys-pthread_main_np">objc.MainThreadSys.pthread_main_np</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L29" target="_blank" rel="noopener" title="objc.MainThreadSys.pthread_main_np on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
fn objc.MainThreadSys.pthread_main_np() -> i32
```

</div>

<div class="ref-item" id="objc-ObjcArc"><a class="ref-name" href="#objc-ObjcArc">objc.ObjcArc</a><a class="ref-of" href="#of-objc-ObjcArc">3 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L24" target="_blank" rel="noopener" title="objc.ObjcArc on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub service objc.ObjcArc
```

Sealed ARC runtime service. External namespaces cannot substitute a leaking layer.

<div class="ref-members" id="of-objc-ObjcArc">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="objc-ObjcArc-copy_ptr" data-of="objc.ObjcArc"><a class="ref-name" href="#objc-ObjcArc-copy_ptr">objc.ObjcArc.copy_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L28" target="_blank" rel="noopener" title="objc.ObjcArc.copy_ptr on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
fn objc.ObjcArc.copy_ptr(move obj: ArcRaw) -> std.Option<ArcRaw>
```

<div class="ref-item" id="objc-ObjcArc-release_ptr" data-of="objc.ObjcArc"><a class="ref-name" href="#objc-ObjcArc-release_ptr">objc.ObjcArc.release_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L27" target="_blank" rel="noopener" title="objc.ObjcArc.release_ptr on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
fn objc.ObjcArc.release_ptr(move obj: ArcRaw)
```

<div class="ref-item" id="objc-ObjcArc-retain_ptr" data-of="objc.ObjcArc"><a class="ref-name" href="#objc-ObjcArc-retain_ptr">objc.ObjcArc.retain_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L26" target="_blank" rel="noopener" title="objc.ObjcArc.retain_ptr on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
fn objc.ObjcArc.retain_ptr(move obj: ArcRaw) -> std.Option<ArcRaw>
```

</div>

<div class="ref-item" id="objc-Runtime"><a class="ref-name" href="#objc-Runtime">objc.Runtime</a><a class="ref-of" href="#of-objc-Runtime">2 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/objc.blood#L18" target="_blank" rel="noopener" title="objc.Runtime on GitHub">pkg/objc/objc.blood ↗</a></div>

```blood sig
pub extern service objc.Runtime
```

<div class="ref-members" id="of-objc-Runtime">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="objc-Runtime-get_class" data-of="objc.Runtime"><a class="ref-name" href="#objc-Runtime-get_class">objc.Runtime.get_class</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/objc.blood#L22" target="_blank" rel="noopener" title="objc.Runtime.get_class on GitHub">pkg/objc/objc.blood ↗</a></div>

```blood sig
fn objc.Runtime.get_class(name: std.ffi.CStr) -> std.Option<ObjcClass>
```

<div class="ref-item" id="objc-Runtime-sel_register" data-of="objc.Runtime"><a class="ref-name" href="#objc-Runtime-sel_register">objc.Runtime.sel_register</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/objc.blood#L21" target="_blank" rel="noopener" title="objc.Runtime.sel_register on GitHub">pkg/objc/objc.blood ↗</a></div>

```blood sig
fn objc.Runtime.sel_register(name: std.ffi.CStr) -> ObjcSel
```

</div>

<div class="ref-item" id="objc-TryRuntime"><a class="ref-name" href="#objc-TryRuntime">objc.TryRuntime</a><a class="ref-of" href="#of-objc-TryRuntime">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/try.blood#L30" target="_blank" rel="noopener" title="objc.TryRuntime on GitHub">pkg/objc/try.blood ↗</a></div>

```blood sig
pub extern service objc.TryRuntime
```

<div class="ref-members" id="of-objc-TryRuntime">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="objc-TryRuntime-run_try_c_fn" data-of="objc.TryRuntime"><a class="ref-name" href="#objc-TryRuntime-run_try_c_fn">objc.TryRuntime.run_try_c_fn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/try.blood#L33" target="_blank" rel="noopener" title="objc.TryRuntime.run_try_c_fn on GitHub">pkg/objc/try.blood ↗</a></div>

```blood sig
fn objc.TryRuntime.run_try_c_fn(body: std.ffi.CFn<fn(std.Option<std.ffi.Ptr<u8>>) -> ()>, arg: std.Option<TryArgPtr>, mut out_exc: std.Option<RawExceptionSlot>) -> i32
```

`body` receives the opaque `void *` context as a nullable pointer, matching the C signature
`void (*body)(void *)` where `ctx` may be `NULL` (when `arg == 0`).

</div>

<div class="ref-item" id="objc-WeakSys"><a class="ref-name" href="#objc-WeakSys">objc.WeakSys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/weak.blood#L24" target="_blank" rel="noopener" title="objc.WeakSys on GitHub">pkg/objc/weak.blood ↗</a></div>

```blood sig
pub extern service objc.WeakSys
```

Low-level Darwin weak-reference runtime and heap-slot allocator bindings.
`@target(os: "macos")` covers every Darwin target (`os_tag() == 1`: macOS, iOS, simulators, Catalyst).


## Layers

<div class="ref-item" id="objc-DarwinArc"><a class="ref-name" href="#objc-DarwinArc">objc.DarwinArc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L31" target="_blank" rel="noopener" title="objc.DarwinArc on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub layer objc.DarwinArc: ObjcArc needs { ArcRuntime, TryRuntime, Runtime }
```

<div class="ref-item" id="objc-DarwinAutoreleasePool"><a class="ref-name" href="#objc-DarwinAutoreleasePool">objc.DarwinAutoreleasePool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/objc.blood#L52" target="_blank" rel="noopener" title="objc.DarwinAutoreleasePool on GitHub">pkg/objc/objc.blood ↗</a></div>

```blood sig
pub layer objc.DarwinAutoreleasePool: AutoreleasePool needs { Runtime }
```

<div class="ref-item" id="objc-DarwinBlockRuntime"><a class="ref-name" href="#objc-DarwinBlockRuntime">objc.DarwinBlockRuntime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L44" target="_blank" rel="noopener" title="objc.DarwinBlockRuntime on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub layer objc.DarwinBlockRuntime: BlockRuntime needs { BlockSys }
```

<div class="ref-item" id="objc-DarwinMainThread"><a class="ref-name" href="#objc-DarwinMainThread">objc.DarwinMainThread</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L43" target="_blank" rel="noopener" title="objc.DarwinMainThread on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
pub layer objc.DarwinMainThread: MainThread needs { MainThreadSys }
```

Live Darwin provider for `MainThread`. Attainable only where `MainThreadSys` is held.


## Functions

<div class="ref-item" id="objc-add_class_method"><a class="ref-name" href="#objc-add_class_method">objc.add_class_method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L231" target="_blank" rel="noopener" title="objc.add_class_method on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.add_class_method(mut b: ClassBuilder, sel: ObjcSel, imp: Imp, types: str) -> Result<(), ClassError> needs { ClassRuntime, std.Unsafe }
```

Adds class method `sel` to the metaclass. Unsafe for the same reason as `add_method`.

<div class="ref-item" id="objc-add_ivar"><a class="ref-name" href="#objc-add_ivar">objc.add_ivar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L157" target="_blank" rel="noopener" title="objc.add_ivar on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.add_ivar(mut b: ClassBuilder, name: str, size: u64, align_bytes: u64, types: str) -> Result<(), ClassError> needs { ClassRuntime }
```

Adds instance variable `name` of `size` (`1..=0x7FFF_FFFF`) bytes aligned to `align_bytes`, encoded as `types`.
An object-typed (`"@"`) ivar gets no ARC strong/weak layout: the runtime never retains or releases it.
Refuses layouts whose aligned cumulative instance size exceeds `0x7FFF_FFFF` bytes without mutating `b`.

<div class="ref-item" id="objc-add_method"><a class="ref-name" href="#objc-add_method">objc.add_method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L226" target="_blank" rel="noopener" title="objc.add_method on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.add_method(mut b: ClassBuilder, sel: ObjcSel, imp: Imp, types: str) -> Result<(), ClassError> needs { ClassRuntime, std.Unsafe }
```

Adds instance method `sel`. Unsafe: `imp`'s C signature must be `types` (`self`, `_cmd`, args).

<div class="ref-item" id="objc-add_protocol"><a class="ref-name" href="#objc-add_protocol">objc.add_protocol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L236" target="_blank" rel="noopener" title="objc.add_protocol on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.add_protocol(mut b: ClassBuilder, proto: ObjcProtocol) -> Result<(), ClassError> needs { ClassRuntime }
```

Declares conformance to `proto`; `AddFailed` when the class already conforms.

<div class="ref-item" id="objc-align_to_log2"><a class="ref-name" href="#objc-align_to_log2">objc.align_to_log2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L103" target="_blank" rel="noopener" title="objc.align_to_log2 on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.align_to_log2(align_bytes: u64) -> Option<u8>
```

`class_addIvar` takes `log2(alignment)`, not bytes: `8` must cross as `3`, or the ivar lands
256-byte aligned. `None` for `0`, a non-power of two, or anything above `65536`.

<div class="ref-item" id="objc-allocate_class"><a class="ref-name" href="#objc-allocate_class">objc.allocate_class</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L130" target="_blank" rel="noopener" title="objc.allocate_class on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.allocate_class(superclass: ObjcClass, name: str) -> Result<ClassBuilder, ClassError> needs { ClassRuntime }
```

A new class pair named `name` under `superclass`, not yet registered.

<div class="ref-item" id="objc-block_clone"><a class="ref-name" href="#objc-block_clone">objc.block_clone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L105" target="_blank" rel="noopener" title="objc.block_clone on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub fn objc.block_clone<Sig>(b: ObjcBlock<Sig>) -> ObjcBlock<Sig> needs { BlockRuntime }
```

<div class="ref-item" id="objc-block_release"><a class="ref-name" href="#objc-block_release">objc.block_release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L109" target="_blank" rel="noopener" title="objc.block_release on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub fn objc.block_release<Sig>(move b: ObjcBlock<Sig>) needs { BlockRuntime }
```

<div class="ref-item" id="objc-class_conforms_to_protocol"><a class="ref-name" href="#objc-class_conforms_to_protocol">objc.class_conforms_to_protocol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L288" target="_blank" rel="noopener" title="objc.class_conforms_to_protocol on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.class_conforms_to_protocol(cls: ObjcClass, proto: ObjcProtocol) -> bool needs { ClassRuntime }
```

<div class="ref-item" id="objc-class_instance_size"><a class="ref-name" href="#objc-class_instance_size">objc.class_instance_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L287" target="_blank" rel="noopener" title="objc.class_instance_size on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.class_instance_size(cls: ObjcClass) -> u64 needs { ClassRuntime }
```

<div class="ref-item" id="objc-class_ivar"><a class="ref-name" href="#objc-class_ivar">objc.class_ivar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L268" target="_blank" rel="noopener" title="objc.class_ivar on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.class_ivar(cls: ObjcClass, name: str) -> Option<Ivar> needs { ClassRuntime }
```

`cls`'s ivar named `name` (searched up the superclass chain), or `None`.

<div class="ref-item" id="objc-class_name"><a class="ref-name" href="#objc-class_name">objc.class_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L286" target="_blank" rel="noopener" title="objc.class_name on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.class_name(cls: ObjcClass) -> str needs { ClassRuntime }
```

<div class="ref-item" id="objc-class_superclass"><a class="ref-name" href="#objc-class_superclass">objc.class_superclass</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L283" target="_blank" rel="noopener" title="objc.class_superclass on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.class_superclass(cls: ObjcClass) -> Option<ObjcClass> needs { ClassRuntime }
```

`cls`'s superclass, or `None` for a root class (and always off Darwin).

<div class="ref-item" id="objc-copy_into_sendable"><a class="ref-name" href="#objc-copy_into_sendable">objc.copy_into_sendable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L162" target="_blank" rel="noopener" title="objc.copy_into_sendable on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.copy_into_sendable<T: ImmutableCopySendable>(move r: Retained<T>) -> Option<SendableRetained<T>> needs { ObjcArc }
```

Snapshot `r` via `-[obj copy]` (O(1) retain for already-immutable instances, fresh immutable
copy for `NSMutableString`/`NSMutableData`) and release `r` unconditionally before returning.
Returns `None` if `copy` returns `nil`, is unsupported, or raises an exception.

<div class="ref-item" id="objc-dispatch_async_f"><a class="ref-name" href="#objc-dispatch_async_f">objc.dispatch_async_f</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L69" target="_blank" rel="noopener" title="objc.dispatch_async_f on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
pub fn objc.dispatch_async_f(queue: std.ffi.Ptr<DispatchQueueRaw>, ctx: Option<std.ffi.Ptr<u8>>, work: std.ffi.CFn<fn(Option<std.ffi.Ptr<u8>>) -> ()>) -> bool needs { MainQueueSys }
```

Submits `work(ctx)` to `queue` asynchronously via `dispatch_async_f`.
Returns `false` when `queue` or `work` is null or off Darwin. If `ctx` is `Some`, the
pointee must remain valid until `work` completes on the target queue; `work` is a `@c_fn`
and receives no automatic Blood `Arena` or `AutoreleasePool`.

<div class="ref-item" id="objc-dispatch_async_main_f"><a class="ref-name" href="#objc-dispatch_async_main_f">objc.dispatch_async_main_f</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L82" target="_blank" rel="noopener" title="objc.dispatch_async_main_f on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
pub fn objc.dispatch_async_main_f(ctx: Option<std.ffi.Ptr<u8>>, work: std.ffi.CFn<fn(Option<std.ffi.Ptr<u8>>) -> ()>) -> bool needs { MainQueueSys }
```

Submits `work(ctx)` to Darwin's main dispatch queue (`&_dispatch_main_q`) via `dispatch_async_f`
to wake AppKit/UIKit from any thread or background task. Returns `false` if `work` is null or
off Darwin.

<div class="ref-item" id="objc-dispatch_get_main_queue"><a class="ref-name" href="#objc-dispatch_get_main_queue">objc.dispatch_get_main_queue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L61" target="_blank" rel="noopener" title="objc.dispatch_get_main_queue on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
pub fn objc.dispatch_get_main_queue() -> Option<std.ffi.Ptr<DispatchQueueRaw>> needs { MainQueueSys }
```

Returns the process main dispatch queue (`&_dispatch_main_q`, equivalent to C's inline
`dispatch_get_main_queue()`) on Darwin targets, or `None` off Darwin.

<div class="ref-item" id="objc-dispose_class"><a class="ref-name" href="#objc-dispose_class">objc.dispose_class</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L250" target="_blank" rel="noopener" title="objc.dispose_class on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.dispose_class(move b: ClassBuilder) needs { ClassRuntime }
```

Destroys the unregistered class pair, ending the builder; its name becomes free again.

<div class="ref-item" id="objc-enc_bool"><a class="ref-name" href="#objc-enc_bool">objc.enc_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L66" target="_blank" rel="noopener" title="objc.enc_bool on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.enc_bool(arch: std.os.CpuArch) -> str
```

`BOOL`'s encoding: `_Bool` (`B`) on arm64, `signed char` (`c`) on x86_64 macOS.

<div class="ref-item" id="objc-end_autoreleased"><a class="ref-name" href="#objc-end_autoreleased">objc.end_autoreleased</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L79" target="_blank" rel="noopener" title="objc.end_autoreleased on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.end_autoreleased<T>(move id: Id<T>) needs { AutoreleasePool }
```

Discharge a linear autoreleased `Id<T>` returned directly from an `@objc` call.
Cannot be called on a view-borrowed `Id<T>` inside `with_id` (requires `move`).

<div class="ref-item" id="objc-finish_try"><a class="ref-name" href="#objc-finish_try">objc.finish_try</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/try.blood#L126" target="_blank" rel="noopener" title="objc.finish_try on GitHub">pkg/objc/try.blood ↗</a></div>

```blood sig
pub fn objc.finish_try(rc: i32, move raw_exc: Option<RawException>) needs { TryRuntime, Runtime } fails { Exception }
```

Inspect the status returned by `TryRuntime.run_try_c_fn` and convert any caught exception into
`fails { objc.Exception }`, releasing the retained object cleanly on every path.

<div class="ref-item" id="objc-from_sendable"><a class="ref-name" href="#objc-from_sendable">objc.from_sendable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L175" target="_blank" rel="noopener" title="objc.from_sendable on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.from_sendable<T>(move s: SendableRetained<T>) -> Retained<T>
```

<div class="ref-item" id="objc-into_any"><a class="ref-name" href="#objc-into_any">objc.into_any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L114" target="_blank" rel="noopener" title="objc.into_any on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.into_any<T>(move r: Retained<T>) -> Retained<AnyObj>
```

<div class="ref-item" id="objc-into_sendable"><a class="ref-name" href="#objc-into_sendable">objc.into_sendable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L154" target="_blank" rel="noopener" title="objc.into_sendable on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.into_sendable<T: Sendable>(move r: Retained<T>) -> SendableRetained<T>
```

<div class="ref-item" id="objc-ivar_get"><a class="ref-name" href="#objc-ivar_get">objc.ivar_get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L308" target="_blank" rel="noopener" title="objc.ivar_get on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.ivar_get<V: std.Copy, T>(obj: Id<T>, iv: Ivar) -> V needs { std.Unsafe }
```

Reads ivar `iv` of `obj` as a `V`; traps when misaligned for `V`. Unsafe: `iv` must belong to
`obj`'s class and hold at least `size_of<V>()` bytes of a `V`.

<div class="ref-item" id="objc-ivar_offset"><a class="ref-name" href="#objc-ivar_offset">objc.ivar_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L280" target="_blank" rel="noopener" title="objc.ivar_offset on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.ivar_offset(iv: Ivar) -> u64
```

<div class="ref-item" id="objc-ivar_ptr"><a class="ref-name" href="#objc-ivar_ptr">objc.ivar_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L302" target="_blank" rel="noopener" title="objc.ivar_ptr on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.ivar_ptr<T>(obj: Id<T>, iv: Ivar) -> std.ffi.MutPtr<u8> needs { std.Unsafe }
```

The ivar's storage. Unsafe: `iv` must belong to `obj`'s class.

<div class="ref-item" id="objc-ivar_set"><a class="ref-name" href="#objc-ivar_set">objc.ivar_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L315" target="_blank" rel="noopener" title="objc.ivar_set on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.ivar_set<V: std.Copy, T>(obj: Id<T>, iv: Ivar, move value: V) needs { std.Unsafe }
```

Writes `value` into ivar `iv` of `obj`; same contract as `ivar_get`.

<div class="ref-item" id="objc-object_class"><a class="ref-name" href="#objc-object_class">objc.object_class</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L291" target="_blank" rel="noopener" title="objc.object_class on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.object_class<T>(obj: Id<T>) -> Option<ObjcClass> needs { ClassRuntime }
```

<div class="ref-item" id="objc-once_block_release"><a class="ref-name" href="#objc-once_block_release">objc.once_block_release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L114" target="_blank" rel="noopener" title="objc.once_block_release on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub fn objc.once_block_release<Sig>(move b: OnceBlock<Sig>) needs { BlockRuntime }
```

<div class="ref-item" id="objc-protocol"><a class="ref-name" href="#objc-protocol">objc.protocol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L256" target="_blank" rel="noopener" title="objc.protocol on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.protocol(name: str) -> Option<ObjcProtocol> needs { ClassRuntime }
```

The protocol named `name`, or `None` when the runtime knows none (or `name` is not C text).

<div class="ref-item" id="objc-protocol_name"><a class="ref-name" href="#objc-protocol_name">objc.protocol_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L265" target="_blank" rel="noopener" title="objc.protocol_name on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.protocol_name(p: ObjcProtocol) -> str needs { ClassRuntime }
```

<div class="ref-item" id="objc-register_class"><a class="ref-name" href="#objc-register_class">objc.register_class</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L242" target="_blank" rel="noopener" title="objc.register_class on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.register_class(move b: ClassBuilder) -> ObjcClass needs { ClassRuntime }
```

Registers the class pair, ending the builder; the class lives for the rest of the process.

<div class="ref-item" id="objc-release"><a class="ref-name" href="#objc-release">objc.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L105" target="_blank" rel="noopener" title="objc.release on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.release<T>(move r: Retained<T>) needs { ObjcArc }
```

Consume and release a `+1` `Retained<T>` via `ObjcArc.release_ptr` (under `DarwinArc`,
`TryRuntime.release` / `blood_objc_try_release`, guarding `objc_release` against throwing `-dealloc`).

<div class="ref-item" id="objc-require_main_thread"><a class="ref-name" href="#objc-require_main_thread">objc.require_main_thread</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood#L55" target="_blank" rel="noopener" title="objc.require_main_thread on GitHub">pkg/objc/main_thread.blood ↗</a></div>

```blood sig
pub fn objc.require_main_thread() needs { MainThread } fails { OffMainThread }
```

Runtime belt-and-braces check that the current thread really is the main thread.

<div class="ref-item" id="objc-retain"><a class="ref-name" href="#objc-retain">objc.retain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L99" target="_blank" rel="noopener" title="objc.retain on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.retain<T>(id: Id<T>) -> Retained<T> needs { ObjcArc }
```

Promote a live borrowed `Id<T>` to an independent `+1` `Retained<T>` via `objc_retain`.

<div class="ref-item" id="objc-retain_clone"><a class="ref-name" href="#objc-retain_clone">objc.retain_clone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L110" target="_blank" rel="noopener" title="objc.retain_clone on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.retain_clone<T>(r: Retained<T>) -> Retained<T> needs { ObjcArc }
```

<div class="ref-item" id="objc-sendable_release"><a class="ref-name" href="#objc-sendable_release">objc.sendable_release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L196" target="_blank" rel="noopener" title="objc.sendable_release on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.sendable_release<T>(move s: SendableRetained<T>) needs { ObjcArc }
```

<div class="ref-item" id="objc-sendable_retain_clone"><a class="ref-name" href="#objc-sendable_retain_clone">objc.sendable_retain_clone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L191" target="_blank" rel="noopener" title="objc.sendable_retain_clone on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.sendable_retain_clone<T>(s: SendableRetained<T>) -> SendableRetained<T> needs { ObjcArc }
```

Retain-clone an already-verified `SendableRetained<T>` (including immutable-copied `NsString`/`NsData`).

<div class="ref-item" id="objc-try_c_fn"><a class="ref-name" href="#objc-try_c_fn">objc.try_c_fn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/try.blood#L157" target="_blank" rel="noopener" title="objc.try_c_fn on GitHub">pkg/objc/try.blood ↗</a></div>

```blood sig
pub fn objc.try_c_fn(body: std.ffi.CFn<fn(Option<std.ffi.Ptr<u8>>) -> ()>, arg: u64) needs { TryRuntime, Runtime } fails { Exception }
```

Run a `@c_fn` with explicit C-ABI signature `CFn<fn(Option<Ptr<u8>>) -> ()>` and an opaque
`arg` (`0` passes `NULL` / `Option.None`) inside Objective-C `@try / @catch`, converting any
thrown exception into `fails { objc.Exception }`.

Does not open a `std.mem.Arena` or `AutoreleasePool` scope around `body` (the C-ABI callback
receives no `Arena` capability, so callers manage scratch and pool lifetimes directly).
Objective-C unwinding does not run Blood `defer`s inside `body`. Keep `body` scoped to the
throwing call and place cleanup in the caller. Under an embedding runtime (`--cdylib`,
`--export-rt`, `--dylib`), each unwound `@export` / `@c_fn` wrapper runs
`@__blood_export_unwind_frame` in phase-2 unwind via `@__blood_export_personality` before its
callee frames are discarded, poisoning held mutexes, cancelling task scopes, restoring callback
contexts and budgets, and rewinding or resetting the arena.

Standalone executables (`RtMode.Program`, i.e. `blood build` / `blood test` without `--cdylib`,
`--export-rt`, or `--dylib`) emit no-op export frames (`@__blood_export_enter`/`leave`) with no
compiler check on `body`, so `Mutex.with` (skipping unlock, poison, and writeback), task scopes,
`defer`, and linear values held inside `body` are not unwound when an exception is thrown. Never
acquire a `Mutex` or hold linear cleanup inside `body`; acquire locks outside `try_c_fn`.

<div class="ref-item" id="objc-weak_drop"><a class="ref-name" href="#objc-weak_drop">objc.weak_drop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/weak.blood#L69" target="_blank" rel="noopener" title="objc.weak_drop on GitHub">pkg/objc/weak.blood ↗</a></div>

```blood sig
pub fn objc.weak_drop<T>(move w: Weak<T>) needs { WeakSys }
```

Consumes `w`, unregisters its weak slot via `objc_destroyWeak`, and frees the heap cell.

<div class="ref-item" id="objc-weak_new"><a class="ref-name" href="#objc-weak_new">objc.weak_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/weak.blood#L34" target="_blank" rel="noopener" title="objc.weak_new on GitHub">pkg/objc/weak.blood ↗</a></div>

```blood sig
pub fn objc.weak_new<T>(id: Id<T>) -> Weak<T> needs { WeakSys }
```

Creates a zeroing weak reference to `id` backed by a pinned 8-byte heap cell.
Traps on allocation failure. Off Darwin, returns an inert empty `Weak<T>`.

<div class="ref-item" id="objc-weak_upgrade"><a class="ref-name" href="#objc-weak_upgrade">objc.weak_upgrade</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/weak.blood#L54" target="_blank" rel="noopener" title="objc.weak_upgrade on GitHub">pkg/objc/weak.blood ↗</a></div>

```blood sig
pub fn objc.weak_upgrade<T>(w: Weak<T>) -> Option<Retained<T>> needs { WeakSys }
```

Atomically upgrades `w` to an independent `+1` `Retained<T>` via `objc_loadWeakRetained`.
Returns `None` if the target has been deallocated, `w` is empty, or off Darwin.

<div class="ref-item" id="objc-with_any"><a class="ref-name" href="#objc-with_any">objc.with_any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L92" target="_blank" rel="noopener" title="objc.with_any on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.with_any<T, R: ?Discard>(id: Id<T>, f: |Id<AnyObj>| -> R from { f }) -> R
```

Scoped upcast of a borrowed `Id<T>` to `Id<AnyObj>` without leaking an untied pointer.

<div class="ref-item" id="objc-with_autorelease_pool"><a class="ref-name" href="#objc-with_autorelease_pool">objc.with_autorelease_pool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/objc.blood#L72" target="_blank" rel="noopener" title="objc.with_autorelease_pool on GitHub">pkg/objc/objc.blood ↗</a></div>

```blood sig
pub fn objc.with_autorelease_pool<R: ?Discard>(f: || -> R from { f } fails E) -> R needs { AutoreleasePool } fails E
```

Execute `f` inside a paired autorelease pool pushed before `f` and popped on every exit,
forwarding any failure from `f` after releasing its pool token.

<div class="ref-item" id="objc-with_block_ref"><a class="ref-name" href="#objc-with_block_ref">objc.with_block_ref</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L89" target="_blank" rel="noopener" title="objc.with_block_ref on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub fn objc.with_block_ref<Sig, R: ?Discard>(b: ObjcBlock<Sig>, f: |BlockRef<Sig>| -> R from { f }) -> R
```

Scoped immutable borrow of `b` as a linear `BlockRef<Sig>` tied to `f`'s call frame.
Because `BlockRef<Sig>` is `linear` and lent by view, `f` cannot copy, store, or return it.

<div class="ref-item" id="objc-with_block_view"><a class="ref-name" href="#objc-with_block_view">objc.with_block_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L97" target="_blank" rel="noopener" title="objc.with_block_view on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub fn objc.with_block_view<Sig, R: ?Discard>(b: ObjcBlock<Sig>, f: |BlockView<Sig>| -> R from { f }) -> R
```

Scoped one-call `BlockView<Sig>` borrow of `b`; ends automatically on exit from `f`.

<div class="ref-item" id="objc-with_id"><a class="ref-name" href="#objc-with_id">objc.with_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L84" target="_blank" rel="noopener" title="objc.with_id on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.with_id<T, R: ?Discard>(r: Retained<T>, f: |Id<T>| -> R from { f }) -> R
```

Scoped immutable borrow of `r` as a linear `Id<T>`. Because `Id<T>` is `linear` and lent by
view, `f` cannot copy, move, capture-store, or return `id`, closing UAF past `release` at compile time.

<div class="ref-item" id="objc-with_receiver"><a class="ref-name" href="#objc-with_receiver">objc.with_receiver</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L324" target="_blank" rel="noopener" title="objc.with_receiver on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub fn objc.with_receiver<R: ?Discard>(this: std.ffi.Ptr<u8>, f: |Id<AnyObj>| -> R from { f }) -> R needs { std.Unsafe }
```

Scoped borrow of an IMP's `self` as an `Id<AnyObj>` that cannot escape `f`. Unsafe: `this` must
be the live receiver the runtime passed in.

<div class="ref-item" id="objc-with_sendable_id"><a class="ref-name" href="#objc-with_sendable_id">objc.with_sendable_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood#L182" target="_blank" rel="noopener" title="objc.with_sendable_id on GitHub">pkg/objc/retained.blood ↗</a></div>

```blood sig
pub fn objc.with_sendable_id<T, R: ?Discard>(s: SendableRetained<T>, f: |Id<T>| -> R from { f }) -> R
```

Scoped immutable borrow of `s` as a linear `Id<T>` that cannot escape past `sendable_release`.


## Constants

<div class="ref-item" id="objc-BLOCK_FLAGS_OWNING"><a class="ref-name" href="#objc-BLOCK_FLAGS_OWNING">objc.BLOCK_FLAGS_OWNING</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L13" target="_blank" rel="noopener" title="objc.BLOCK_FLAGS_OWNING on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub const objc.BLOCK_FLAGS_OWNING: u32
```

<div class="ref-item" id="objc-BLOCK_HAS_COPY_DISPOSE"><a class="ref-name" href="#objc-BLOCK_HAS_COPY_DISPOSE">objc.BLOCK_HAS_COPY_DISPOSE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L9" target="_blank" rel="noopener" title="objc.BLOCK_HAS_COPY_DISPOSE on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub const objc.BLOCK_HAS_COPY_DISPOSE: u32
```

<div class="ref-item" id="objc-BLOCK_HAS_SIGNATURE"><a class="ref-name" href="#objc-BLOCK_HAS_SIGNATURE">objc.BLOCK_HAS_SIGNATURE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L12" target="_blank" rel="noopener" title="objc.BLOCK_HAS_SIGNATURE on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub const objc.BLOCK_HAS_SIGNATURE: u32
```

<div class="ref-item" id="objc-BLOCK_HEADER_BYTES"><a class="ref-name" href="#objc-BLOCK_HEADER_BYTES">objc.BLOCK_HEADER_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L7" target="_blank" rel="noopener" title="objc.BLOCK_HEADER_BYTES on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub const objc.BLOCK_HEADER_BYTES: u64
```

<div class="ref-item" id="objc-BLOCK_IS_GLOBAL"><a class="ref-name" href="#objc-BLOCK_IS_GLOBAL">objc.BLOCK_IS_GLOBAL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L10" target="_blank" rel="noopener" title="objc.BLOCK_IS_GLOBAL on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub const objc.BLOCK_IS_GLOBAL: u32
```

<div class="ref-item" id="objc-BLOCK_NEEDS_FREE"><a class="ref-name" href="#objc-BLOCK_NEEDS_FREE">objc.BLOCK_NEEDS_FREE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L8" target="_blank" rel="noopener" title="objc.BLOCK_NEEDS_FREE on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub const objc.BLOCK_NEEDS_FREE: u32
```

<div class="ref-item" id="objc-BLOCK_ONCE_DONE"><a class="ref-name" href="#objc-BLOCK_ONCE_DONE">objc.BLOCK_ONCE_DONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L16" target="_blank" rel="noopener" title="objc.BLOCK_ONCE_DONE on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub const objc.BLOCK_ONCE_DONE: i32
```

<div class="ref-item" id="objc-BLOCK_ONCE_RUNNING"><a class="ref-name" href="#objc-BLOCK_ONCE_RUNNING">objc.BLOCK_ONCE_RUNNING</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L15" target="_blank" rel="noopener" title="objc.BLOCK_ONCE_RUNNING on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub const objc.BLOCK_ONCE_RUNNING: i32
```

<div class="ref-item" id="objc-BLOCK_ONCE_UNCLAIMED"><a class="ref-name" href="#objc-BLOCK_ONCE_UNCLAIMED">objc.BLOCK_ONCE_UNCLAIMED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L14" target="_blank" rel="noopener" title="objc.BLOCK_ONCE_UNCLAIMED on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub const objc.BLOCK_ONCE_UNCLAIMED: i32
```

<div class="ref-item" id="objc-BLOCK_USE_STRET"><a class="ref-name" href="#objc-BLOCK_USE_STRET">objc.BLOCK_USE_STRET</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood#L11" target="_blank" rel="noopener" title="objc.BLOCK_USE_STRET on GitHub">pkg/objc/block.blood ↗</a></div>

```blood sig
pub const objc.BLOCK_USE_STRET: u32
```

<div class="ref-item" id="objc-ENC_CLASS"><a class="ref-name" href="#objc-ENC_CLASS">objc.ENC_CLASS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L53" target="_blank" rel="noopener" title="objc.ENC_CLASS on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub const objc.ENC_CLASS: str
```

<div class="ref-item" id="objc-ENC_CSTR"><a class="ref-name" href="#objc-ENC_CSTR">objc.ENC_CSTR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L63" target="_blank" rel="noopener" title="objc.ENC_CSTR on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub const objc.ENC_CSTR: str
```

<div class="ref-item" id="objc-ENC_F32"><a class="ref-name" href="#objc-ENC_F32">objc.ENC_F32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L60" target="_blank" rel="noopener" title="objc.ENC_F32 on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub const objc.ENC_F32: str
```

<div class="ref-item" id="objc-ENC_F64"><a class="ref-name" href="#objc-ENC_F64">objc.ENC_F64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L61" target="_blank" rel="noopener" title="objc.ENC_F64 on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub const objc.ENC_F64: str
```

<div class="ref-item" id="objc-ENC_I32"><a class="ref-name" href="#objc-ENC_I32">objc.ENC_I32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L56" target="_blank" rel="noopener" title="objc.ENC_I32 on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub const objc.ENC_I32: str
```

<div class="ref-item" id="objc-ENC_I64"><a class="ref-name" href="#objc-ENC_I64">objc.ENC_I64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L58" target="_blank" rel="noopener" title="objc.ENC_I64 on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub const objc.ENC_I64: str
```

<div class="ref-item" id="objc-ENC_ID"><a class="ref-name" href="#objc-ENC_ID">objc.ENC_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L52" target="_blank" rel="noopener" title="objc.ENC_ID on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub const objc.ENC_ID: str
```

Objective-C type encodings for method and ivar signatures (`@encode`).

<div class="ref-item" id="objc-ENC_PTR"><a class="ref-name" href="#objc-ENC_PTR">objc.ENC_PTR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L62" target="_blank" rel="noopener" title="objc.ENC_PTR on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub const objc.ENC_PTR: str
```

<div class="ref-item" id="objc-ENC_SEL"><a class="ref-name" href="#objc-ENC_SEL">objc.ENC_SEL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L54" target="_blank" rel="noopener" title="objc.ENC_SEL on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub const objc.ENC_SEL: str
```

<div class="ref-item" id="objc-ENC_U32"><a class="ref-name" href="#objc-ENC_U32">objc.ENC_U32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L57" target="_blank" rel="noopener" title="objc.ENC_U32 on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub const objc.ENC_U32: str
```

<div class="ref-item" id="objc-ENC_U64"><a class="ref-name" href="#objc-ENC_U64">objc.ENC_U64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L59" target="_blank" rel="noopener" title="objc.ENC_U64 on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub const objc.ENC_U64: str
```

<div class="ref-item" id="objc-ENC_VOID"><a class="ref-name" href="#objc-ENC_VOID">objc.ENC_VOID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood#L55" target="_blank" rel="noopener" title="objc.ENC_VOID on GitHub">pkg/objc/class_builder.blood ↗</a></div>

```blood sig
pub const objc.ENC_VOID: str
```

<div class="ref-item" id="objc-NON_NSEXCEPTION_REASON"><a class="ref-name" href="#objc-NON_NSEXCEPTION_REASON">objc.NON_NSEXCEPTION_REASON</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/try.blood#L28" target="_blank" rel="noopener" title="objc.NON_NSEXCEPTION_REASON on GitHub">pkg/objc/try.blood ↗</a></div>

```blood sig
pub const objc.NON_NSEXCEPTION_REASON: str
```

The reason reported for a thrown non-`NSException` object without a `description`.

<div class="ref-item" id="objc-UNKNOWN_EXCEPTION"><a class="ref-name" href="#objc-UNKNOWN_EXCEPTION">objc.UNKNOWN_EXCEPTION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/try.blood#L26" target="_blank" rel="noopener" title="objc.UNKNOWN_EXCEPTION on GitHub">pkg/objc/try.blood ↗</a></div>

```blood sig
pub const objc.UNKNOWN_EXCEPTION: str
```

The name a thrown object that is not an `NSException` is reported under.


## Trait implementations

<p class="ref-impls"><code id="objc-Eq_for_CgPoint">Eq for objc.CgPoint</code> <code id="objc-Eq_for_CgRect">Eq for objc.CgRect</code> <code id="objc-Eq_for_CgSize">Eq for objc.CgSize</code> <code id="objc-Eq_for_ClassError">Eq for objc.ClassError</code> <code id="objc-Eq_for_Exception">Eq for objc.Exception</code> <code id="objc-Eq_for_OffMainThread">Eq for objc.OffMainThread</code> <code id="objc-ImmutableCopySendable_for_NsData">ImmutableCopySendable for objc.NsData</code> <code id="objc-ImmutableCopySendable_for_NsString">ImmutableCopySendable for objc.NsString</code> <code id="objc-Sendable_for_DispatchQueue">Sendable for objc.DispatchQueue</code> <code id="objc-Sendable_for_MtlCommandQueue">Sendable for objc.MtlCommandQueue</code> <code id="objc-Sendable_for_MtlDevice">Sendable for objc.MtlDevice</code> <code id="objc-Sendable_for_MtlTexture">Sendable for objc.MtlTexture</code> <code id="objc-Sendable_for_NsUrl">Sendable for objc.NsUrl</code> <code id="objc-Show_for_CgPoint">Show for objc.CgPoint</code> <code id="objc-Show_for_CgRect">Show for objc.CgRect</code> <code id="objc-Show_for_CgSize">Show for objc.CgSize</code> <code id="objc-Show_for_ClassError">Show for objc.ClassError</code> <code id="objc-Show_for_Exception">Show for objc.Exception</code> <code id="objc-Show_for_OffMainThread">Show for objc.OffMainThread</code></p>


## Files

| File | Items |
|---|---|
| [pkg/objc/block.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/block.blood) | 27 |
| [pkg/objc/cg.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/cg.blood) | 9 |
| [pkg/objc/class_builder.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/class_builder.blood) | 43 |
| [pkg/objc/main_thread.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/main_thread.blood) | 14 |
| [pkg/objc/objc.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/objc.blood) | 9 |
| [pkg/objc/retained.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/retained.blood) | 38 |
| [pkg/objc/try.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/try.blood) | 8 |
| [pkg/objc/weak.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/objc/weak.blood) | 5 |
