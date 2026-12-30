---
title: lua
description: Early. Sandboxed Lua 5.1 interpreter. 44 public items.
---

```sh
blood pkg add lua
```

This page has the README from [pkg/lua](https://github.com/anomalyco/blood/tree/v0.0.27/pkg/lua) at v0.0.27, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, sandboxed Lua 5.1 interpreter (*early*). Zero capabilities (`caps: []`), zero external
dependencies beyond `std`, zero FFI, and zero `unsafe`.

## Example

```blood show
namespace app

pub fn main() needs { std.sys.Stdio } fails { lua.Error, std.sys.IoError } {
    // One-shot evaluation (no custom Host required; optional custom Limits as second arg)
    let sum = lua.eval("return 2 + 3 * 4")?
    assert sum == .Num(14.0)

    // Reusable compiled chunk and persistent VM with custom limits
    let chunk = lua.compile("print('hi', x); x = x + 1; return x")?
    let vm = lua.Vm.with_limits(lua.Limits { max_steps: 100_000 })?
    vm.set_global("x", .Num(10.0))?
    assert vm.run(chunk)? == .Num(11.0)
    assert vm.run(chunk)? == .Num(12.0)
    let lines = vm.take_output()
    std.sys.Stdio.write_out(lines[0])?
}
```

### Hash-key randomization

Because `pkg/lua` is `caps: []` and cannot read OS randomness, `Vm.new()`, `Vm.with_limits()`, and
`eval()` use a deterministic default SipHash-1-3 key. Callers feeding untrusted table or string
keys should construct the VM with a random key for collision resistance:

```blood show
let key = std.crypto.SipKey.random()?
let vm = lua.Vm.with_hash_key(key, lua.Limits { max_steps: 100_000 })?
```

`Vm.collect()` derives each new GC epoch key from the stored root key via SipHash-1-3 without
discarding host-supplied entropy. Per-probe step charging bounds CPU in both deterministic and
randomized modes.

### Host functions

Register named globals with `Vm.register_fn` and supply a `lua.Host` layer when calling
`*_with_host`. Errors built with `Error.host` propagate into Lua `pcall` / `xpcall` and surface as
`ErrorKind.Host` when uncaught; other supplied error kinds remain catchable and are preserved when
uncaught, except `ErrorKind.Limit`, which is not catchable and aborts execution.

```blood show
priv layer Host.Double: lua.Host {
    fn call(name: str, args: [lua.Value]) -> Vec<lua.Value> fails { lua.Error } {
        if name == "double" && args.len() >= 1 {
            let .Some(n) = lua.Value.as_num(args[0]) else {
                fail lua.Error.host("number expected")
            }
            return [.Num(n * 2.0)]
        }
        fail lua.Error.host("unknown function '$name'")
    }
    fn print(_line: str) {}
}

let vm = lua.Vm.new()?
vm.register_fn("double")?
let out = provide { Host.Double } {
    vm.eval_with_host("return double(21)")?
}
assert out == .Num(42.0)
```

### Converting values

Lua strings are 8-bit clean. Borrow raw bytes with `Value.as_bytes_view` or decode an owned UTF-8
`str` with `Value.to_str`. Single-result entrypoints (`eval`, `Vm.run`, `Vm.call`, and their
`*_with_host` variants) only convert the first returned value and ignore discarded trailing
results; `Vm.run_all` and `Vm.run_all_with_host` convert every result.

## Supported subset

- Lua 5.1 core syntax and semantics: lexer (long brackets, binary-safe strings, shebang), parser,
  stack bytecode VM, SipHash-1-3 keyed interned strings and tables (with per-probe step charging,
  tombstone compaction on rehash, and GC-epoch rekeying), closures and sorted mutable upvalues,
  proper tail calls, varargs and multiple returns, metamethods (except `__gc` and `__mode`),
  `pcall`, and `xpcall`.
- Standard libraries: base (`type`, `tostring`, `tonumber`, `next`, `pairs`, `ipairs`, `select`,
  `unpack`, `rawget`, `rawset`, `rawequal`, `getmetatable`, `setmetatable`, `assert`, `error`,
  `pcall`, `xpcall`, `print`, `collectgarbage`), `table`, `string` (including `format`,
  linear-time KMP plain `find`, and Lua patterns with `%f[set]` frontier patterns), `math` (with
  bit-exact `fmod`, single-rounding `ldexp`, and deterministic `Vm.set_seed`), and `bit` (Lua
  BitOp).
- Sandboxing: bounded execution steps, call depth (plus a fixed hard cap of 64 on native re-entry
  frames such as nested `pcall` or metamethods), table count, and allocation-bounded tracked memory
  via `Limits`. `compile` runs with a fresh shared lex+parse `Budget`, and execution runs with a
  reset step counter (so `eval` enforces `Limits` per phase across compilation and execution,
  including stack peak pushes, call-frame peak storage, overlapping temporary buffers,
  open-upvalue capture scans, chunk-load/cache validation, and per-probe hash work).
  `ErrorKind.Limit` unwinds Lua state and cannot be swallowed by `pcall` or `xpcall` (including
  inside an `xpcall` message handler).

## Known gaps and Lua 5.1 differences

- Coroutines (`coroutine.*`), `setfenv` / `getfenv`, userdata, weak tables (`__mode`), and
  finalizers (`__gc`) are not implemented.
- `io`, `os`, `debug`, `package`, `dofile`, `loadfile`, `load`, and `loadstring` are intentionally
  omitted to keep the package `caps: []` and sandboxed.
- Memory is charged on allocation. Temporary buffers (`table.sort`, `table.concat`,
  `string.format`, `string.gsub`, `print`, plain `string.find`, call arg/result vectors, and
  per-frame varargs) are refunded on exit, and deleted table tombstones are compacted on rehash
  when enough slots are dead to shrink and release the backing `entries` allocation. Unreachable
  arenas are reclaimed when you call `Vm.collect()` between runs on a quiescent VM;
  `collectgarbage` is a no-op returning `0` while a script is running.
- `string.format` caps each specifier at 5 flags, 6 raw width digits (counting any `0` flags in
  the specifier) or 6 raw precision digits (including leading zeros), and a maximum width or
  precision of 100,000. For finite binary64 floats it computes up to 768 exact significant decimal
  digits (covering the 767-digit worst case across all finite IEEE-754 doubles, including
  subnormals) and zero-pads beyond that. `%s` calls `tostring` (matching Lua 5.2+ convenience) and
  `string.gsub` rejects a lone trailing `%` in replacement strings.
- `table.insert` and `table.remove` validate integer position bounds strictly (rather than writing
  to arbitrary indices). `error(msg, level)` ignores `level` and does not prepend file/line
  prefixes. `assert()` raises `bad argument #1 to 'assert' (value expected)`, `assert(false, nil)`
  defaults to `assertion failed!`, and `assert(false, obj)` forwards non-string error objects
  unchanged (rather than requiring a string as in Lua 5.1). Uncaught error messages (including
  host-provided `ErrorKind.Limit` messages) are decoded to valid UTF-8 truncated to at most 4 KiB
  (or `max_mem_bytes / 3`, floored at 128 bytes) without splitting multi-byte scalars.

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="lua-Chunk"><a class="ref-name" href="#lua-Chunk">lua.Chunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L220" target="_blank" rel="noopener" title="lua.Chunk on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub struct lua.Chunk
```

Immutable compiled Lua 5.1 chunk suitable for repeated execution across `Vm` instances.

<div class="ref-item" id="lua-Entry"><a class="ref-name" href="#lua-Entry">lua.Entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L60" target="_blank" rel="noopener" title="lua.Entry on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub struct lua.Entry { key: Value, value: Value }
```

One key-value pair inside a materialized `Value.Table`.

<div class="ref-item" id="lua-Error"><a class="ref-name" href="#lua-Error">lua.Error</a><a class="ref-of" href="#of-lua-Error">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L20" target="_blank" rel="noopener" title="lua.Error on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub struct lua.Error { kind: ErrorKind, message: str }
```

Error returned when compiling or running Lua 5.1 code fails.

`kind` and `message` are public so `Host` implementations may intentionally return
`ErrorKind.Limit` (which cannot be caught by Lua `pcall` or `xpcall`) when enforcing their
own quotas; `Error.host` is a convenience helper for host failures.

<div class="ref-members" id="of-lua-Error">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="lua-Error-host" data-of="lua.Error"><a class="ref-name" href="#lua-Error-host">lua.Error.host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L40" target="_blank" rel="noopener" title="lua.Error.host on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub fn lua.Error.host(message: str) -> Error
```

Construct a host-callback error (caught by Lua `pcall` / `xpcall`).

</div>

<div class="ref-item" id="lua-Limits"><a class="ref-name" href="#lua-Limits">lua.Limits</a><a class="ref-of" href="#of-lua-Limits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L47" target="_blank" rel="noopener" title="lua.Limits on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub struct lua.Limits { max_steps: u64, max_depth: u64, max_tables: u64, max_mem_bytes: u64 }
```

Resource limits enforced on a `Vm` and during `compile`. Omitted fields take their defaults
from `Limits.standard()`.

<div class="ref-members" id="of-lua-Limits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="lua-Limits-standard" data-of="lua.Limits"><a class="ref-name" href="#lua-Limits-standard">lua.Limits.standard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L55" target="_blank" rel="noopener" title="lua.Limits.standard on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub fn lua.Limits.standard() -> Limits
```

Standard sandbox limits (single source of defaults for `Limits`).

</div>

<div class="ref-item" id="lua-Vm"><a class="ref-name" href="#lua-Vm">lua.Vm</a><a class="ref-of" href="#of-lua-Vm">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L226" target="_blank" rel="noopener" title="lua.Vm on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub struct lua.Vm
```

Sandboxed Lua 5.1 virtual machine with isolated globals, captured `print` output, and limits.

<div class="ref-members" id="of-lua-Vm">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="lua-Vm-call" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-call">lua.Vm.call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2117" target="_blank" rel="noopener" title="lua.Vm.call on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.call(mut vm: Vm, name: str, args: [Value]) -> Value fails { Error }
```

Call a global Lua function `name` with `args` under `Host.Null`, returning its first result.

<div class="ref-item" id="lua-Vm-call_with_host" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-call_with_host">lua.Vm.call_with_host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2124" target="_blank" rel="noopener" title="lua.Vm.call_with_host on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.call_with_host(mut vm: Vm, name: str, args: [Value]) -> Value needs { Host } fails { Error }
```

Call a global Lua function `name` with `args` under the caller's `Host`.

<div class="ref-item" id="lua-Vm-collect" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-collect">lua.Vm.collect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2141" target="_blank" rel="noopener" title="lua.Vm.collect on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.collect(mut vm: Vm)
```

Compact unreachable tables, closures, upvalues, strings, and prototypes, updating tracked
memory usage.

<div class="ref-item" id="lua-Vm-eval" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-eval">lua.Vm.eval</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2105" target="_blank" rel="noopener" title="lua.Vm.eval on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.eval(mut vm: Vm, src: [u8]) -> Value fails { Error }
```

Compile and execute `src` in `vm` under `Host.Null`.

<div class="ref-item" id="lua-Vm-eval_with_host" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-eval_with_host">lua.Vm.eval_with_host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2111" target="_blank" rel="noopener" title="lua.Vm.eval_with_host on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.eval_with_host(mut vm: Vm, src: [u8]) -> Value needs { Host } fails { Error }
```

Compile and execute `src` in `vm` under the caller's `Host`.

<div class="ref-item" id="lua-Vm-get_global" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-get_global">lua.Vm.get_global</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2063" target="_blank" rel="noopener" title="lua.Vm.get_global on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.get_global(mut vm: Vm, name: str) -> Value fails { Error }
```

Read a global variable `name` from `_G`.

<div class="ref-item" id="lua-Vm-new" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-new">lua.Vm.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L1993" target="_blank" rel="noopener" title="lua.Vm.new on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.new() -> Vm fails { Error }
```

Create a new Lua 5.1 `Vm` with `Limits.standard()` and the deterministic default hash key.

<div class="ref-item" id="lua-Vm-register_fn" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-register_fn">lua.Vm.register_fn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2029" target="_blank" rel="noopener" title="lua.Vm.register_fn on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.register_fn(mut vm: Vm, name: str) fails { Error }
```

Register a global function `name` that dispatches to `Host.call(name, args)`.

<div class="ref-item" id="lua-Vm-run" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-run">lua.Vm.run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2087" target="_blank" rel="noopener" title="lua.Vm.run on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.run(mut vm: Vm, chunk: Chunk) -> Value fails { Error }
```

Execute a compiled `Chunk` under `Host.Null`, returning its first return value (or `Nil`).

<div class="ref-item" id="lua-Vm-run_all" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-run_all">lua.Vm.run_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2080" target="_blank" rel="noopener" title="lua.Vm.run_all on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.run_all(mut vm: Vm, chunk: Chunk) -> Vec<Value> fails { Error }
```

Execute a compiled `Chunk` under `Host.Null`, returning all return values.

<div class="ref-item" id="lua-Vm-run_all_with_host" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-run_all_with_host">lua.Vm.run_all_with_host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2094" target="_blank" rel="noopener" title="lua.Vm.run_all_with_host on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.run_all_with_host(mut vm: Vm, chunk: Chunk) -> Vec<Value> needs { Host } fails { Error }
```

Execute a compiled `Chunk` under the caller's `Host`, returning all return values.

<div class="ref-item" id="lua-Vm-run_with_host" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-run_with_host">lua.Vm.run_with_host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2100" target="_blank" rel="noopener" title="lua.Vm.run_with_host on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.run_with_host(mut vm: Vm, chunk: Chunk) -> Value needs { Host } fails { Error }
```

Execute a compiled `Chunk` under the caller's `Host`, returning its first return value (or
`Nil`).

<div class="ref-item" id="lua-Vm-set_global" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-set_global">lua.Vm.set_global</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2047" target="_blank" rel="noopener" title="lua.Vm.set_global on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.set_global(mut vm: Vm, name: str, value: Value) fails { Error }
```

Bind a global variable `name` in `_G`.

<div class="ref-item" id="lua-Vm-set_limits" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-set_limits">lua.Vm.set_limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2023" target="_blank" rel="noopener" title="lua.Vm.set_limits on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.set_limits(mut vm: Vm, limits: Limits)
```

Update the resource limits applied to subsequent runs on `vm`.

<div class="ref-item" id="lua-Vm-set_seed" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-set_seed">lua.Vm.set_seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2018" target="_blank" rel="noopener" title="lua.Vm.set_seed on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.set_seed(mut vm: Vm, seed: u64)
```

Seed the VM's `math.random` generator deterministically.

<div class="ref-item" id="lua-Vm-take_output" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-take_output">lua.Vm.take_output</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2133" target="_blank" rel="noopener" title="lua.Vm.take_output on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.take_output(mut vm: Vm) -> Vec<str>
```

Return and clear all lines emitted by Lua `print(...)` calls since the last `take_output`.

<div class="ref-item" id="lua-Vm-with_hash_key" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-with_hash_key">lua.Vm.with_hash_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2004" target="_blank" rel="noopener" title="lua.Vm.with_hash_key on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.with_hash_key(key: std.crypto.SipKey, limits: Limits = Limits.standard()) -> Vm fails { Error }
```

Create a new Lua 5.1 `Vm` keyed with a host-supplied `SipKey` (such as
`std.crypto.SipKey.random()?`) for collision resistance against untrusted keys.

<div class="ref-item" id="lua-Vm-with_limits" data-of="lua.Vm"><a class="ref-name" href="#lua-Vm-with_limits">lua.Vm.with_limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L1998" target="_blank" rel="noopener" title="lua.Vm.with_limits on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.Vm.with_limits(limits: Limits) -> Vm fails { Error }
```

Create a new Lua 5.1 `Vm` with custom resource limits and the deterministic default hash key.

</div>


## Enums

<div class="ref-item" id="lua-ErrorKind"><a class="ref-name" href="#lua-ErrorKind">lua.ErrorKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L8" target="_blank" rel="noopener" title="lua.ErrorKind on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub enum lua.ErrorKind { Syntax, Runtime, Limit, Host }
```

Category of failure returned by `compile`, `eval`, and `Vm` operations.

<div class="ref-item" id="lua-Value"><a class="ref-name" href="#lua-Value">lua.Value</a><a class="ref-of" href="#of-lua-Value">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L72" target="_blank" rel="noopener" title="lua.Value on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub enum lua.Value { Nil, Bool (bool), Num (f64), Str (std.Vec<u8>), Table (std.Vec<Entry>), Function }
```

Owned Lua 5.1 value exchanged across the Blood embedding boundary.

<div class="ref-members" id="of-lua-Value">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="lua-Value-as_bool" data-of="lua.Value"><a class="ref-name" href="#lua-Value-as_bool">lua.Value.as_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L124" target="_blank" rel="noopener" title="lua.Value.as_bool on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub fn lua.Value.as_bool(v: Value) -> Option<bool>
```

Extract a boolean payload, returning `.None` for other variants.

<div class="ref-item" id="lua-Value-as_bytes_view" data-of="lua.Value"><a class="ref-name" href="#lua-Value-as_bytes_view">lua.Value.as_bytes_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L157" target="_blank" rel="noopener" title="lua.Value.as_bytes_view on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub fn lua.Value.as_bytes_view(v: Value) -> Option<[u8]>
```

Borrow raw bytes from `Value.Str` (Lua strings are 8-bit clean and may hold arbitrary bytes).

<div class="ref-item" id="lua-Value-as_i64" data-of="lua.Value"><a class="ref-name" href="#lua-Value-as_i64">lua.Value.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L141" target="_blank" rel="noopener" title="lua.Value.as_i64 on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub fn lua.Value.as_i64(v: Value) -> Option<i64>
```

Extract an exact integer payload in the `i64` range, returning `.None` for fractional or
non-finite numbers and non-numeric values.

<div class="ref-item" id="lua-Value-as_num" data-of="lua.Value"><a class="ref-name" href="#lua-Value-as_num">lua.Value.as_num</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L132" target="_blank" rel="noopener" title="lua.Value.as_num on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub fn lua.Value.as_num(v: Value) -> Option<f64>
```

Extract a numeric payload, returning `.None` for other variants.

<div class="ref-item" id="lua-Value-from_i64" data-of="lua.Value"><a class="ref-name" href="#lua-Value-from_i64">lua.Value.from_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L114" target="_blank" rel="noopener" title="lua.Value.from_i64 on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub fn lua.Value.from_i64(n: i64) -> Value
```

Construct a `Value.Num` from a signed 64-bit integer.

<div class="ref-item" id="lua-Value-from_str" data-of="lua.Value"><a class="ref-name" href="#lua-Value-from_str">lua.Value.from_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L109" target="_blank" rel="noopener" title="lua.Value.from_str on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub fn lua.Value.from_str(s: str) -> Value
```

Construct a `Value.Str` from UTF-8 text.

<div class="ref-item" id="lua-Value-get_view" data-of="lua.Value"><a class="ref-name" href="#lua-Value-get_view">lua.Value.get_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L186" target="_blank" rel="noopener" title="lua.Value.get_view on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub fn lua.Value.get_view(v: Value, key: str) -> Option<view Value>
```

Look up a string key inside `Value.Table`, returning a borrowed view of its value.

<div class="ref-item" id="lua-Value-is_nil" data-of="lua.Value"><a class="ref-name" href="#lua-Value-is_nil">lua.Value.is_nil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L119" target="_blank" rel="noopener" title="lua.Value.is_nil on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub fn lua.Value.is_nil(v: Value) -> bool
```

Return true if `v` is `Value.Nil`.

<div class="ref-item" id="lua-Value-to_str" data-of="lua.Value"><a class="ref-name" href="#lua-Value-to_str">lua.Value.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L166" target="_blank" rel="noopener" title="lua.Value.to_str on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub fn lua.Value.to_str(v: Value) -> Option<str>
```

Decode `Value.Str` into an owned UTF-8 `str`, returning `.None` for invalid UTF-8 or other
variants.

<div class="ref-item" id="lua-Value-type_name" data-of="lua.Value"><a class="ref-name" href="#lua-Value-type_name">lua.Value.type_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L174" target="_blank" rel="noopener" title="lua.Value.type_name on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub fn lua.Value.type_name(v: Value) -> str
```

Return the Lua `type()` name for `v`.

</div>


## Services

<div class="ref-item" id="lua-Host"><a class="ref-name" href="#lua-Host">lua.Host</a><a class="ref-of" href="#of-lua-Host">2 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L206" target="_blank" rel="noopener" title="lua.Host on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub service lua.Host default Host.Null
```

Embedding boundary for host-provided functions and `print` output.

Register callable global names on a `Vm` with `Vm.register_fn`. Pure Lua calls (`eval`,
`Vm.run`, `Vm.eval`, `Vm.call`) automatically run under `Host.Null`.

<div class="ref-members" id="of-lua-Host">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="lua-Host-call" data-of="lua.Host"><a class="ref-name" href="#lua-Host-call">lua.Host.call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L207" target="_blank" rel="noopener" title="lua.Host.call on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
fn lua.Host.call(name: str, args: [Value]) -> std.Vec<Value> fails { Error }
```

<div class="ref-item" id="lua-Host-print" data-of="lua.Host"><a class="ref-name" href="#lua-Host-print">lua.Host.print</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L208" target="_blank" rel="noopener" title="lua.Host.print on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
fn lua.Host.print(line: str)
```

</div>


## Layers

<div class="ref-item" id="lua-Host-Null"><a class="ref-name" href="#lua-Host-Null">lua.Host.Null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood#L212" target="_blank" rel="noopener" title="lua.Host.Null on GitHub">pkg/lua/types.blood ↗</a></div>

```blood sig
pub layer lua.Host.Null: Host
```

Default no-op `Host` that rejects host-function calls and ignores `print` notifications.


## Functions

<div class="ref-item" id="lua-compile"><a class="ref-name" href="#lua-compile">lua.compile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/parser.blood#L1325" target="_blank" rel="noopener" title="lua.compile on GitHub">pkg/lua/parser.blood ↗</a></div>

```blood sig
pub fn lua.compile(src: [u8], limits: Limits = Limits.standard()) -> Chunk fails { Error }
```

Compile Lua 5.1 source bytes into an immutable, reusable `Chunk`, enforcing `limits` on
source length and a single shared step and memory budget across lexing and parsing.

<div class="ref-item" id="lua-eval"><a class="ref-name" href="#lua-eval">lua.eval</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2146" target="_blank" rel="noopener" title="lua.eval on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.eval(src: [u8], limits: Limits = Limits.standard()) -> Value fails { Error }
```

Compile and run a Lua 5.1 snippet in a fresh sandboxed `Vm` (defaults to `Limits.standard()`).

<div class="ref-item" id="lua-eval_with_host"><a class="ref-name" href="#lua-eval_with_host">lua.eval_with_host</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood#L2153" target="_blank" rel="noopener" title="lua.eval_with_host on GitHub">pkg/lua/vm.blood ↗</a></div>

```blood sig
pub fn lua.eval_with_host(src: [u8], limits: Limits = Limits.standard()) -> Value needs { Host } fails { Error }
```

Compile and run a Lua 5.1 snippet in a fresh `Vm` under the caller's `Host` (defaults to
`Limits.standard()`).


## Trait implementations

<p class="ref-impls"><code id="lua-Eq_for_AltForm">Eq for lua.AltForm</code> <code id="lua-Eq_for_AnchorMode">Eq for lua.AnchorMode</code> <code id="lua-Eq_for_ArithOp">Eq for lua.ArithOp</code> <code id="lua-Eq_for_BaseFn">Eq for lua.BaseFn</code> <code id="lua-Eq_for_BinOp">Eq for lua.BinOp</code> <code id="lua-Eq_for_BitFn">Eq for lua.BitFn</code> <code id="lua-Eq_for_BuiltinModule">Eq for lua.BuiltinModule</code> <code id="lua-Eq_for_CallMode">Eq for lua.CallMode</code> <code id="lua-Eq_for_CallReceiver">Eq for lua.CallReceiver</code> <code id="lua-Eq_for_Capture">Eq for lua.Capture</code> <code id="lua-Eq_for_CaptureState">Eq for lua.CaptureState</code> <code id="lua-Eq_for_CapValue">Eq for lua.CapValue</code> <code id="lua-Eq_for_ClosureKind">Eq for lua.ClosureKind</code> <code id="lua-Eq_for_CompactMode">Eq for lua.CompactMode</code> <code id="lua-Eq_for_EmptyCapture">Eq for lua.EmptyCapture</code> <code id="lua-Eq_for_Entry">std.Eq for lua.Entry</code> <code id="lua-Eq_for_ErrorKind">Eq for lua.ErrorKind</code> <code id="lua-Eq_for_ExprDesc">Eq for lua.ExprDesc</code> <code id="lua-Eq_for_FloatStyle">Eq for lua.FloatStyle</code> <code id="lua-Eq_for_FuncKind">Eq for lua.FuncKind</code> <code id="lua-Eq_for_HexCase">Eq for lua.HexCase</code> <code id="lua-Eq_for_Key">Eq for lua.Key</code> <code id="lua-Eq_for_LhsTarget">Eq for lua.LhsTarget</code> <code id="lua-Eq_for_Limits">Eq for lua.Limits</code> <code id="lua-Eq_for_LongMode">Eq for lua.LongMode</code> <code id="lua-Eq_for_MathFn">Eq for lua.MathFn</code> <code id="lua-Eq_for_MeterMode">Eq for lua.MeterMode</code> <code id="lua-Eq_for_Native">Eq for lua.Native</code> <code id="lua-Eq_for_NilFieldHint">Eq for lua.NilFieldHint</code> <code id="lua-Eq_for_Op">Eq for lua.Op</code> <code id="lua-Eq_for_PadAlign">Eq for lua.PadAlign</code> <code id="lua-Eq_for_PatMode">Eq for lua.PatMode</code> <code id="lua-Eq_for_ResolvedVar">Eq for lua.ResolvedVar</code> <code id="lua-Eq_for_ReturnMode">Eq for lua.ReturnMode</code> <code id="lua-Eq_for_StringFn">Eq for lua.StringFn</code> <code id="lua-Eq_for_TableFn">Eq for lua.TableFn</code> <code id="lua-Eq_for_TokKind">Eq for lua.TokKind</code> <code id="lua-Eq_for_UpvalDesc">Eq for lua.UpvalDesc</code> <code id="lua-Eq_for_Value">std.Eq for lua.Value</code> <code id="lua-Eq_for_VarargMode">Eq for lua.VarargMode</code> <code id="lua-Show_for_Error">std.Show for lua.Error</code> <code id="lua-Show_for_ErrorKind">Show for lua.ErrorKind</code></p>


## Files

| File | Items |
|---|---|
| [pkg/lua/format.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/format.blood) | 0 |
| [pkg/lua/lexer.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/lexer.blood) | 0 |
| [pkg/lua/parser.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/parser.blood) | 1 |
| [pkg/lua/pattern.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/pattern.blood) | 0 |
| [pkg/lua/types.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/types.blood) | 23 |
| [pkg/lua/vm.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lua/vm.blood) | 20 |
