---
title: Effects reference
description: Every form Blood uses for services, layers and errors, every error the checker gives for them, and the effect features Blood doesn't have.
---

Each row links to the page that explains the form. The examples on those pages run in the Lab.

## Forms

| You write | It means |
|---|---|
| `fn f() -> T needs { S }` | `f` may call the operations of service `S` ([Services](effects#declaring-needs)) |
| `fn f() -> T fails { E }` | `f` may raise `E`, and each caller handles it or lists it ([Errors](errors#declare-what-can-fail)) |
| `service S { fn op(x: A) -> B; }` | Declares a service ([Services](effects#declaring-your-own-services)) |
| `service S default L { ... }` | `main` gets `L` when it lists `S` and provides nothing ([Default layers](effects#default-layers)) |
| `fn op() -> B { ... }` in a service | An operation with a default body ([Services](effects#operations-with-a-default-body)) |
| `shareable service S` | Tasks and worker threads may use `S` ([Callbacks and threads](effects-callbacks#services-that-cross-threads)) |
| `extern service S` | The operations are C functions ([Calling C](ffi#declaring-c-functions)) |
| `layer S.L: S { ... }` | One implementation of `S` ([Services](effects#declaring-your-own-services)) |
| `layer S.L(p: T): S needs { R } fails { E }` | A layer with a parameter, that uses `R` and can fail while it's built ([Writing layers](layers#parameters-setup-and-cleanup)) |
| `let x: T = ...`, `defer ...`, `errdefer ...` in a layer | Steps that run when the `provide` starts, and cleanup when it ends ([Writing layers](layers#parameters-setup-and-cleanup)) |
| `layer W: S needs { S } { ...; .. }` | A wrapper: changes some operations and passes the rest to the layer underneath ([Wrapping layers](wrapping-layers)) |
| `layer L: S, T { ... }` | One layer for two services ([Providing layers](provide#one-layer-for-several-services)) |
| `layer G = { A, B }` | A composite layer: several layers under one name ([Providing layers](provide#composite-layers)) |
| `provide { A, B } { body }` | Runs `body` with those layers, and has the value of `body` ([Providing layers](provide#provide-blocks)) |
| `provide { S = L } { body }` | Takes only `S` from `L` ([Providing layers](provide#one-layer-for-several-services)) |
| `fail E { .. }` | Raises a failure ([Errors](errors#declare-what-can-fail)) |
| `f()?` | Passes a failure up ([Errors](errors#passing-failures-up-with)) |
| `f() ?? x` | Replaces a failure with `x` ([Errors](errors#fallbacks-with)) |
| `try { .. } catch { .. }`, `f() catch { .. }` | Handles failures by type ([Errors](errors#try-and-catch)) |
| `try f()` | Turns a failure into a `Result` or `Option` ([Errors](errors#try-without-catch)) |
| `requires c`, `ensures { r => c }` | A contract that traps when broken ([Traps](traps#contracts-trap)) |

## Checker errors

| Error | What happened | Fix |
|---|---|---|
| `service_wiring` | A function calls a service it doesn't list in `needs`, a test calls one it doesn't provide, or a helper provides a system service it doesn't hold | List the service in `needs`, or provide it in `main` or the test |
| `effect_kind_mismatch` | `needs` names a layer, a value or a function | Name the service: `needs { Greeter }`, not `needs { Greeter.Plain }` |
| `missing_provider` | A layer in a `provide` needs a service nothing provides, or a wrapper has nothing underneath | Add a layer for that service to the same `provide` |
| `ambiguous_provider` | One `provide` gets the same service twice | Keep one, or pick with `Service = Layer` |
| `provider_cycle` | Layers need each other in a loop, or a recursive function wraps a service on every call | Pass a value as a layer parameter instead of a service |
| `layer_service_mismatch` | A layer is missing an operation or has one the service doesn't declare, a wrapper's `..` is misused, or a `shareable` layer holds a `Cell` | Write the missing operation, or end a wrapper with `..` |
| `layer_captures_borrow` | A layer takes a `mut` parameter | Take it by `view` or `move`, and keep changing state in a `Mutex` |
| `second_class_closure` | A function with `needs` or `fails` is stored as a `fn(...)` value | Pass it to a closure parameter, or call it directly |
| `old_syntax` | A trait method lists `needs` | Make it a service |
| `unhandled_failure` | A call can fail, and the function neither handles it nor lists it in `fails` | Add `?` and the type to `fails`, or handle it with `??` or `catch` |
| `invalid_error_type` | `fails` names something that isn't a struct or enum, such as `str` | Declare a struct or enum for the error |
| `unreachable_catch_arm` | An arm can never match | Delete the arm |
| `invalid_pattern_guard` | A `catch` guard changes something or calls a function with `needs` | Move that work into the arm's body |
| `jump_out_of_defer` | A `defer` uses `?` or `return` | Handle the failure inside the `defer` |

This is the `effect_kind_mismatch` case:

```blood refused=effect_kind_mismatch
pub service Greeter { fn greet(name: str) -> str; }
pub layer Greeter.Plain: Greeter { fn greet(name: str) -> str { "hi $name" } }

pub fn welcome() -> str needs { Greeter.Plain } {
    Greeter.greet("ada")
}
```

## Coming from other languages

| If you know | Blood's version |
|---|---|
| Dependency injection | `needs` is the constructor parameter list, and `provide` is the container. Blood resolves it at compile time and checks it. |
| Mocks | A fake layer implements the whole service, so it can't drift from the interface. |
| Effect-TS | `needs` is the requirements type `R`, a layer is a `Layer`, and `fails` is the error type `E`. [Blood vs Effect-TS](blood-vs-effect) compares them in detail. |
| Algebraic effects (Koka, Effekt) | Services are effects whose operations return normally. There are no resumable continuations. |
| Go interfaces, Rust traits | Like passing a trait object to every function, except that you don't write the argument and there's no dynamic dispatch. |

## What Blood doesn't have

Readers who know other effect systems look for these. None of them exist in Blood 0.0.30:

| Feature elsewhere | In Blood |
|---|---|
| Handlers that resume the caller's continuation, as in Koka | An operation runs and returns, like a function call |
| An optional service, such as Effect-TS's `serviceOption` | A function either lists a service in `needs` or can't call it. Use a layer that does nothing, like `std.Log.Null` |
| One layer shared by several `provide` blocks | Each `provide` builds its layers fresh. Put the blocks inside one `provide` to share a layer |
| Effects as values that run later | A call runs when it's made. To run something later, pass a closure |
| Collecting several failures into one | A function stops at the first failure. Collect errors in a `Vec` yourself |
