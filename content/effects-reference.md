---
title: Effects reference
description: Every form Blood uses for services, layers and errors, every error the checker gives for them, and the effect features Blood doesn't have.
---

## Forms

| You write | It means | Page |
|---|---|---|
| `fn f() -> T needs { S }` | `f` may call service `S` | [Services](effects#declaring-needs) |
| `fn f() -> T fails { E }` | `f` may raise `E`; callers handle it or list it | [Errors](errors#declare-what-can-fail) |
| `provide { A, B } { body }` | Runs `body` with those layers, and has its value | [Providing](provide#provide-blocks) |
| `provide { S = L } { body }` | Takes only `S` from `L` | [Providing](provide#one-layer-for-several-services) |
| `service S { fn op(x: A) -> B; }` | Declares a service | [Services](effects#declaring-your-own-services) |
| `service S default L { ... }` | `main` gets `L` when it lists `S` and provides none | [Services](effects#default-layers) |
| `fn op() -> B { ... }` in a service | An operation with a default body | [Services](effects#operations-with-a-default-body) |
| `shareable service S` | Tasks and workers may use `S` | [Threads](effects-callbacks#services-that-cross-threads) |
| `extern service S` | Its operations are C functions | [Calling C](ffi#declaring-c-functions) |
| `layer S.L: S { ... }` | One implementation of `S` | [Writing layers](layers) |
| `layer S.L(p: T): S needs { R } fails { E }` | Takes `p`, uses `R`, can fail while built | [Writing layers](layers#parameters-setup-and-cleanup) |
| `let x: T = ...` in a layer | A setup step, run when the `provide` starts | [Writing layers](layers#parameters-setup-and-cleanup) |
| `defer ...`, `errdefer ...` in a layer | Cleanup, run when the `provide` ends | [Writing layers](layers#parameters-setup-and-cleanup) |
| `layer W: S needs { S } { ...; .. }` | A wrapper: changes some operations, passes on the rest | [Wrapping](wrapping-layers) |
| `layer L: S, T { ... }` | One layer for two services | [Providing](provide#one-layer-for-several-services) |
| `layer G = { A, B }` | A composite layer: several layers, one name | [Providing](provide#composite-layers) |
| `fail E { .. }` | Raises a failure | [Errors](errors#declare-what-can-fail) |
| `f()?` | Passes the failure up | [Errors](errors#passing-failures-up-with) |
| `f() ?? x` | Uses `x` instead | [Errors](errors#fallbacks-with) |
| `try { .. } catch { .. }` or `f() catch { .. }` | Handles it by type | [Errors](errors#try-and-catch) |
| `try f()` | Turns it into a `Result` or `Option` | [Errors](errors#try-without-catch) |
| `requires c`, `ensures { r => c }` | A contract; breaking it traps | [Traps](traps#contracts-trap) |

## Checker errors

| Error | Cause | Fix |
|---|---|---|
| `service_wiring` | A service not in `needs` or provided, or a helper providing a system service | List it in `needs`, or provide it in `main` or a test |
| `effect_kind_mismatch` | `needs` names a layer, value or function | Name the service |
| `missing_provider` | Nothing provides a service a layer or wrapper needs | Add a layer to the same `provide` |
| `ambiguous_provider` | One `provide` gets a service twice | Keep one, or write `S = L` |
| `provider_cycle` | Layers need each other, or recursion wraps a service on each call | Pass a value as a layer parameter |
| `layer_service_mismatch` | Wrong operations, a misused `..`, or a `Cell` in a `shareable` layer | Match the service, or end a wrapper with `..` |
| `layer_captures_borrow` | A `mut` layer parameter | Take it by `view` or `move`, with state in a `Mutex` |
| `second_class_closure` | A function with `needs` or `fails` stored as `fn(...)` | Pass it as a closure, or call it |
| `old_syntax` | `needs` on a trait method | Make it a service |
| `unhandled_failure` | A failure nothing handles or lists | Add `?` and list it, or use `??` or `catch` |
| `invalid_error_type` | `fails` names a non-struct, non-enum, such as `str` | Declare one |
| `unreachable_catch_arm` | An arm that can't match | Delete it |
| `invalid_pattern_guard` | A `catch` guard that changes state or uses `needs` | Move that work into the arm |
| `jump_out_of_defer` | `?` or `return` inside a `defer` | Handle the failure there |

`needs { Greeter.Plain }` is the usual `effect_kind_mismatch`:

```blood refused=effect_kind_mismatch
pub service Greeter { fn greet(name: str) -> str; }
pub layer Greeter.Plain: Greeter { fn greet(name: str) -> str { "hi $name" } }

pub fn welcome() -> str needs { Greeter.Plain } {
    Greeter.greet("ada")
}
```

## Coming from other languages

| If you know | In Blood |
|---|---|
| Dependency injection | `needs` is the parameter list, `provide` the container, checked at compile time |
| Mocks | A fake layer implements the whole service, so it can't drift |
| Effect-TS | `needs` is `R`, `fails` is `E` ([comparison](blood-vs-effect)) |
| Koka, Effekt | Operations return normally; no resumable continuations |
| Go interfaces, Rust traits | An implicit trait object, with static dispatch |

## What Blood doesn't have

As of 0.0.30:

| Elsewhere | In Blood |
|---|---|
| Handlers that resume the caller (Koka) | An operation runs and returns |
| Optional services (`serviceOption`) | Provide a do-nothing layer, like `std.Log.Null` |
| One layer shared by several `provide` blocks | Each `provide` builds its own; nest the blocks in one |
| Effects as values you run later | Pass a closure |
| Collecting several failures | The first one stops; collect errors in a `Vec` |
