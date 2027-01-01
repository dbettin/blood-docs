---
title: blood guide
description: Run blood guide and the compiler prints these 19 short cards, which are copied here from blood 0.0.30.
---

The cards ship inside the compiler, so they work offline and always match the version you run. They're terse because agents read them too.

```sh
blood guide              # the overview
blood guide list         # topics
blood guide effects      # one topic
blood --json guide std   # as JSON
```

| Topic | Covers |
|---|---|
| [`overview`](#overview) | Default overview: minimal package, 5 core laws, workflow, live verbs |
| [`std`](#std) | Compact typed everyday std signature card |
| [`language`](#language) | Syntax, types, structs/enums, pattern matching, traits, generics, loops, closures, visibility |
| [`ownership`](#ownership) | Borrows, mut/move at call sites, linear types, 24-byte buffers, views, clone ladder |
| [`effects`](#effects) | needs/fails/provide, callbacks/traits, try/catch, ?/??, defer/errdefer, diagnostic codes |
| [`bytes`](#bytes) | Bytes, [u8], str vs Vec<u8>, what copies vs borrows, UTF-8, Reader, bind.Pack |
| [`packages`](#packages) | package.blood, workspace.blood, blood pkg, blood toolchain, and finding Blood's own packages |
| [`concurrency`](#concurrency) | Tasks, PoolTasks, scoped parallelism, channels, Mutex, atomics, cancellation |
| [`resilience`](#resilience) | pkg/schedule retries and budgets, pkg/ratelimit, pkg/pool, Semaphore, SingleFlight, timeouts |
| [`http`](#http) | pkg/http Client, layers, App, Router, @derive(http.Api), SSE, WebSocket, H2/H3, TestServer |
| [`telemetry`](#telemetry) | std.Log, spans, pkg/log layers, pkg/metrics, pkg/otel, otel.http, otel.grpc |
| [`testing`](#testing) | test blocks, assert, dbg(), TempDir, MemFs, blood test flags, --seeds, pkg/verify |
| [`ui`](#ui) | pkg/ui native GUI, pkg/tui terminal UI, pkg/terminal (App, Style, tokens) |
| [`perf`](#perf) | blood profile, blood bench, @budget, @overflow, SIMD, hidden clones, files and sockets |
| [`ffi`](#ffi) | Declaring C code, extern service, @export, abi.C, library builds, WebAssembly |
| [`style`](#style) | Everyday Prefer/Avoid idioms, package/file layout, visibility, fluent config, build DSLs |
| [`naming`](#naming) | Canonical vocabulary, lookup/ownership suffixes, predicates, avoiding stutter |
| [`traps`](#traps) | Common compiler/runtime traps, CLI refusals, and what Blood does not have yet |
| [`upgrading`](#upgrading) | blood update, toolchain use, UPGRADE.md, api-diff.txt, pkg update, rewrite, lint --fix |

## overview

Default overview: minimal package, 5 core laws, workflow, live verbs.

~~~~text title="blood guide overview"
Blood guide
package.blood:
Package { name: "app" }
src/app.blood:
namespace app
@derive(Copy)
pub struct Point { x: i64, y: i64 }
@derive(Copy)
pub enum Shape { Dot, Line { a: Point, b: Point } }
pub fn area(s: Shape) -> i64 {
    match s {
        Shape.Line { a, b } => (b.x - a.x) * (b.y - a.y),
        Shape.Dot => 0,
    }
}
pub fn checked(n: i64) -> i64 fails { std.Malformed } {
    if n < 0 { fail std.Malformed { at: 0 } }
    n
}
test "shapes" {
    let p = Point { x: 1, y: 2 }
    let s = Shape.Line { a: p, b: Point { x: 5, y: 6 } }
    let total = area(s)
    total = total + checked(2)?
    assert total == 18
    assert area(Shape.Dot) == 0
}

Workflow (--read-only-store skips sync; test to iterate):
  blood load . bind once
  blood test [-k SUB] [TGT] --show-output,--list,--trace; dbg(x)
  blood check [PATH|SYM...]; blood lint at end
  blood show SYM... --sig,--callers,--expanded
  blood map [--sig] [PATH|GLOB]
5 core laws:
  1. Ownership: params borrow; mut/move x: T (f(mut x)/f(move x)); `let` is mutable by default (no `let mut`).
  2. Length: .len() not .len.
  3. Failures: fn f() -> T needs { S } fails { E }; ?/??; try { f()? } catch { E{..}=>.. }; tests omit fails.
  4. Effects: provide { std.sys.Host } { .. } at root (std.os.Libc separate).
  5. Syntax: @derive(Copy), continue(..), pub/priv, . not ::, if x is .Some(v), "$x ${e}", tail returns.
Idioms: std.mem.take/replace(mut x,move v); errdefer (on fail); @ptr FFI slices; std.bytes.validate_utf8 (to_str owns, no .clone()); r#"..."#; @overflow(wrap) wrap only.
CLI: pub fn main() fails { std.sys.IoError, std.Malformed } { provide { std.sys.Host } { let a = std.os.args(); let s = if a.len() > 0 { std.sys.Fs.read_text(a[0])? } else { std.sys.Stdio.read_all_bytes(std.u64.MAX)?.to_str()? }; std.sys.Stdio.write_out(s)? } }
Run: blood new PATH | blood pkg search [Q] | blood guide std|upgrading|list
Stdlib: std(Vec,Map,Set,Option,Result,bytes,text,json,num,math,slice,sort,iter,hash,ord,enc,mime,url,compress,path,fs_ops,os,sys,time,rand,sync,tasks,test,meta),bind,cli,ws
Verbs (18): new,pkg,cache,toolchain,update,lsp,load,check,lint,test,bench,show,build,run,profile,map,guide,rewrite
~~~~

## std

Compact typed everyday std signature card.

~~~~text title="blood guide std"
Blood std (exact sigs; params borrow unless mut/move; `blood map --sig 'std.*'`)
CLI: pub fn main() fails { std.sys.IoError, std.Malformed } { provide { std.sys.Host } { let a = std.os.args(); let s = if a.len() > 0 { std.sys.Fs.read_text(a[0])? } else { std.sys.Stdio.read_all_bytes(std.u64.MAX)?.to_str()? }; std.sys.Stdio.write_out(s)? } }
str/std.text ("$x" "${e}"; .clone()->str; s[a..b] traps utf8_boundary; view .to_owned()->str):
  .len()->u64 .byte(u64)->u8 .is_empty()->bool .starts_with(str)->bool .ends_with(str)->bool .contains(str)->bool
  .find(str)/.find_from(str,u64)->u64 fails { NotFound } mut .push(str)
  .trim()->str .split(str)->Vec<str> .lines()->Vec<str> .replace(str,str)->str
  std.text: join(Vec<str>,str)->str show<T:Show>(T)->str push_u64(mut s:str,u64) push_i64(mut s:str,i64)
  from_utf8(Vec<u8>)/from_utf8_slice([u8])->str fails { Malformed } (Malformed{at:u64})
  .chars()->std.text.Chars (Char: refined u32; let u:u32=c) .is_char_boundary(u64)->bool .floor_char_boundary(u64)->u64 std.text.decode_char(str,u64)->std.text.Decoded
std.bytes.Bytes (auto-borrows [u8]; std.bytes.of_str(str)->Vec<u8>):
  Bytes.new()->Bytes Bytes.with_capacity(u64)->Bytes .len()->u64 .is_empty()->bool .view_of()->[u8]
  mut: .push_byte(u8) .push_str(str) .push_bytes([u8]) .push_u64(u64) .push_i64(i64) (decimal text)
  mut: .push_u{16,24,32,64}_{le,be} (raw bytes) .clear() .slice_mut(u64,u64)->[u8]
  .to_str()->str fails { Malformed } | Bytes.into_vec(move b:Bytes)->Vec<u8>
std.Vec<T> (prelude; auto-borrows [T], [T].to_vec(); v[i] traps):
  [] Vec.new<T>()/Vec.with_capacity<T>(u64)/Vec.filled<T>(u64,move T)->Vec<T> .len()->u64 .is_empty()->bool .contains(T)->bool
  mut: .push(move x:T) .pop()->T fails { NotFound } .clear() .sort() .sort_by((T,T)->Ordering fails E) fails E
  .get(u64)->T fails { NotFound } .get_view(u64)->Option<view T> .get_cloned(u64)->Option<T>
  .slice(u64,u64)->Vec<T> .view_of()->[T] .items.slice_mut(u64,u64)->[T]
std.Map<K,V> & std.Set<T> (prelude; K/T: Eq+Hash; Map keeps insertion order until .remove; mut .shift_remove(K)->Option<V> keeps it):
  Map.new<K,V>()->Map<K,V> mut .insert(move k:K,move v:V) mut .remove(K)->Option<V> .len()->u64 .contains(K)->bool
  .get(K)->V fails { NotFound } .lookup(K)->Option<V> .get_view(K)->Option<view V> .keys_view()->[K] .for_each((K,V)->() fails E) fails E
  std.OrderedMap<K,V> (keeps order on .remove): std.OrderedMap.new<K,V>() mut .insert(move k:K,move v:V) mut .remove(K)->Option<V> .get/.get_cloned/.get_view .for_each
  Set.new<T>()->Set<T> mut .insert(move x:T)->bool mut .remove(T)->bool .contains(T)->bool .len()->u64 .items_view()->[T]
std.num: parse_u64(str)->u64/parse_i64(str)->i64 fails { Malformed, std.Overflow } | parse_f64(str)->f64 fails { Malformed }
  min/max(move a:T,move b:T)->T clamp(move x:T,move lo:T,move hi:T)->T | .to_u64/i64/f64/u8()
Option<T> & Result<T,E> (try { f()? } catch { E{..}=>.. }; try f()->Result<T,E> (1 err); let x:Option<T>=try f() (1+ errs)):
  .Some(v)/.None o??fb let .Some(v)=o else{..} .is_some()->bool .is_none()->bool
  move o: .unwrap_or(move fb:T)->T .map((move T)->U fails E)->Option<U> fails E
  Result: ? propagates .is_ok()->bool .is_err()->bool | move r: .ok()->Option<T> .err()->Option<E>
std.sys.Fs (needs { std.sys.Fs }; in Host; all fail { std.sys.IoError }):
  read_text(str)->str fails { std.sys.IoError, Malformed } read(str)->Vec<u8> write(str,Vec<u8>) std.sys.write_text(str,str)
  list(str)->Vec<std.sys.DirEntry> exists(str)->bool make_dir_all(str) open(str,std.sys.OpenHow)->std.os.Fd close(move fd:std.os.Fd)
std.sys.Stdio/Env/Process (in Host) | std.os (Libc NOT in Host):
  Stdio: eprintln(str) | fails { std.sys.IoError }: read_in(mut std.bytes.Bytes)->u64 (0=EOF) write_out([u8])
  Env: var(str)->Option<str> arg(u64)->Option<str>
  Process: run(std.sys.command(str))->std.sys.Output fails { std.sys.IoError, std.sys.Nonzero } | std.sys.spawn_io doesn't wait
  std.os: args()->Vec<str> needs { std.sys.Env }|print/eprint(str) needs { std.os.Libc } fails { std.os.Errno }|env(str)->str needs { std.sys.Env } fails { NotFound }
std.json (@derive(std.Json); field @std.Json(omit_empty)): encode<T:std.Json>(T)->str decode<T:std.Json>(str)->T fails { std.json.Bad }
  Cursor.new([u8])->Cursor | fails { std.json.Bad }: .field(str)->Cursor .as_u64()->u64
  format_pretty(str)/format_pretty_with(str,PrettyOptions)->str fails { std.json.Bad } encode_pretty_into<T:std.Json>(T,PrettyOptions,mut std.bytes.Bytes)
  push_str_with(mut std.bytes.Bytes,str,PutStrOptions) | @derive(std.JsonSchema): json_schema()->std.json.Value
std.path: join(str,str)->str parent(str)->str fails { NotFound } normalize(str)->str relative(base:str,p:str)->str OsPath.from_str(str)->OsPath | cli.RawOperand
std.Log (default Null; needs { std.Log }): trace/debug/info/warn/error(str,fields=[]) log(Level,str,str,fields,ctx) span(str)->Span .end(move s) with_span
std.Redacted<T>: .new(move T) .expose()->view T .into_inner(move r)->T .eq_bytes/.eq_str->bool | std.SecureMap<K,V>: .new()/.with_key(SipKey) .insert/.remove/.get/.get_cloned/.get_view/.contains
std.time: seconds/millis(i64)/nanos(u64)->Duration wall_ns()->i64 sleep(Duration) Timer.start()/.elapsed_ns()/.elapsed_ms() add/between utc/local parse_rfc3339(str)->Timestamp fails { Malformed } format_rfc3339(Timestamp)->str
std.tasks (PoolTasks, Tasks.Deterministic): scope/fork/all/race/with_timeout Task.join/join_ok/cancel scope_token() sleep(Duration) par_map for_n_bounded | std.sync.SingleFlight<K,V,E>: .new/.share/.release/.forget/.run_shared/.run_cloned
std.sim: SimHost (+ Sim{Tape,Clock,Net,Env}Store, SimDisk) | Env.{seed,replay,advance,partition,heal,disk_crash,set_var}
more: std.sort.sort_by_key|std.text.ascii_lower_str/eq_ignore_ascii_case|std.enc.{hex,base64}_{str,decode_vec}|std.mime.{from_path,sniff}|std.rand.seeded|std.url|std.compress.{gzip,deflate,zstd}|@derive(cli.Command)/cli.parse
tests: std.r#test.TempDir.with_prefix(str)->TempDir needs { std.sys.Env, std.sys.Fs } fails { std.sys.IoError } .close(move t) needs { std.sys.Fs } fails { std.sys.IoError }|provide { std.sys.MemFs }|UI: pkg/ui/app ui.app.run
~~~~

## language

Syntax, types, structs/enums, pattern matching, traits, generics, loops, closures, visibility.

~~~~text title="blood guide language"
# Blood Language

Each `.blood` file belongs to one package. `namespace a.b` runs to the next `namespace` or the file's end. No imports: write `p.thing`, or a bare `@prelude` name (`Vec`, `Option`, `Result`, `Map`, `Eq`). `//` and `///` only; omit `;`. Dot paths, never `::`.

## Definitions & visibility
`pub` exports an item or field. A `priv` item is for its file and, by its bare name, for other files of its namespace and package. A `priv fn T.f` is only for its file. You can read a `priv` field only in its package, and write it or build, update or destructure its struct only in its namespace. With neither, it's public for now.
```blood
namespace shop.cart
pub struct Line { sku: str, qty: u64 = 1 }
@derive(Copy, Eq, Show) pub enum Status { Open, Paid { at: u64 } }
pub fn Line.total(l: Line) -> u64 { l.qty * 3 }
```
A `T.f` that takes a `T` first is a method. Constructors: `T.new`, `T.from_*`, `T.open`.

## Types & ownership
- `u8..u64`, `i8..i64`, `f32`, `f64`, `bool`, `str`, `[T]`, `[T; N]`, `Vec<T>`, `Option<T>`, `Box<T>`, tuples `(A, B)` (`.0`/`.1`), `view T`. Float `*` and `+` are never fused (`a * b + c` rounds twice); call `std.f32.fma` or `std.f64.fma` for one rounding.
- Strings: `"$name"`, or `"${user.name}"` for anything longer (`"$user.name"` is `user`, then the text `.name`); types need `Show`, and a derived one writes `Status.Open`, not `Open`. `$$` is a dollar, `r#".."#` is raw, and `s.push(t)` appends (no `+`).
- Struct fields may have defaults; `Row { n: 6, ..old }` takes the rest from `old` (moving fields that aren't `Copy`), `Row { next, n: 0 }` shorthands a local. Recursive structs use `Vec`/`Box`; enums can recurse.
- In a call, labels after the other arguments fill one struct parameter: `list("ab", offset: 5)` is `list("ab", .{ offset: 5 })`. A label never names a parameter.
- Enums: `Shape.Pt(3, 4)` or `.Pt(3, 4)`; a sole named field sits at position 0 (`Option.Some(x)`, `.Ok(v)`, `.Err(e)`); multi-field use braces `.Note { tag: "ok" }`; units `.None`, `.Empty`. No bare `Some(x)`/`Ok(x)`: write `.Some(x)` where the type is known, else `Option.Some(x)`.
- `type Percent = u64 where self <= 100` traps on violation; `Percent.check(n)` -> `Option`.
- `let` is mutable (no `mut`). Params are read borrows unless `mut`/`move`; repeat at call sites (dot receiver `mut` automatic). `@derive(Copy)` copies; `linear` consumes once; others affine (move/`.clone()`).

## Pattern matching
`if x is .Some(v)`, `k is .A | .B`, `let .Some(v) = x else { return }`, `match x { .Some(v) if v > 0 => v, .Some(_) => 0, .None => 0 }`. `match` is exhaustive; `Row { a, .. }` skips the rest; no range/slice patterns; guards only read. `is` takes no tuple, `match` does: `match (a, b) { (.Some(x), .Some(y)) => x + y, _ => 0 }`. `is` binds tighter than `??`.

## Loops
```blood
for i in 0..n { }     // or 1..=n
for x in xs { }       // borrow
for x in mut xs { }   // edit in place
for x in move xs { }  // consume Vec
loop (i: u64 = 0, acc: u64 = 0) {
    if i > n { break acc }
    continue(i + 1, acc + i)
}
```
`for` walks ranges, arrays, slices, `Vec`s and `std.Iter`s; for others use `text.chars()`, `map.entries()` (clones), `map.keys_view()`, `set.items_view()`, `bytes.view_of()`. It may take `else`. `if`/`match` are expressions; `break val` is the loop value; bare `break`/`return` yield `()`. Stateful loops step via `continue(..)` or exit via `break`, `return`, or a non-unit tail.

## Generics & traits
`fn twice<T>(x: T, f: T -> T from { f }) -> T { f(f(x)) }`. Type args infer; write `<Line>` only when unconstrained. Plain `<T>` on `fn`/`impl`/`trait` requires `Discard`; `?Discard` accepts linear values. `struct`/`enum` headers have no implicit `Discard`; `<T: Discard>` opts in. `@derive(...)` writes impls; `==`/`!=` dispatch via `std.Eq`, `< <= > >=` via `std.Ord` (only operator traits; arithmetic built-in). `.clone()` is built in: never derive it, and never `impl` a structural trait (`std.Clone`, `std.Copy`, `Discard`). No `as`: write `x.to_u64()`.

## Functions, failures, closures
`fn f(x: T) -> U needs { S } fails { E }`: return type precedes `needs`/`fails`; optional `requires cond`, `ensures { r => cond }`. `fail .Bad { code: 42 }` picks the unique `fails` variant. `?` propagates, `??` defaults, `catch { E { .. } => v }` handles: name an enum error's variant, join patterns with `|`, pass others on: `_ => ?`. Closures go straight into calls: `xs.filter { x => x.ok }`, `{ (a: T, b: T) -> Ordering => b.n.cmp(a.n) }`; zero-arg `retry() { refresh() }` / `{ => refresh() }` (argument). Types: `A -> B` (read borrow, right-assoc), `() -> R`, `(A, B) -> R`, `(mut T) -> R`; clauses `from { .. }` then `fails E`. A stored closure (`fn(T) -> R`) can't capture.

See also: `blood guide std`, `blood guide ownership`, `blood guide effects`
~~~~

## ownership

Borrows, mut/move at call sites, linear types, 24-byte buffers, views, clone ladder.

~~~~text title="blood guide ownership"
# Ownership and Memory

One writer or many readers, with **no lifetime syntax**: a place is a local or a path into one, and the checker works out where each view came from (its **origins**). There's no hidden reference counting, and you copy with `.clone()`. A slice `s[a..b]` is a view too, even as a `str`. You can return a slice of a borrowed parameter; to keep an owned `str`, in a field or a `Vec<str>`, write `s[a..b].clone()`.

## Words
- **Owner**: frees; `.clone()` duplicates. `.to_owned()` turns a `view str`/`view T` into an owner; a slice uses `.to_vec()`.
- **View**: read-only borrow (`let w = v[0]`); `view str`/`[T]` borrow storage; plain `str` owns, `-> view str` lends.
- **Holder**: holds a view (local, `view T` field, `Vec<view T>`, return); loan ends at last use.

## Call sites
| Param | Meaning |
|---|---|
| `x: T` | read borrow |
| `mut x: T` | exclusive borrow; may write |
| `move x: T` | takes ownership (`let File { fd, .. } = move f`) |

Write read param: `cannot_mutate_immutable_borrow`; move out: `moved_read_param`. `for x in move xs` items pass with or without `move`; sinks (`Vec.push`, `Map.insert`) store by `move`. Even when `total` takes `[T]`, `total([r])` moves a non-`Copy` `r` because `[r]` builds an owned `[T; 1]` temporary before borrowing it as `[T]`.

## Rules (refusal)
1. Call states access; direct arg-0 `mut` args evaluate first (`v.push(v.len())`), rest reserve (`call_aliases`, `aliased_call_arguments`).
2. `move s` is gone until reassigned (`use_after_move`). A field can move out alone; refill it before using the whole struct.
3. Loan ends at holder's last use.
4. Live view blocks writes to its place; sibling fields writable (`live_view`).
5. `mut` call conflicts only with places the callee changes.
6. `rows[i].n = ..` writes in place; `let r = rows[i]` views (`live_view`).
7. `mut` place empty between statements, full at exit (`mut_place_empty`).
8. Copy out of element, never move (`move_from_index`); plain bits move.
9. Returned view carries sources' origins (`from { a, b }` sets ceiling); locals cannot escape (`view_escapes`).
10. Arena slice confined to its `provide { std.mem.Arena }` block (`region_escape_return`).
11. `view T` field keeps lender live through holder move/clone.
12. `Vec<view str>` accepted (`std.text.split_views`); `Vec<str>` never views.
13. Capturing closures go straight into calls (`T -> R`); only functions and other closures can be stored, as `fn(T) -> R` (`unsupported closure`, `second_class_closure`).
14. View cannot outlive its lender's block.

## Zero-RC buffers
- 64-bit `buf<T>` is 24B `{ ptr, len, cap }` (`Vec`); `Box<T>` is 8B. `str` is 24B, <=23 inline.
- No hidden refcounts/CoW. `Shared<T>`, `Channel<T>`/`Sink<T>`, `std.sys.Waker` use atomics. Recursive enum cells are headerless, uniquely owned, deep-copied on `.clone()`.
- Static (`cap == 0`) and borrowed text are never freed in place.
- `v[i]`, `v[i].field`, `for x in v`, `Map.get_view` view until last use, never an owner; `Map.get`/`Vec.get` clone, `get_view` borrows.

## Linear types
`linear` releases once (`linear_not_consumed`); `defer`/`errdefer` unwind in reverse on structured exits.
- `Shared<T>` is `linear`: `new`/`release`, `new_mutex`/`release_mutex`, `release_with(move x) { move v => ... }`. `x.share()` inside `fork { ... }`.
- Also linear: `std.os.Fd`, `DirFd`, `Task<T, E>`, `kv.KvDb`.
- `Option<linear T>`: `if x is .Some(v)` borrows a local unless `move x`; fresh linear `let .Some(v) = x else { return }`.
- `T: ?Discard`: `Vec.new_linear<T>()`, `push_linear`/`pop_linear`, `Vec.drain_with(move v) { move x => ... }`.
- Swap: `std.mem.take(mut x)`, `replace(mut x, move v)`, `Vec.replace`/`Vec.take`.

## Clone ladder
1. Borrow: `view`, `get_view`, `get_view_str`, `view_of`/`view_of_mut`.
2. `move` into a single-caller sink.
3. `.to_owned()`/`.to_vec()` own what a view shows; `.clone()` duplicates an owner.
`as_*` borrows, `to_*` copies, `into_*` consumes, `from_*` constructs. Views don't keep buffers alive; reuse `Vec`/`Bytes` with `.clear()`.

See also: `blood guide std`, `blood guide language`, `blood map --sig std.text.split_views`.
~~~~

## effects

needs/fails/provide, callbacks/traits, try/catch, ?/??, defer/errdefer, diagnostic codes.

~~~~text title="blood guide effects"
# Effects, Errors and Diagnostics

## Signatures

`fn f(x: T) -> U needs { S } fails { E }`: return first; tests infer `fails`.

- `needs { .. }`: services/composite layers; never concrete layer/value/fn (`effect_kind_mismatch`).
- `fails { .. }`: error types (struct/enum satisfying `Discard`; else `invalid_error_type`); a `fail` the row doesn't name is `unhandled_failure`.
- `service S default L`: `main` can't build an `L` that can fail or has params, `let` or `defer`/`errdefer`; tests write `provide`.

## Services and provide

Roots (`main`, tests) wire `provide { L } { .. }`, and `main` leaves what it provides itself out of its `needs`. Helpers need authority for host services (`service_wiring`).

```blood
test "clock" {
    provide { std.sys.Clock.Fixed } { assert std.sys.Clock.now() == 0 }
}
```

- One `provide` sorts deps and drops stateful layers LIFO. Wrapping layers
  (`layer S.Wrap: S needs { S }`) stack left-to-right above the base in any base position
  (`provide { S.Live, S.Auth, S.Log }`: `S.Log` innermost).
- Services are open interfaces (pure code too): libraries ask `needs { S }`; any pkg writes a
  `layer`.
- Single-service layers are bare (`S = L` disambiguates); `layer B = { A, C }` groups layers; `provide { std.sys.Host }` is roots-only, lazy.
- Layers take `view`/`move` state (`mut`: `layer_captures_borrow`), may declare `fails`, bind `let` steps, and register `defer`/`errdefer` calls (one direct non-generic call, no nested args; `errdefer` cannot fail); ops narrow/omit the op's `fails`.

## Callbacks and traits

- Closure types (`T -> R`, `|T| -> R`) have no `needs` clause. Inline callback literals inherit the
  caller's ambient `needs` and run under the caller's `provide` stack (missing wiring is
  `service_wiring`). Two exclusions apply: non-`@inline` synchronous callbacks refuse
  `std.mem.Arena` (`service_wiring`), and parallel callbacks (`par_map`, `par_for`) forward only
  `shareable` services. A named `fn` with `needs` can also be passed to an inline `T -> R` parameter
  when the caller holds or provides its services.
- Closure types forward failures only via `fails E`; literals cannot name their own `fails` set.
  Unforwarded failures are `unhandled_failure` or `undeclared_failure`.
- Stored `fn(...)` values carry no ambient services or failures. Passing or storing a named `fn`
  with `needs` or `fails` as `fn(...)` is `second_class_closure`; calling an ambient service inside
  a stored `fn(...)` body is `service_wiring`.
- Traits and `impl` blocks are strictly pure: `needs` on an `impl` header is `syntax_error`, `needs`
  on a trait or `impl` method is `old_syntax`, and trait or service ops cannot take a `fails E`
  callback (`type_mismatch` on `impl`). Trait methods may declare concrete `fails { E }`, and each
  `impl` must match that exact row. For capability-bearing operations, use a `service` and put
  `needs` on each `layer` (not on a service op: `not_built_yet` on a signature, `unsupported_type`
  on a default method body).

```blood
fn run_with<T>(f: || -> T fails E) -> T fails E { f()? }

test "callback inherits needs" {
    provide { std.sys.Clock.Fixed } {
        let now = run_with() { std.sys.Clock.now() }
        assert now == 0
    }
}
```

## Failures, `?`, `??`, try/catch

```blood
@derive(Copy, Show) struct TooBig { n: u64 }

fn checked(n: u64) -> u64 fails { TooBig } {
    if n > 100 { fail TooBig { n } } else { n }
}

fn use(x: u64) -> u64 {
    let a = try { checked(x)? } catch { TooBig { .. } => 100 }
    a + (checked(x) ?? 100)
}

pub fn main() -> u8 needs { std.sys.Stdio } {
    try { let _ = checked(200)?; 0 } catch { e => { std.sys.Stdio.eprintln("app: $e"); 1 } }
}
```

- `fail .NotFound`, `fail .Bad { code: 42 }`, `fail .Bad(42)` infer the type from the unique `fails` variant.
- `?` propagates: on `Result<T, E>`, returns `.Err(e)` in a `Result`-returning fn (same `E`), else
  raises `e` (`fails { E }`, `try`, or test; `E` an error type, not `str`). On `Option`, returns
  `.None` (only in an `Option`-returning fn). `??` defaults a failure/`.None` (right-assoc).
  `try f()` or `try { .. }` without `catch` turns one error type into `Result<T, E>`, or (with expected `Option<T>`, e.g. `let x: Option<T> = try f()` or `-> Option<T>`) maps 1+ concrete errors to `.None` (infallible and forwarded `fails E` are rejected).
- `try { .. } catch { .. }`: name an enum error's variant; `|` joins patterns across error types;
  cover all or end `_ => ?` / `_ => v`. Postfix `expr catch { .. }` (same line) wraps the whole
  operand like `try`, so `f(g()?) catch { .. }` also catches `g()?` in arguments; bind args first
  to catch only `f`. `SilentCatch`/`EmptyCatchSwallow` warn on dropping catch-alls or `()`/`""`
  arms.
- `catch` guards must be pure read-only: no assignment, mutation, move, `defer`, `fail`, or `needs` calls (`invalid_pattern_guard`).
- `main` returns `()` or its `u8` exit status. Uncaught failures print `blood failure:` and exit 1; catch them to say more.
- A trailing `e => ..` catches remaining errors: one type prints with `"$e"` (`Show`); for several,
  `e` can only be re-raised (`fail e`), so match each: `std.sys.IoError { path, kind } => ..`.

## defer and errdefer

```blood
fn write_line(path: str, line: str) -> () needs { std.sys.Fs } fails { std.sys.IoError } {
    let fd: std.os.Fd = std.sys.Fs.open(path, std.sys.OpenHow.Truncate)?
    defer std.sys.Fs.close_quiet(move fd)
    std.sys.Fs.write_all(fd, line)?
}
```

- `defer action` runs reverse on fallthrough, `return`, `?`, `fail`, `break`, `continue`; traps skip defers. `errdefer action`/`errdefer { .. }` runs only on failure and cannot fail.
- `defer close(move fd)?` propagates on normal exit; an existing failure wins during unwinding. Handle cleanup errors locally before returning a linear value, or the transfer is cancelled (`linear_not_consumed`).
- Jumping out of an action (including `?` early return) is `jump_out_of_defer`.

## Diagnostic codes

| Code | Raised when / fix |
|---|---|
| `unhandled_failure` | `try`/fn misses a failure: catch or add to `fails` |
| `unreachable_catch_arm` | arm that can't match: delete it, or check the error's type |
| `service_wiring` | `provide` capability fn cannot hold, or no provider: add `needs` or provide at root |
| `missing_provider` | layer needs unprovided service: add to same `provide` or `needs` one level up |

See also: `blood guide language`, `blood guide ownership`, `blood guide traps`.
~~~~

## bytes

Bytes, [u8], str vs Vec<u8>, what copies vs borrows, UTF-8, Reader, bind.Pack.

~~~~text title="blood guide bytes"
# Bytes, Slices and Text

Take `[u8]`, build in `std.bytes.Bytes`, return `Vec<u8>` (`b.into_vec()`: no copy). `str` is UTF-8, `mut [u8]` writable. Helpers below are `std.bytes.*`.

## Views and slices
- `b"..."` is fixed `[u8; N]`, filling `Vec<u8>`/`[u8; N]`. Arrays, `str`, `Vec<T>`, `Bytes` auto-borrow to `[u8]` params (no `.view_of()`); `mut [T; N]` -> `mut [T]`.
- `d[a..b]`, `xs[..2]`, `xs[1..]`. `Bytes`: `Bytes.view_range(from, to)`, `b.slice_mut(from, to)` (`0, b.len()` = all). `[u8]` has `std.bytes` dot-calls, e.g. `d.find_byte(0, d.len(), '\n')`.

## Ownership and copies
One owner. 64-bit `buf<T>`: 24B `{ptr,len,cap}`; `str` 24B, up to 23B inline. Read params borrow; `.clone()` copies heap (inline/static is free); slices cannot outlive the lender. A value is freed after its last use, not at the end of its block, and an address that C holds isn't a use: `defer keep(v)`, with `priv fn keep<T>(_v: T) {}`, keeps `v` until the block ends.
- `d[a..b]`, `view_of()`: borrow. To write, `Vec`/`buf` have `view_of_mut()`, `Bytes` has `slice_mut(from, to)`.
- `Bytes.from_vec(move v)` / `b.into_vec()`: transfer, zero copy.
- `b.to_str()` / `to_str_range(a, b)`: validate UTF-8, owned `str`; fails `Malformed { at }`. `Bytes.into_str(move b)`: validates, transfers storage, no copy.
- `to_str(d)` / `std.text.from_utf8_slice(d)`: validate `fails { std.Malformed }`, copy. `std.text.from_utf8_lossy(d)`: owned `str`, invalid -> U+FFFD. `of_str(s)`: `str` -> bytes.

## Bytes and UTF-8
`Bytes.with_capacity(n)` has `len == 0`; `Bytes.zeroed(n)` zeroes `0..n`. `b.resize(new_len, fill)` fills new bytes; `clear()`. Append `push_byte`, `push_bytes(d[a..b])`, `push_str`, `push_u64`; read `view_of()`.
- `validate_utf8(d) fails { std.Malformed }`: no alloc, SIMD. `Fs.read_text` fails `Malformed` on non-UTF-8; use `from_utf8_lossy` or `[u8]`.

## Scan and compare
`[from, to)` needs `from <= to <= d.len()`: `find_byte(d, from, to, b)` and `find(d, from, to, needle)` return absolute `u64` or `to`.
- Lines: `let at: u64 = 0`; `while at < src.len()`; `let start = at`; `let end = next_line(src, mut at)`; read `src[start..end]` (strips LF and one CR, keeps empty lines; no alloc/needs/fails).
- `cmp(a, b) -> std.Ordering`, `common_prefix_len(a, b) -> u64`; `str` auto-borrows.

## Raw I/O
`std.os.filter(report)` needs `std.os.Libc`, fails `std.os.Errno`, and passes `fn report(d: [u8], mut out: Bytes)`. `Fs.read_into(path, mut data)?` appends a file (`data.clear()` to replace); `Stdio.write_out(out)?` / `write_err_bytes(out)?` write raw, no newline; those fail `std.sys.IoError`. `Stdio.read_all_bytes(cap: u64) -> Bytes` caps at `cap`, probing one byte over (`IoKind.Invalid` on excess).

## Reader, bind.Pack
`std.bytes.Reader.new(src)` borrows `[u8]` (zero alloc, `Copy`): `u8()`, `u{16,32,64}_{le,be}()`, `take(n) -> Option<[u8]>`, `skip(n) -> Option<()>`, `pos()`, `remaining()`. `take`/`skip` guard overflow, allow `0` at EOF, leave cursor on `.None`; copy bookmarks.
`Vec.new<u8>()`/`Vec.with_capacity<u8>(cap)`: `push`, `push_u{16,32,64}_{le,be}`, `push_bytes`,
`push_hex(x, width, std.enc.Case)`, `view_of() -> [u8]`.
- `bind.Pack`: canonical ULEB128 (`u{16,32,64}`; `80 00` fails `std.Malformed`), ZigZag
  (`i8`-`i64`: `-1` = `0x01`, vs SLEB128 `0x7F`).
- `bind.varint_len(x)`, `bind.put_u64_varint(mut dst, at, x) -> u64`.
- `bind.read_uleb128(bytes, at) -> bind.VarintStatus`: accepts `80 00` (10B max).
- `pkg/binfmt`: `binfmt.read_{u,s}leb128` (`std.bytes.Reader`),
  `binfmt.push_{u,s}leb128` (`Vec<u8>`).

## Framing
`Vec<u8>`/`Bytes`: `push_u{16,32,64}_{le,be}(x)`, `put_u{16,32,64}_{le,be}(at, x)` (only within `0..len()`, else `bounds_check`). Frame: `let at = out.len()`, `out.push_u32_be(0)`, payload, `out.put_u32_be(at, length)`. `b.consume(count)` drops a prefix and moves the tail to 0 (all of it: O(1)); subtract `count` from offsets and `Span`s you saved.

See also: `blood guide std`, `blood guide effects`, `blood map --sig std/bytes.blood`
~~~~

## packages

package.blood, workspace.blood, blood pkg, blood toolchain, and finding Blood's own packages.

~~~~text title="blood guide packages"
# Packages and First-Party Libraries

One `package.blood` per package; `workspace.blood` groups members. `blood show`/`map` cover `std`, workspace members and added packages. Before writing any reusable helper, run `blood pkg search [QUERY...]` (offline) and preview with `blood pkg add NAME --dry-run` (`pkg info` reads `package.lock`/workspace only).

## Manifest (`package.blood`)

```blood
Package {
    name: "app"
    entry: "app.main" // `blood run` starts this
    deps: [
        Dep { name: "regex", source: .Blood }
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    ]
    test_deps: [Dep { name: "verify", source: .Blood }]
    grants: [
        Grant { via: ["http", "schedule"], source: .Blood, caps: [.Clock] }
        Grant { via: ["http", "tls"], source: .Blood, caps: [.Fs] }
        Grant { via: ["http", "tls.io"], source: .Blood, caps: [.Fs, .Net] }
    ]
}
```

Only `name` is required: <=128 ASCII letters, digits, `_`, `-`, `.`; each segment starts with a letter or `_` (not `_` or a Windows device name; fetched: `[a-z][a-z0-9_]*`).

- **Programs & scripts:** each `pub fn main()` is a program (`blood run app.tools.main`); `entry` is default (other `main`s can't `provide { std.Unsafe }`). `blood run script.blood -- args` runs an isolated `std`-only script (`std` needs `std-store`, no `pkg/` deps; inside a package without `src:`, give it a `namespace`, `unloaded`, or its own `package.blood`). A member in `deps` can't `provide { std.sys.Host }` in `main` or carry `needs` in a binary-entry `main` unless at `.` or its `name` equals or is the longest dot-segment prefix of root `package.blood`'s `entry` (no `-` to `_` folding); its `entry` is only a default.
- **Sources:** `.Blood` fetches at your compiler's `vX.Y.Z` tag. `.Path { path: "../shared" }` names a workspace folder relative to this package; without `source`, find the member by name. `.Git { url, tag | branch | rev, path? }` names a repository (`path` picks a subfolder). `package.lock` pins contents.
- **Capabilities:** `caps` limits host access to `.Fs .Net .Process .Env .Stdio .Tty .Clock .Random .Db .Scheduler`, or `[]` for none (omitted: all locally, none when fetched). `std.perf.now_ns()` needs no `.Clock`, and `dbg` needs no `.Stdio`. `caps` bounds what the package may `provide`, what its `main`s may need, and what you grant to deps. Tests also get `test_caps`. For a workspace dep, your `caps` and its `Dep.caps` must both cover what it declares and passes on (`test_caps` count in `test_deps`).
- **Set `caps` on every workspace member to limit it** (omitted allows all even if `Dep.caps` is `[]`). `caps` does not block caller-passed `needs { std.sys.Env }`.
- **Fetched packages:** `blood check` refuses ungranted access. Direct deps get at most `Dep { caps }`, narrowed by their own `caps`. Transitive deps need a `Grant` with `via` (from a direct dep) and `source` (`.Blood` or `.Git { url, path? }`). `blood pkg add` prints missing flags and `Grant`s without editing: add `Grant`s, then re-run (or add `Dep` + `Grant`s, then `blood pkg lock`). Direct deps can't have a `Grant`.
- **`grants`** go in `workspace.blood`, or standalone `package.blood`. Keep one `Grant` per target (last name in `via`), merge `caps`, `allow_ffi` and `allow_callbacks`, and root `via` in `deps` outside tests; `via` only covers missing `caps` on its final parent and `allow_ffi` along that chain. Fetched `grants` are ignored and their `test_deps` aren't fetched.
- **C code** needs `ffi`, `allow_ffi` or `allow_callbacks`: see `blood guide ffi`.
- **Windows:** PE `VERSIONINFO` uses `name` and SemVer `version` (parts `<= 65535`). Optional `windows: Windows { icon, product, description, company, copyright }` needs no `ffi` or `rc.exe`: strings (non-empty, `<= 512` UTF-16 units) map to `ProductName`, `FileDescription`, `CompanyName`, `LegalCopyright`; `icon` is a package-relative `.ico` (`<= 64` images, 4 MiB, group 1).
- **Other fields:** `trust`, `version`, `src`, `batches`, `unloaded`, and `toolchain` (standalone). A name can't be in both `deps` and `test_deps`.

## Workspace and tests

```blood
Workspace { members: ["app", "pkg/*"] }
```

`members` is required (`pkg/*` is one level, `pkg/**` all). Optional: `grants`, `toolchain` (below), `default` (no effect yet). Commands cover every member unless you name what to check or test. Start: `blood new [PATH]` (`--lib`, `--workspace`), then `blood test` / `blood build app.main -o ./demo`.

Put tests in a sibling `foo_tests.blood` (`*_spec.blood`, `tests.blood` and inline `test` also work). Without `batches`, test files get their own batch (skipped by builds). With it, add `Batch { name: "tests", marks: [.Test, .Leaf], include: [...], exclude: [...] }` (first match wins; paths from workspace or package root; `*` crosses subfolders).

## `blood pkg`

```sh
blood pkg search [QUERY...] # offline catalog (omit for all)
blood pkg add csv # first-party (--dry-run previews)
blood pkg add github:owner/repo@v1.0.0 # tag or 40/64-hex SHA
blood pkg add ../local-lib # workspace member
blood pkg remove NAME [--test] [--dry-run] # prunes grants
blood pkg update [NAME] [--dry-run] [--offline]
blood pkg lock [--offline]
blood pkg fetch [--offline]
blood pkg why NAME
blood pkg info NAME # package.lock/workspace only
```

`add` also takes `--name`, `--test`, `--path`, `--hash`, `--caps`, `--allow-ffi`, `--allow-callback IDENT`, `--dry-run` and `--offline`; a Git URL takes one of `--tag`, `--branch` or `--rev`.

`.Blood` pins the release tag (`csv@ref`, `--tag`/`--branch`/`--rev` refused). Between releases, pin direct deps to a full lowercase SHA via `.Git { url: "https://github.com/anomalyco/blood.git", rev: "SHA", path: "pkg/http" }` (keeping `caps`/`grants`), then `blood pkg lock`; siblings follow.

**Publishing:** no central registry. Run `blood new mylib --lib`, push to Git and tag (`git tag v0.1.0 && git push --tags`). Others add `github:owner/mylib@v0.1.0` (`--path` for a subfolder). Put programs like examples in their own workspace member. A `main` in the library package needs its access granted wherever fetched, and one providing a host layer like `std.tasks.PoolTasks` is refused there.

## Compiler version

`toolchain: "X.Y.Z"` pins the compiler (no `v`; if too old, the error names the oldest allowed). Put it in `workspace.blood`, or standalone `package.blood`. `blood` searches upward, switches before loading, and prompts before downloading.

```sh
blood toolchain use X.Y.Z      # write the pin
blood toolchain install X.Y.Z  # download a version
blood toolchain default X.Y.Z  # point ~/.blood/bin/blood at an installed version
blood toolchain list           # * marks the version you're running
```

`BLOOD_TOOLCHAIN=X.Y.Z` overrides the pin; `BLOOD_TOOLCHAIN=local` ignores it. `BLOOD_TOOLCHAIN_AUTO=1` skips asking, even with no terminal. Otherwise it fails without a terminal, in CI, or under agents; `=0`, `BLOOD_OFFLINE=1`, `--offline` and `--frozen` always refuse. Downloads and `default` don't work on Windows yet: [install each version yourself](../releasing.md#use-a-release-in-another-repository).

Blood's own packages lock to `refs/tags/vX.Y.Z`, so run `blood pkg update` after changing `X.Y.Z`.

## Environment variables

- `BLOOD_TOOLCHAIN_REPO=owner/repo`: GitHub repo for compilers and Blood's own packages (default `anomalyco/blood`). If unset, compiler downloads try `BLOOD_RELEASE_REPO`.
- `BLOOD_PKG_OFFICIAL_REPO`: overrides the official repo URL, keeping the `.Blood` release tag. Use `https://` or a clone's full path.
- `BLOOD_PKG_CACHE`: package cache (outside checkout); default `~/.cache/blood/v1/pkgs` (`%LOCALAPPDATA%\blood\cache\v1\pkgs` on Windows).
- `BLOOD_PKG_ALLOW_LOCAL=1`: for testing, lets fetched packages depend on local `file://` repos. Your own `deps` never need it.
- `BLOOD_STD_STORE`: precompiled `std` (default: `std-store` beside `blood`). `0`, lowercase `off`/`none`, or blank disables it until unset or set to a path: with local `std/package.blood`, matching POSIX `build`/`run` stages `std/` instead; elsewhere (and for single-file `blood run`), there is no `std` fallback. Paths are ignored on version switch; off values stay set.

Keep these set for `check`/`test`/`build` too. Private GitHub repos: `gh auth login` and `gh auth setup-git`.

See also: `blood guide std`, `blood guide language`, `blood guide ui`. Browse Blood's own packages offline with `blood pkg search`, or read [`pkg/README.md`](../../pkg/README.md).

> **Crypto and TLS:** No default backend. Provide `crypto.awslc` and `tls.awslc` (`allow_ffi: true`, backed by AWS-LC + Argon2) for real apps, `tls.Disabled` for no TLS, or our in-progress pure-Blood `*.Unaudited` for tests (unaudited, along with `std.crypto`, BLAKE3, `bls`, `kzg`, `merkle`, `secp256k1`).
~~~~

## concurrency

Tasks, PoolTasks, scoped parallelism, channels, Mutex, atomics, cancellation.

~~~~text title="blood guide concurrency"
# Concurrency and Parallelism

Task code `needs { std.tasks.Tasks }`. Provide `std.tasks.PoolTasks` in `main`/tests (OS threads;
inline, `width() == 1` on `wasm32`). `main` omits `Tasks` from `needs`.

`blood test --engine vm` runs `std.tasks.Tasks.Deterministic` on fibers: `std.tasks.sleep` waits in virtual time, and `std.tasks.SimClock` moves `std.sys.Clock` with it. Natively, deterministic forks run inline: the first `race` arm can beat a shorter sleep. `SimClock` stays at zero and skips sleeps. `sleep` can block. Real services and `PoolTasks` forks can make a test native; `--engine vm` refuses it.

On WebAssembly, tasks run in turn. A `Channel.recv` that needs a later task never returns, even in `with_timeout`; `recv_timeout` gives `Timeout` at once.

## Scoped tasks
- `scope { ... }` joins on exit. `scope(max_concurrency = N)` takes int literal `N`; waiting forks
  may run queued work. Runtime limit: `std.tasks.for_n_bounded`/`for_n_unordered` (max 64 workers).
  `PoolTasks` workers get 8 MiB stacks. Both loops, joins, and scope exits may also run jobs on
  the calling thread; size host stacks to fit.
- `fork { expr }` -> linear `Task<T,E>`; `Task.is_finished(t) -> bool` (non-blocking; `false` if
  trapped, don't spin), `Task.join(move t) -> Result<T,E>`, `Task.join_ok(move t) -> T`
  (infallible), `Task.cancel(move t)` (scope joins).
- `all { a(), b() }`: failure cancels/joins siblings, propagates. `race`: first result
  cancels/joins siblings. `race_ok`: first success, else first error.
- `with_timeout(d) { ... }` cancels, joins, fails `std.tasks.Timeout` (`d <= 0` immediately); blocked work needs concurrent `Tasks`.
- `scope_token()->CancelToken` (`is_cancelled`,`cancel`); `CancelSource`
  (`new`,`token`,`share`,`cancel`,`close`). Cancelling wakes `sleep`, `CancelToken.wait`,
  `WaitFlag.wait_cancel`, `Channel.recv`/`send`, (not VM fibers) `wait_any`. `std.sys.Net`/`Unix`
  peer waits normally stop too (outside `defer`/`errdefer`), failing `std.sys.IoError`
  (`kind: .Other { code: std.os.ECANCELED }`). Not woken: `Semaphore.acquire`, `Latch.wait` (use
  `_timeout`), `Barrier.wait` (no timeout).

## Parallel CPU work
`std.tasks.Tasks.width()` gives `PoolTasks` parallelism.
- `par_map(items, f) -> Vec<U>` preserves order; `par_for(items, f)` visits all items even if cancelled.
- `par_map_dynamic(items, chunk_len, f)` work-steals; `par_for_chunks_mut(items, chunk_len, f)` gets `(chunk_index, disjoint mut slice)`, `chunk_len == 0` traps; cancelling skips no chunk.
- Workers reach only `shareable` services (including `shareable extern service` for thread-safe C) and state (`Mutex`, `Atomic`). Channels, locks and most `std.sys` I/O lend the slot while threads remain; most `std.os`, `Bytes.read_from_fd` and C calls don't.

## Atomics, Mutex, Shared
- `std.sync.Atomic<T>`: inline `Portable + Shareable` int/bool. `Atomic.new(move v)`, `a.load(o)`, `a.store(v, o)`, `Atomic.into_inner(move a)`; ints add `fetch_add(v, o)`; `a.compare_exchange(expected, desired, ok, fail) -> (T, bool)`; `std.sync.Ordering.{Relaxed,Acquire,Release,AcqRel,SeqCst}`. Borrow across scoped `fork`s; `Shared.new_atomic<u64>(0)` escapes.
- `std.sync.Mutex<T>`: inline linear zero-heap lock. `Mutex.new(move v)`, `m.with { mut v => ... }` (borrows without `mut`), `Mutex.into_inner(move m)`. Re-entry/poison trap; failure unlocks.
- `std.sync.Shared<T>`: linear atomic-RC. `new(v)`, `share()` (in `fork`), `with(f)`; `new_mutex(v)`, `Shared.with_mutex(s, f)` (forwards `fails`), `try_with_mutex`; release: `Shared.release`/`release_mutex`/`release_atomic`.

## Channels
`std.sync.Channel<T>`: linear MPMC FIFO, `T: ?Discard + std.Portable`. `Channel.new(cap)` (0 = unbounded).
- `ch.try_send(move item)` -> `.Ok(())`/`.Err(.Full { item })`/`.Err(.Closed { item })`;
  `ch.try_recv()` -> `.Ok(item)`/`.Err(.Empty)`/`.Err(.Closed)`.
- `ch.send(move item)` blocks; `ch.recv() -> T fails { ChannelClosed }` blocks until item or
  closed-empty; cancelled scopes answer closed instead of waiting.
- `Channel.close(ch)` wakes waiters, keeps handle; consume: `Channel.release(move ch)` (discardable `T`) or `close_drain(move ch) { move item => ... }`/`into_vec(move ch)` (linear `T`).
- Sinks: `ch.sink()`, `Sink.share(s)`, `s.try_send`/`s.send`, `Sink.close(s)` (all producers),
  `Sink.release(move s)` (last closes/wakes).
- Close inputs before joining; bounded outputs before joining blocked senders.
- `std.sync.WaitFlag` signals without an fd: `new()`, `notify_all()`, `wait_timeout(timeout_ns) -> bool`, `WaitFlag.close(move f)`.

See also: `blood guide language`, `blood guide std`, `blood map --sig std.tasks.par_map`
~~~~

## resilience

pkg/schedule retries and budgets, pkg/ratelimit, pkg/pool, Semaphore, SingleFlight, timeouts.

~~~~text title="blood guide resilience"
# Resilience: Retries, Limits, Pools and Timeouts

Blood builds fault handling from small, explicit primitives: `pkg/schedule` for backoff and retry
budgets, `pkg/ratelimit` for token buckets, `pkg/pool` for bounded resource reuse, and `std.sync` /
`std.tasks` for concurrency caps, coalescing, and deadlines. There is no standalone circuit-breaker
or request-hedging package yet; compose `RetryBudget`, `Limiter`, `Semaphore`, and `with_timeout`.

## Schedules and retries (`pkg/schedule`, namespace `schedule`)

- Constructors (`-> Schedule`): `never()`, `once()`, `forever()`, `recurs(n)`, `spaced(delay_ns)`,
  `fixed(interval_ns)`, `windowed(interval_ns)`, `linear(base_ns)`, `exponential(base_ns)`,
  `exponential_ratio(base_ns, num, den)` (`fails { Error }`), `fibonacci(one_ns)`.
- Combinators (`fails { Error }`): `.jittered(kind)`, `.capped(max_ns)`, `.min_delay(min_ns)`,
  `.max_elapsed(limit_ns)`, `.reset_after(idle_ns)`, `.with_recurs(n)`, `.intersect(b)`,
  `.union(b)`, `.and_then(b)`.
- `Jitter`: `.Full`, `.Equal`, `.Decorrelated`, `.Range { min_bps, max_bps }`. Place
  `.capped(max_ns)` directly around `.jittered(.Decorrelated)` (before `.max_elapsed` or another
  `.jittered`) so decorrelated draws stay bounded.
- Runners (need `std.sys.Clock`): `retry(sched, seed, op)`, `retry_if`, `retry_with`,
  `retry_with_hint`, `retry_with_budget`, `repeat`, `repeat_while`.
- `RetryBudget`: `RetryBudget.new(capacity, reward)`, `with_initial(capacity, initial, reward)`,
  and `close(move b)` cap aggregate retry amplification across callers.
- Pure stepping and cron: `Driver.step(mut d, now_ns, entropy, delay_hint_ns) -> Step`
  (`.Continue { delay_ns, next_at_ns, step }` or `.Done`) and
  `CronSchedule.parse(expr) -> CronSchedule fails { CronError }`.

## Rate limiting (`pkg/ratelimit`, namespace `ratelimit`)

All limiters take an explicit `now_ns: u64` for deterministic tests and caller-owned clocks:

- `Limiter.new(config: Config)`: `allow(mut lim, now_ns)`, `allow_n`, `check`, `check_n`
  (`-> Decision`), `reserve(mut lim, now_ns, max_wait_ns)` / `reserve_n` (`-> ReserveDecision`),
  `cancel(mut lim, now_ns, reservation)`, `available_tokens`, `reset`, `set_config`/`set_rate`/`set_burst`.
- `AtomicLimiter.new(config)` / `with_origin(config, origin_ns)` for shared lock-free limiting.
- `KeyedLimiter.new<K>(config: KeyedConfig)` and `ShardedKeyedLimiter.new<K>(config)` for per-key
  limits (both `fails { ratelimit.Error }`).

## Resource pools (`pkg/pool`, namespace `pool`)

- `Pool.new<T: ?Discard>(config: Config) -> Pool<T> fails { Error }` and
  `KeyedPool.new<K, T>(config, max_per_key)`.
- `Pool.acquire(mut p, now_ns) -> AcquireOutcome<T> fails { Error }` hands out a linear
  `LeaseTicket` (or `KeyedTicket`). Return it via `Pool.release`, `Pool.release_if_healthy`, or
  `Pool.discard(mut p, move ticket)`.
- Lifecycle: `evict_expired(mut p, now_ns)`, `drain_retired(mut p)`, `close(mut p)`,
  `into_idle(move p)`, `stats(p) -> Stats`.

## Concurrency caps, coalescing and timeouts (`std`)

- `std.sync.Semaphore`: `Semaphore.new(permits)`, `with_permit(s, n, body)` (forwards `fails E` and
  releases on exit), `acquire_timeout(s, n, timeout: std.time.Duration) -> bool`. Note that task
  cancellation does not wake `Semaphore.acquire`; use `acquire_timeout` when bounding waits.
- `std.sync.SingleFlight<K, V, E>` coalesces concurrent calls for the same key into one run:
  `new()`, `share(sf)`, `release(move sf)`, `in_flight(sf)`, `forget(sf, key)`, `run_shared`, and
  `run_cloned` (both `fails { std.tasks.Cancelled }`).
- Deadlines and fan-out caps: `with_timeout(d) { ... }` (fails `std.tasks.Timeout`; `d <= 0` fails
  immediately; needs a concurrent `Tasks` layer to preempt blocked work),
  `scope(max_concurrency = N)`, `std.tasks.for_n_bounded`/`for_n_unordered`, and
  `CancelToken.wait_timeout(tok, timeout_ns)`.

```blood
test "singleflight coalesces" {
    let sf = std.sync.SingleFlight.new<str, u64, u64>()
    defer std.sync.SingleFlight.release(move sf)
    let res = sf.run_cloned("k") { .Ok(7u64) }?
    assert res is .Ok(7u64)
}
```

## Protocol helpers

- HTTP (`pkg/http`): `http.Client.Retry(move config: RetryConfig)` and
  `http.execute_with_retry(req, move config)`.
- SQL (`pkg/sql`): `is_retryable`, `tx_retry`, `tx_retry_with`, `tx_retry_write`.
- gRPC (`pkg/grpc`): `Deadline`, `CallOptions.with_timeout_ms`, `with_deadline_unix_ns`.
- Cache (`pkg/cache`): `Loading<K, V, E>` with `Loading.Config.retry_ns` and `run_refresher`.

See also: `blood guide concurrency`, `blood guide http`, `blood guide testing`.
~~~~

## http

pkg/http Client, layers, App, Router, @derive(http.Api), SSE, WebSocket, H2/H3, TestServer.

~~~~text title="blood guide http"
# HTTP Client, Server and APIs

`pkg/http` (package/namespace `http`) provides HTTP/1.1, HTTP/2, SSE, and WebSocket support.
Separate sibling packages need their own `Dep` entry: `pkg/http/h3` (`http.h3`, HTTP/3 over
`pkg/quic`) and `pkg/http/tls` (`http.tls`, pure-Blood `http.tls.Live` bridge onto `pkg/tls/io` and
`pkg/tls`, zero FFI).

## Client (`http.Client`)

`http.Client` is a `shareable` service. Callers declare `needs { http.Client }` and handle
`fails { http.ClientError }`:

- Calls: `Client.get(url, options = RequestOptions {})`, `Client.post(url, move body, options)`,
  `put`, `patch`, `delete`, `head`, `Client.execute(req: ClientRequest) -> ClientResponse`,
  `Client.open(req) -> OpenedResponse` (streaming with `read_body`/`close_body`), and
  `Client.execute_all(reqs, max_in_flight) -> Vec<Result<ClientResponse, ClientError>>` (returns
  per-request results instead of failing).
- `ClientRequest`: `.new(method, url)` or `.get/post/put/patch/delete/head(url)`; builders
  `.with_header`, `.with_added_header`, `.with_bearer`, `.with_options`
  (`fails { InvalidHeader }`), `.with_json_body`, `.with_text_body`, `.with_bytes_body`,
  `.with_timeout`, `.with_max_response_bytes`.
- `ClientResponse`: `.status` (`u16`), `.is_ok()`, `.filter_status_ok(move r)`
  (`fails { ClientError }`), `.bytes() -> [u8]`, `.text() -> str` and `.json<T: std.Json>() -> T`
  (both `fails { ClientError }`),
  `.header(name) -> Option<str>`.
- `ClientHeaders`: `.new`, `.len`, `.contains`, `.get`, `.get_bytes`, `.get_all`, `.entries`,
  `.append`, `.set`, `.remove`. URLs use `http.Url`, `http.Scheme`, and `http.BadUrl`.
- `ClientError`: `.Request { method, url, kind }` or `.Response { method, url, status, headers, body, kind }`,
  with `.status()` and `.describe()`.

## Client layers and transport

- Base layers: `http.Client.Live` (needs `std.sys.{Net, Clock, Poll, Random, TlsRoots}`,
  `http.HostLookup`, `std.tasks.Tasks`, `tls.Tls`), `ClientFetch(config: ClientFetchConfig)`
  (same without `Tasks`; also provides `ClientFetchCtrl`), `Client.Reactor(config)` (same needs as
  `Live`; also provides `ClientReactorCtrl`), and
  `http.Client.Stub(move config: ClientStubConfig)` (also provides `ClientStubCtrl`).
- Wrapping layers (`needs { Client }`, stacked left-to-right in `provide`):
  `http.Client.BaseUrl(move base)`, `DefaultHeader(move name, move value)`, `Bearer(move token)`,
  `Decompress(max_bytes)` / `DecompressWith(config)`, `Redirects(config)`, plus `Cookies(jar)`
  and `Retry(move config)` (both also need `std.sys.Clock`).
- DNS (`http.HostLookup`): `http.DnsLookup`, `http.LiteralLookup`, `HostLookup.Cached(ttl_ns)`.
- TLS: provide a `tls.Tls` layer: `tls.awslc.Sys, tls.awslc.Live` (from package `tls.awslc`,
  `allow_ffi: true`), `tls.Unaudited`, or `tls.Disabled`.

## Server, routing and `@derive(http.Api)`

- `http.App` service: `fn routes(mut b: RouterBuilder) fails { RouteConflict }` and
  `fn handle(mut req: Request) -> Response`. `compile_app()` builds an immutable `Router`;
  `dispatch(router, mut req)` runs one request.
- Entrypoints (need `App, std.sys.Net, std.sys.Poll, std.sys.Clock`;
  `fails { std.sys.IoError, RouteConflict }`): `serve(port)`, `serve_with(port, options, on_tick)`,
  `serve_on(listener, options, on_tick)`, and `serve_on_signals(...)` (also needs
  `std.sys.Signals`). Lower-level `serve_exchange` and
  `BoundServer.bind(move config) -> (BoundServer, ServerHandle)` run over `Exchange`, `Ticker`,
  `SseHub`, `WorkerLane`, and `PipeLane` (`.run`, `.run_on_signals`, `.run_unix`, `.run_tls`;
  `ServerHandle` exposes `addr`, `port`, `reload`, `shutdown`, `wait`).
- `Request`: `.method`, `.path`, `.query`, `.header`, `.bearer`, `.param`, `.route_id`,
  `.route_pattern`, `.body_bytes`, `.json<T>` (`fails { Answered }`).
- `Response`: `.ok(move text)`, `.text(status, move text)`, `.json<T>(status, value)`,
  `.bytes(status, move bytes)`, `.status(status)`, `.empty(status)`, `.no_content()`,
  `.wrong_method(allow)`, `.html(...)`, `.status_problem(...)`, and `.with_header`,
  `.with_added_header`, `.with_content_type`, `.with_headers(move r, move buf)`.
- `@derive(http.Api)`: annotate with `@http.get/post/put/patch/delete/head/options/mount` and
  operation-level binding attributes on the `fn` (`@http.query_params`, `query_struct`, `headers`, `cookies`, `body`, `form`,
  `raw_body`, `request`) to generate `{T}.Http.Client`, `.Routes`, `.Route`, `.Url`,
  `.contract() -> ApiContract`, and `layer {T}.Http.App: http.App`.
- Helpers: `CorsConfig`, `ProblemDetails`/`ProblemPolicy`, `serve_file`, `http.Form`, `http.Cookie`.

## Streaming, WebSocket, H2/H3 and testing

- Streaming & SSE: `HttpStream.{open, open_tls, open_fd, next_chunk, next_sse, close}`,
  `SseParser`/`SseEvent`, `SseHub.Memory`, `Reactor.push_sse`.
- WebSocket: `WsClient.connect`, `WsConn.connect`, `WsMessage`/`WsEvent`/`WsError`, `WsFrame`.
- HTTP/2 & HTTP/3: `H2Conn.open`, `H2Socket.{connect, accept}`; `http.h3.Client.{connect, request}`
  and `http.h3.Server.{bind, send_response}`.
- Testing without sockets: `http.Client.Stub` for callers, `http.call` for `App`, and
  `TestServer.{new, call, get, post_json}` with `TestReq`/`TestRes` for `Exchange`.

See also: `blood guide effects`, `blood guide resilience`, `blood guide telemetry`.
~~~~

## telemetry

std.Log, spans, pkg/log layers, pkg/metrics, pkg/otel, otel.http, otel.grpc.

~~~~text title="blood guide telemetry"
# Telemetry: Logging, Metrics and Tracing

`std.Log` is Blood's single write-only structured logging and span seam (`shareable`, `default std.Log.Null`).
Libraries ask for `needs { std.Log }`; roots wire sinks and exporters from `pkg/log`, `pkg/metrics`,
and `pkg/otel`.

## Structured logging and spans (`std.Log`)

- Levels (`std.log.Level`): `Trace`, `Debug`, `Info`, `Warn`, `Error` (`.as_str()`, `.severity()`).
- Fields (`std.log.Field`, borrowed, no allocation): `Str(k, v)`, `Int(k, i64)`, `Uint(k, u64)`,
  `Float(k, f64)`, `Bool(k, bool)`.
- Events: `std.Log.trace/debug/info/warn/error(msg, fields = [])` and
  `std.Log.log(level, target, msg, fields = [], ctx = .None)`.
- Spans: `std.Log.with_span` opens an `Info` span for a block and marks `SpanStatus.Error` if the
  body fails. `std.Log.span(name)` returns a linear, thread-bound `std.log.Span` (`.context()`,
  `.is_active()`, `.set_status(mut s, status)`, `.mark_error(mut s)`). Consume it with
  `Span.end(move s)` or `Span.end_with(move s, status, fields)` under the same `std.Log` provider
  chain that opened it.
- Forked tasks do not inherit the active span: capture `Span.context(s)` and pass it explicitly as
  the parent when opening a child span (see `blood map --sig 'std.Log.*'`).
- Wrap secrets in `std.Redacted<T>` so `Show`, `dbg`, and `std.Json` emit `"<REDACTED>"`.

```blood
fn record_job(id: u64) -> u64 needs { std.Log } {
    std.Log.with_span("job.run") {
        std.Log.info("started", [.Uint("id", id)])
        id + 1
    }
}
```

## Log layers (`pkg/log`, namespace `log`)

Every layer wraps `needs { std.Log }`, so stack them left-to-right above a base such as
`std.Log.Null` in one `provide`:

- `log.Stderr(config: Stderr.Config)` (also provides `Stderr.Control`; needs `Stdio, Clock`).
- `log.File(move config: File.Config)` (also provides `File.Control`; needs `Fs, Clock`;
  `fails { std.sys.IoError }`).
- `log.Ring(buf: Ring.Buffer)` (in-memory ring buffer; needs `Clock`).
- `log.Filter(min: std.log.Level)` and `log.Filter.By(move spec: Filter.Spec)`.
- `log.With(move fields)` attaches shared owned fields to downstream events and spans.

## Metrics (`pkg/metrics`, namespace `metrics`)

Pure, service-free instruments (`caps: []`):

- `Counter` (`.new()`, `.inc`, `.add(u64)`, `.get() -> u64`), `FloatCounter`, `Gauge`
  (`.set/inc/dec/add/sub/get`), `FloatGauge`, `Histogram` (`.new(buckets)`,
  `.with_default_buckets()`, `.observe(value)`), plus labeled `CounterVec`, `FloatCounterVec`,
  `GaugeVec`, `FloatGaugeVec`, and `HistogramVec`.
- `Registry.new()` / `Registry.with_config(move config)` registers instruments
  (`.counter`, `.float_counter`, `.gauge`, `.float_gauge`, `.histogram`, and `*_vec`, all
  `fails { metrics.Error }`).
- Export with `.export_prometheus() -> str`, `.export_openmetrics() -> str`, or
  `.gather() -> Vec<MetricFamily>`.

## OpenTelemetry (`pkg/otel`, `otel.http`, `otel.grpc`)

- `pkg/otel` (`otel`): `Tracer.new(move config)` (needs `std.sys.Random`, fails `std.os.Errno`)
  and `Tracer.seeded(move config, seed)`; `start_span`, `start_root`, `start_now` (needs `Clock`);
  `Span.set_str/set_int/set_float/set_bool/set_attribute/set_status/add_event/record_error/add_link`
  and `finish`/`finish_now`.
- Sampling and batching: `Sampler.{always_on, always_off, trace_id_ratio, parent_based}`,
  `BatchProcessor`, `SharedBatchProcessor`, `MemoryExporter`, plus OTLP protobuf/JSON encoders
  (`encode_export_trace_request`, `encode_spans_proto`, `encode_export_trace_json`, `encode_export_metrics_request`,
  `encode_export_logs_request`).
- `pkg/otel/http` (`otel.http`): `Config.from_env(signal = .Traces)`, `Exporter.new(move config)`,
  `export_traces/spans/metrics/logs` and `flush_batch/flush_all/flush_shared_batch/flush_shared_all`
  (need `http.Client, std.sys.Clock`). Bridge `std.Log` with `Queue.new(capacity = 4096)`,
  `LogSink.Config.from_env()`, `layer otel.http.LogSink` (skips exporting unsampled spans while
  still exporting correlated logs), and `drain_once` / `run_worker` / `with_worker`. Put
  `std.Log.Null` and `http.Client` in an outer `provide` and `LogSink` in a nested inner `provide`
  (or inside `with_worker`) so a logging client does not wire back to `LogSink` and recurse.
- Header propagation (`otel.http`): `inject_trace_context`, `extract_trace_context`,
  `inject_baggage`, `extract_baggage` on `http.ClientHeaders`.
- `pkg/otel/grpc` (`otel.grpc`): `Config.from_env()`, `Exporter.new(move config)`,
  `export_traces/spans/metrics/logs` (need `Net, Poll, Clock, tls.Tls`).
- Host snapshots: `std.sys.HostTelemetry` (`default HostTelemetry.Live`, needs `std.os.Libc`) exposes `sample()` for
  host CPU, cgroup, and PSI readings.

See also: `blood guide effects`, `blood guide http`, `blood guide concurrency`.
~~~~

## testing

test blocks, assert, dbg(), TempDir, MemFs, blood test flags, --seeds, pkg/verify.

~~~~text title="blood guide testing"
# Testing and Verification

## Tests and assertions

```blood
test "greets" { assert greet("blood") == "hello, blood" }
test "rt" (seed: u64) { provide { std.sys.MemFs } { assert round_trip()? == "hi" } }
```

- Tests in `*_tests.blood` allow `provide` and `?`.
- Attributes: `@tag("slow")`, `@skip("why")`, `@timeout(ms: 500)`,
  `@target(os: "macos")` (or `linux`, `windows`, `wasm`).
- `(seed: u64)` runs seeds 0-7. `(seed: u64, mut t: std.Tape)` draws from `t` (`t.pick(100)`):
  VM default (`--replay` token, shrinks failed `assert`); also `--engine native`/`--release`.
- `assert` uses the built-in check in tests or with `std.test.Asserts` (`needs`/lexical `provide`);
  else traps. `==` can show both values; `Asserts.check` calls its layer.
- Helpers: `std.test.assert_eq(label, got, want)`, `fail_msg(label)`.
- `dbg(expr)` returns `expr`, prints stderr (silent: Wasm, release, `--emit ir` even with `--dev`,
  `blood build` without `--dev`). Deps use `std.Log`.

## Test layers

- `std.r#test.TempDir` (linear): `new()`, `with_prefix(p)`, `new_in(base, p)`,
  `t.path()`, `t.join(rel)`, `close(move t)`, `keep(move t) -> str`.
- `provide { std.sys.MemFs }`: in-memory `std.sys.Fs`; owned `std.r#test.MemFs.new()` has `write`,
  `read_text`, `list`, `remove_tree`.
- Crash sweeps: `provide { std.sim.SimDisk, std.sys.SimFs, Target }` (`std.sim.CutSweepTarget`
  layer: `setup`, `run`, `verify`, `needs { std.sys.Fs }`), call `std.sim.sim_fs_cut_sweep()?`.
  Replays power loss after `run` and before/after each mutating `Fs` edge (cuts fail with
  `IoError`). `CutSweep`: `baseline()`, `passed()`, `edges()`, `checks()`, `first_bad()`
  (`(0, true)` = post-`run`). See `blood show --docs std.sim.sim_fs_cut_sweep`.
- Fresh per `provide`: `std.sys.Clock.Test`, `Env.Test`, `Stdio.Capture`, via
  `Clock.TestControl`, `Env.TestControl`, `Stdio.CaptureControl`. Stateless: `Clock.Fixed`,
  `Stdio.{Null,BrokenPipe,Full}`, `Random.Fixed`, `Fs.Empty`.

## `blood test` flags

| Flag | Effect |
|---|---|
| `TARGET...` | Non-test: sibling `*_tests.blood` + 1-hop callers (`--all-reaching` widens). |
| `-k TEXT`, `--list` | Name filter; list only. |
| `--tag A,B`, `--skip-tag A` | Tagged A or B (repeat for both); exclude A. |
| `--seeds START:COUNT`, `--seed S` | Sweep (`COUNT`=`0:COUNT`); no `--fuzz`/`--replay`. |
| `--fuzz N\|Ns` | VM candidate (N) or timed (Ns) search. |
| `--replay TOKEN` | Runner `bt1_` token alone (no targets/`-k`/tags). |
| `--engine vm\|native` | Fibers, extra-param tapes, taped `--replay`, `--fuzz`, `--trace` need `vm`. |
| `--dev`, `--release` | -O0 (default)/-O3; `--guard` (no `--fuzz`) or `--asan`/`--tsan`/`--ubsan` (`--ubsan`: C/Obj-C only; Blood checks arithmetic/bounds). |
| `--trace TEST\|TOKEN` | One VM case (seeded TEST: `--seed S`): verdict, frames, last 256 events. |
| `--show-output`, `--slowest N`, `--last`, `--failed`, `--update` | Output; N slowest; report; rerun fails; may edit sources. |

No match exits `2`.

## `pkg/verify`

Add via `blood pkg add verify --test` (`test_deps`).

```blood
test "zigzag" {
    verify.property(seed: 494, trials: 200) { mut t =>
        let bits = t.draw<u64>()
        zigzag_decode(zigzag_encode(bits)) == bits
    }
}
```

- `verify.property(seed:, trials:) { mut t => ... }`/`verify.check` run tape properties
  (shrinking, `replay:`, `regress:`); `verify.compare` shrinks differential failures.
  `t.draw<T>()`, `pick(n)`, `uint_span(lo, hi)`, `vec(max, elem)`.
- `verify.ReachTracker.new()` catches vacuous passes: declare `rt.expect(.Sometimes, name)`
  (`.Always`, `.Reachable`), record `always`, `always_or_unreachable`, `sometimes`, `reachable`,
  `unreachable`, then `rt.assert_all()`.
- `Model<S, A>`: `init`, `actions`, `step` (`Option<S>`), `check`. Bind:
  `let sp = verify.spec<M, S, A>(model)`; drivers `explore`, `liveness`,
  `conform` (`Sut<S, A>`), `linearizable`, plus `try_*`.
  `verify.simulate`/`simulate_with` need no model.
- Model drivers assert `.Proved` (`linearizable` with `replay` also takes `.Sampled`); `property`,
  `compare`, `sp.campaign` take either. `try_*`, `simulate`, `verify.campaign` assert nothing:
  call `proof.assert_ok()`/`explored.verdict.assert_proved()`. Mutation:
  `verify.breaks(mutant, proof, .{}).assert_caught()`, `verify.assert_all_break(checks)`.
- `Proof<A>`: `.Proved`, `.Bounded`, `.Sampled`, `.Violated`, `.Unknown` (inconclusive).
- `--replay` needs a valid `bt1_` token (<=1,048,576 draws) naming an exact seeded root (no
  normalization); draws must fit and be read in full. Pass `pkg/verify` tokens to
  `replay:`/`regress:`, `verify.replay_simulate`, or `Spec.replay_trace`.

See also: `blood guide std`, `blood map --sig 'verify.*'`.
~~~~

## ui

pkg/ui native GUI, pkg/tui terminal UI, pkg/terminal (App, Style, tokens).

~~~~text title="blood guide ui"
# Native UI and Terminal UI

`pkg/ui` builds desktop/iOS/Wasm windows; `pkg/tui` is a cell terminal UI over slab-free `pkg/terminal`; both share `pkg/ui/tokens`.

| Target | Entry |
|---|---|
| Desktop | `ui.app.run` (1 window), `ui.app.Runner` (multi-window); low-level `ui.Scene`, `ui.Window` |
| iOS / Web | `ui.App<Msg>` via `ui.ios.Surface<Msg>` / `ui.web.Surface<Msg>` |
| UI kit | `ui.kit` (`switch`, `segments`, `field`, `rolling_number`); `ui.desktop.Host` (`.Live`/`.Memory`) |
| Terminal | `pkg/tui` + `tui.Runtime` over `pkg/terminal` |

## The app

`ui.app.run` (`pkg/ui/app`): `draw: (S, mut ui.View<Msg>) -> ()`, `on: (mut S, move Msg, mut ui.Cmds<Msg>) -> ()` (inline closure or bare `fn`; use an inline closure when calling a `needs` function, as callback types cannot write `needs`). iOS/Web/manual loops use `ui.App<Msg>` + `ui.dispatch(mut w, mut app, msg)`; outside `on`, call `w.invalidate()`.

Groups (`defer`-scoped blocks): `v.col`/`row`/`stack`/`scroll(key, ui.Box{..}) { mut v => ... }`, indexed `row_ix`/`col_ix`, auto-keyed `vstack`/`hstack`/`zstack` (`_box`), borrowed-context `*_ctx`, `grid`, `list`, memoized `col_rev`/`row_rev` (skips capture around `v.canvas` or live text fields); keep manual `open_*`/`end(move g)` in primitives with immediate `defer` and direct `body(mut v)`.

Leaves: `v.text`, `button`, `label`, `toggle`, `field`/`text_field`, `editor`, `image`, `canvas`, `rect` (unstyled leaves have `*_styled` except `field`/`text_field`/`editor`); `v.on_click(move msg)`, `v.key(key, mods, msg)`, `ui.key("a").child("b")`.

`ui.Box` is layout-only (`w`, `h = .Hug`, `gap`, `align`, `justify`, `pad = ui.Insets.unset()`, `style`; `with_pad{,_all,_xy}`; set `Box.pad` overrides `Style.pad`); `h: .Fill` fills vertically. `ui.Style` (`@derive(Eq, Hash, Copy)`) owns `pad`, `bg`, `hover_bg`, `pressed_bg`, `border`, `color`, `font`, `radius`, `corners`, `opacity`, `clip_children`, `transition`, overlays.

`ui.Box` defaults to `w: .Fill, h: .Hug` (contrast `tui.Box` below). `pressed_bg` wins when pressed or keyboard-focus-visible (else `hover_bg`); explicit `bg: .Some(c)` disables auto-tinting; no `hover_color`/`hover_border`. Derive via `with_*` or `ui.Style { ..., ..base }`; inline `style: v.style(...)` for one use, hoist `let st = v.style(...)` outside loops when reused, and never cache a `StyleId` across frames (no post-hoc setters; use `Scene.intern_style` outside `draw`). `ui.Color` stores linear RGBA: blend in encoded sRGB with `Color.over_srgb`/`mix_srgb` (plus `with_alpha`/`scale_alpha`) (not linear). `ui.tokens.TextOverflow.FadeEnd { width }` sets `RichLine.fade_width` in raw `Pt64` (`1/64` pt) only on overflow.

Minimal app (below `namespace app`):

```blood
@derive(Copy, Eq) pub enum Msg { Flip }
@derive(Copy) pub struct Prefs { checked: bool = false }
fn draw(s: Prefs, mut v: ui.View<Msg>) {
    v.col("s", ui.Box { gap: 8.0 }) { mut v => ui.kit.switch(mut v, "s", "On", s.checked, Msg.Flip, .Dark) }
}
fn on(mut s: Prefs, move msg: Msg, mut _cmds: ui.Cmds<Msg>) { match move msg { Msg.Flip => s.checked = !s.checked } }
pub fn main() -> u8 { provide { ui.WindowHost } { ui.app.run("Prefs", 320.0, 200.0, Prefs {}, draw, on) } }
```

`ui.Cmds`: `push`, `send`, `after`, `focus`, `animate`, `quit`, `fullscreen`. Motion: `Style.animate`, `transition`, `fade_enter`/`exit`, `snap_children`, `v.spring_size()`, `v.spring(name, target, token)` (animated value), `slide_text`, `shared(tag)`; `w.prefer(.Full|.Reduced|.Instant)`.

## Text fields

- Simple: `v.field(key, label, value, spec, send)` (`ui.FieldSpec`; keyed by `ui.Id`). Full: `ui.TextField`, `v.text_field(key, label, f, spec, send)`, `f.apply_change(change)`.
- Multiline: `v.editor(key, label, s, owner, spec, send)` (`SharedDocument`, `EditorSpec`), `s.apply_change`; routes keys/clip/IME & `edit_field`, 2D chrome/Up-Down/hit (no wheel); `Scene.{edit,mark,reconcile}_document`.

## Window loop and tests

`ui.app.run(title, w, h, move state, draw, on) -> u8` (`0` clean, `2` open failed; dark standard window). Multi-window: `ui.app.Runner.open<WinId, Msg>()`, `defer r.close()`, `r.next(mut state, shell, draw, update) -> bool`. Manifest: `Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }`, `Dep { name: "ui.app", source: .Blood, allow_ffi: true }` (`.Dark` skips `ui.tokens`). Low-level: `ui.Scene.open`, `ui.Window.open`, `sh.run_app`, `poll_inputs`/`step_host`.

Tests: `ui.FakeShell {}`, `ui.Window.headless(.Dark)`, `ui.OutlineText {}`; warm twice + `invalidate()` before `std.perf.heap_allocs() == before`.

Never write `Window.core.fb`/`sh.a11y_*`; measure via `v.measure_text`/`measure_bytes`; `Style.overlay: true` defaults `blocks_input: true`.

## Terminal UIs

`pkg/tui` gives retained-frame terminal UIs (whole-cell integer layout, focus, widgets, `View<Msg>`, `TestApp`), zero C, no `pkg/ui` desktop/GPU dependency.

- Builders: `defer`-scoped trailing blocks `v.col`/`v.row`/`v.box`/`v.scroll`/`v.overlay`/`v.rich` with `{ v => ... }`, plus `v.keyed`/`v.indexed`. `tui.Box` defaults to `width: .Hug, height: .Hug, align: .Stretch` with defaulted flat `Copy` options (omit empty `tui.Box {}`). Layout containers need no key. Without one, `focusable: true` or `hover_background` gives a container an `Id` from its position: use `*_keyed` if containers like it can come and go before it (`to_scroll`/`to_overlay` drop `hover_background`). `v.scope_hovered()` returns `false` directly under `keyed`/`indexed` (use `v.is_hovered(v.child_id(k))` or `is_hovered_exact`). Stateful leaves (`v.scroll`, `v.overlay`, `v.button`, `v.canvas`) require `key: str`.
- Leaves: `text`, `text_untrusted`, `span`, `button`, `canvas`, `input_box`, `tui.text_input`; always `v.text_untrusted` for external strings. `v.span` inside `v.rich` inherits foreground/background and ORs attributes; containers skip filling unset matching `bg`, so keep explicit `background:` only when a child can overlap an earlier sibling or overflowing `Row`. `v.on_click`, `v.on_hover`, and `v.on_backdrop_click` (overlay-only) attach inside/after a block.
- Runtime: `tui.Runtime.new<Msg>(cols, rows, theme, caps, cfg)`; loop `tui.run(mut rt, mut state, config, wch, rx_ch, draw, on, on_event)`. Custom: `rt.poll_host`, `rt.step_bytes`, `rt.route_event`, `rt.keys.wait_deadline`; keep `draw` repeatable. Render `rt.render(now_ns, draw)` + `rt.flush(mut h)`.
- Lists/text: `tui.VList.new(cap)` (`push`, `prepend`, `set_height`), `visible_range(viewport_h, overscan)` -> `first..end`, `offset_y`, mount in `v.scroll` with `vr.offset_y - vr.first_y`. `terminal.has_term_hazard(s)`, `terminal.sanitize(s)`; `s.str_width()`, `ui.tokens.fit(s, w, .Middle)`, `ui.tokens.wrap_break(...) -> { end, next, cols }`.
- `pkg/terminal`: `terminal.Screen.new(look, cols, rows)`; `u.keys_from_start()` before each read; drain `u.read_event(input)` until `terminal.Event.None`; `u.wait_deadline(app_deadline)`. `u.present(rev)` fills `u.out` and returns its byte count (`0` if nothing changed); pass that to `h.show(mut u, bytes)` every turn.

See also: `pkg/ui/README.md`, `pkg/tui/README.md`, `pkg/tui/INTERFACE.md`, `blood guide std`, `blood guide style`
~~~~

## perf

blood profile, blood bench, @budget, @overflow, SIMD, hidden clones, files and sockets.

~~~~text title="blood guide perf"
# Performance and Profiling

Measure first: same machine, one change, old and new runs interleaved.

## Which tool

| Question | Command |
|---|---|
| Which `blood` stage is slow or heavy? | add `--self-profile` (or `--self-profile-json`, `--self-profile-trace FILE`) |
| Where does my program spend its time? | `blood profile ENTRY --lines`; `--callers SUBSTR` shows who calls a function |
| What does a function compile to? | `blood profile ENTRY --fn SUBSTR --asm` |
| What allocates, and what's still live at exit? | `blood profile ENTRY --alloc`, `--heap-live` |
| Which traps and spills are left? | `blood profile ENTRY --static`; `--prove` counts checks before LLVM |
| What runs most in a PGO profile? | `blood profile --profdata PATH` (counts, not time) |
| Did it get slower? | `--save TAG`, then `--compare TAG`: exits 2 if instructions, allocations or copies rise |
| Which of two programs is faster? | `--against CMD` runs them in pairs (`--runs` even, 6 or more) |

`blood profile` checks stdout across runs, rivals and baselines; add `--no-checksum` if it varies.

In code: `std.perf.now_ns()`, and per-thread `heap_allocs()`, `heap_bytes()` and `buffer_copies()`. Keep a number or `bool` alive with `x.black_box()`.

## Benchmarks

`blood bench [-k SUBSTR] [--samples N] [--hw] [--save TAG] [--compare REF]` runs every public `bench_*` function (`mut b: std.perf.Bencher` -> `u64`, no `needs`, `fails`, `requires` or type params). Any matched benchmark declaring `needs` exits 1 (`unsupported_service_needs` in `--json`) before running any benchmark:

```blood
pub fn bench_sum(mut b: std.perf.Bencher) -> u64 {
    let acc: u64 = 0u64
    while b.step() {
        acc = acc.wrapping_add(1u64)
    }
    acc
}
```

- Release builds keep overflow checks. Compare with a rival that does too (`rustc -O -C overflow-checks=yes`) for the same CPU.
- Try `blood build` with `--lto thin` (Linux targets need `ld.lld`), `--opt 3`, or `--pgo generate`, merge `.profraw` with a matching host `llvm-profdata` (not shipped; `xcrun llvm-profdata` for Apple Clang; `BLOOD_LLVM_BIN` for `profile --profdata`), then `--pgo use=merged.profdata`. Re-profile after changes.
- `BLOOD_THREADS` (`1..=4096`; `0`, invalid or `>4096` fall back to CPUs) sets `PoolTasks` width up to `Tasks.carrier_limit()`, `BLOOD_JOBS` compiler workers. `BLOOD_OBJ_CACHE=0` turns off the object cache.
- When you build for your own system, `BLOOD_CPU` picks the CPU: `native` for this machine, `generic` for any, or a name Clang knows, such as `apple-m4`. The default is `x86-64-v3` (needs AVX2) on x86-64 and `apple-m1` on Apple silicon Macs.
- To check hot-path allocations, warm up, then verify `heap_allocs()` and `buffer_copies()` stay flat (per worker in parallel code).

## Budgets and overflow

- `@budget(max_steps: .., max_heap_allocs: .., max_buffer_copies: ..)`: error in `const`, runtime trap (`step_budget_exceeded`, `heap_budget_exceeded`, `buffer_copy_budget_exceeded`) in `fn`. The trap lands on the allocation or copy that broke it. Budgets stop inlining; put them on a private test wrapper.
- `@overflow(wrap)` per function: `+`, `-`, `*`, unary `-` wrap, shifts mask counts; `MIN / -1` and `MIN % -1` still trap. `@overflow(trap)` is the default.

## Hints, SIMD, layout

- `@inline` is a hint, `@inline(always)` forces, `@inline(never)` keeps a hot helper out of line. Split a tiny `@inline` fast path from a `@cold` slow path; never put both on one function.
- SIMD: `std.simd.*.load_slice`/`store_slice`. On x86-64-v3 prefer two `u8x32` with `boolx32.bitmask()` over `u8x64`, and don't use `pdep`/`pext` without a check (slow on AMD Zen 1 and 2).
- Parallelism: `std.tasks.par_for_chunks_mut`, `par_map_dynamic`; pad atomics written by different threads with `@align(128)` or `std.sync.CachePadded<T>`.
- `@derive(Eq, Ord)` compares tags first; `@derive(std.SoA)` stores each field in its own `Vec`.

## Avoiding hidden clones and copies

- Borrow with `v[i]`/`v.get_view(i)`; `std.Vec.get` and `std.json.Value.get` clone on a hit. `std.buf.get` borrows and traps `bounds_check`.
- Byte keys: `Map<Vec<u8>, V>` + `m.index_of_slice(data[a..b])?`; for untrusted keys, `std.SecureMap<Vec<u8>, V>`.
- Reuse buffers: `v.clear()`/`v.truncate(0)` keep capacity; `Vec.with_capacity<T>(n)`, `v.reserve(spare)`.
- Hot output: `std.bytes.Bytes` (`push_byte`, `push_bytes`, `push_str`, `push_u64`, `push_hex`). Use `push_bytes(d[a..b])`, not byte by byte. `write_spare` appends without zero-filling first.
- Repeated `s.byte(i)` on an owned `str` checks where the text lives each time; take `let b: [u8] = s` once.
- Avoid `Vec.remove(0)` in loops (shifts the rest): use `std.VecDeque.pop_front`, a cursor, or `for x in move v`.
- Replace loop scans with a `Map`/`Set`, sort once at the end, and move big buffers instead of cloning.

## Files and sockets

- `std.sys.Poll` is `epoll` on Linux, `kqueue` on macOS and `WSAPoll` on Windows. On Linux, `std.sys.Uring.open` returns `.None` when `io_uring` is blocked; fall back to `Poll`. `std.sys.Net.connect_start` connects without blocking.
- `std.os.SyncMode.Stable` asks for the strongest flush the system has. `.Ordered` is faster on macOS and Linux, but on macOS it only keeps writes in order.
- `std.sys.Fs.mmap_ro_os`/`mmap_ro_fd` are for files nobody else writes. For memory another process may change, use `mmap_shm_ro_fd`.
- `std.sys.caps_snapshot()` (needs `std.sys.Caps`, which isn't in `Host`) reports which optional kernel features really work. Don't go by version numbers.

See also: `blood guide ownership`, `blood guide traps`, `blood guide std`
~~~~

## ffi

Declaring C code, extern service, @export, abi.C, library builds, WebAssembly.

~~~~text title="blood guide ffi"
# FFI, C ABI and WebAssembly

`extern service`, `@export`/`@c_fn`, `std.os.Libc` need `ffi: Ffi { symbols: [...] }` (exact/trailing `*`; `Libc` alone: `Ffi {}`). List Obj-C selectors/classes, `"_Block_copy"` (`@objc_block`), `"@indirect"` (not matched by `*`). External FFI deps need `Dep { allow_ffi: true }` or root `Grant { via, source, allow_ffi: true }`; callbacks in `allow_callbacks`. With `allow_ffi`, `main`/tests `provide` a direct dep's service without `ffi`.

`Ffi.{common,macos,linux,windows}` `Link`s: `c_sources`, `include_dirs`, `c_flags`, `libs`, `lib_dirs`, `frameworks`, `ld_flags`. Prebuilt: `Ffi.archives: [Archive { target, url, sha256 }]` (canonical target: short name or Linux musl triple; `https://` `.tar.gz`/`.zip`, no userinfo/query/frag/`\`/space/ctrl; lowercase 64-hex SHA-256; non-empty fails link if target missing). Fetched lazily (or `blood pkg fetch`: host only, needs `package.lock`; downloads blocked by `--offline`/`--frozen`/`BLOOD_OFFLINE=1`) into `v1/pkgs/native/<sha256>/` (`BLOOD_PKG_CACHE` replaces `v1/pkgs`), verified, no symlinks/`..`, wires `include/`, `lib/`. Native `ld_flags`: `-pthread`, `-L<dir>` (no space; in-pkg `vendor/lib`/system), `-Wl,-rpath,<dir>` (system only: `/usr/lib`, `/usr/local/lib`, `/opt/homebrew/lib`); `windows`: `-Wl,/SUBSYSTEM:WINDOWS`, `-Wl,/DELAYLOAD:<name>.dll` (bare ASCII, <=64 B; links `delayimp`). macOS: `-Wl,-rpath,@loader_path/lib` loads sibling `lib/`; Linux `$ORIGIN` refused.

## Imports: `extern service`

`extern service S { fn op(p: T) -> R = "c_symbol" }`. `shareable extern service` for workers (thread-safe C only).

- `x: [T]`/`mut x: [T]`: `(ptr, size_t)`. `@ptr` on either or `Option<[T]>`: flat `T *` (`.None`=`NULL`).
- Flat `@repr(C)` structs/tagged enums: `s: S` `const S *`, `mut s: S` `S *`, `move s: S` by value (`NSRange`); `@repr(transparent)` by value unless `mut`; returns by value (`@export` too).
- Scalar out-params: `mut x: T` passes non-null `T *` (no `std.Unsafe`) for ints, floats, `bool`, and non-generic, non-linear, non-overaligned fieldless `@repr(uN|iN)`/`@repr(C, uN|iN)` enums (`@export` too). Imports lend a stack copy (written back on success); `@export` checks `NULL`, disjointness, enum tags on entry. `Option<T>` refused for scalars/fieldless enums: `Option<MutPtr<T>>` for nullable, `MutPtr<T>` for raw/aliased/C-retained non-null `T *`. Target-width ints (`CSize`): `mut` on imports only, not `MutPtr` pointees.
- Buffers free after last use even if C holds ptr; pin: `defer keep(v)` (`fn keep<T>(_v: T) {}`).
- `std.ffi.CStr`: NUL-terminated `const char *`; `c"..."` static; `from_str`/`from_bytes` need `std.mem.Arena`, fail `std.Malformed` on NUL.
- `fails { std.os.Errno }`: `< 0` fails with errno.
- `std.ffi.{Ptr, MutPtr}`: `from_raw`/`read`/`write`/arith need `std.Unsafe` (local `ffi`); `raw`/`null`/`is_null` don't. `CSize.from_u64`/`to_u64`.
- `@indirect fn op(fp: u64, p: T) -> R`: no `= "sym"` or varargs; calls `fp` (`0` traps; wasm32 also traps if `fp > std.u32.MAX`). Provide beside or inside `std.Unsafe`: `provide { std.Unsafe, S } { ... }` (local `ffi`: root pkg's `main` matching manifest `entry` when set, test, or needs-free non-`signal_safe` export).
- Handles (C ptrs/`@objc`/`@objc_super`; `@objc_class` no `Option`): `@repr(transparent) struct H { priv raw: u64 }` (`priv` required; `pkg/objc`, 1-`priv`-variant `u64` enum). `NULL`/`nil` traps `assertion_failed`; use `Option<H>`.
- `@objc_block("once"|"repeatable") fn mk(f: A -> R) -> objc.ObjcBlock<fn(A) -> R>` (`OnceBlock` for `"once"`, no `fails`): closure param, `fn(...)` type arg. Linear 64-bit Darwin heap block; release: `objc.block_release`/`once_block_release` (`BlockSys`, `DarwinBlockRuntime`); `"once"` traps on reuse. Captures copyable (`"once"` also moves owned; no borrows/`mut`/`linear`/pinned/atomics/align>16); may run off-thread.

## Exports: `@export`, `@c_fn`

`@export("f") pub fn f(s: [u8], mut e: [u8]) -> i32`: non-generic, no `fails`, `needs` only non-`@indirect` `extern service`s. Needs-free (non-fetched pkg) can `provide { L }` (outer `std.Unsafe` if needed). Only same-pkg `main`/tests/needs-free exports can call it; share via plain `fn`.

- `[T]`/`mut [T]`: `(ptr, size_t)`; `(NULL, 0)` empty, `(NULL, n>0)` traps; `mut` disjoint. No slice returns: `Ptr<u8>` + `mut u32`, or pack `u64`.
- Signal handlers: `@c_fn` with `signal_safe: true`.
- `NULL` `CStr`/`Ptr`/`MutPtr`/struct traps on entry (wasm32 too); nullable: `Option<Ptr<T>>` (`MutPtr`, `CStr`). Entry traps on `bool`>1 or bad enum tags in structs/arrays/slices (padding ignored; scalar `mut bool` normalizes), incl. `mut S`/`mut [S]`/`mut E` even if overwritten (zero-init, or return `S`). Native `staticlib`/`cdylib` (not `signal_safe`) return 0 on trap; check `blood_last_trap_code()` at once, same thread (0=ok).
- No mutable globals: pass caller `mut s: S` (flat `@repr(C)`)/`mut [u8]`, or store `std.Storable` in `std.hot` behind opaque `u64` (no `std.Unsafe`): `try_box_new` (thread-pinned)/`try_box_new_shared` (`std.Portable`, cross-thread exclusive) -> `Result<u64, T>`; `try_with_box`/`try_with_box_mut`, or `try_box_take`/`try_box_put` for services (`try_box_claim` splits `Busy`/`Invalid`); free: `try_box_drop` (`try_box_into_inner` for `linear` `T`).

## `abi.C`, `bind.Pack`

ABI: `@repr(C)` structs/unions, `@repr(C, uN|iN)` payload enums. Union fields share offset 0; writing inaccessible `priv` fields/variants needs `std.Unsafe`.

```blood
@repr(C) @derive(abi.C, Copy)
pub struct Quad {
    rect: simd<f32, 4>
    color: u32
}
```

- `abi.C.c_decl(Option<Quad>.None)` -> C11; `abi.c_header("TYPES_H", [d1, d2])` joins.
- `@derive(abi.C)` on non-generic `fn`/`extern service` -> `C_for_<name>() -> str` (`@export` name).
- `@derive(bind.Pack)`: `v.pack(mut out)`, `bind.reader(b)?`, `bind.Pack.unpack(b, mut r)?`, `bind.finished(b, r)?`.

## Builds (`blood build`)

- `PKG --emit cdylib --emit-header out.h -o lib.so`: shared lib, hidden rt.
- `PKG --emit staticlib --target ios-arm64 -o lib.a`: Apple arm64/slice, Linux x86-64/arm64, Android (`android-arm64`). Bundles `lib_dirs` `.a`.
- `app.tick --dev --emit dylib --state-type app.State -o t.dylib`: hot-reload (`--export-rt` host).
- Apple: `ios`/`tvos`/`visionos`/`watchos` + `-arm64`/`-sim-arm64`, `maccatalyst-arm64`. SDKs: `BLOOD_IOS_SDK`, `BLOOD_XROS_SIMULATOR_SDK`, etc.
- `--emit-header` roots `@export`s; declares `blood_thread_enter`/`leave`, `blood_last_trap_code`/`msg`, `blood_cdylib_last_trap`. Native `--rt-prefix NAME` (unique, non-`blood`) renames, hides `staticlib` internals.

## WebAssembly

`blood build app.main --target wasm32-wasip1 -o app.wasm` (or `wasm32-unknown-unknown --emit cdylib`, adds `--export-memory`). 1 thread (`Tasks.width() == 1`, `PoolTasks` inline). WASI: `std.sys.Stdio` only. SIMD128 on (`BLOOD_CPU=-mno-simd128` off). `ld_flags`: `--allow-undefined`, `--export-memory`, `-L<dir>` (`-pthread`/`-Wl,-rpath,<dir>` native-only); linker: `BLOOD_WASM_LD`.

- Imports: `extern service` + `ffi.symbols`; `common: Link { ld_flags: ["--allow-undefined"] }` (own pkg).
- Buffers: `[T]`/`mut [T]`, `Option<Ptr<T>>`/`MutPtr` + `CSize`. JS: `u32` `x >>> 0`, `u64` `BigInt`; refresh views on `memory.grow`.
- Scratch: `e.blood_alloc(n, 16) >>> 0` (0=fail; unzeroed on reuse), `e.blood_free(p, n)`; run `__wasm_call_ctors()` once if exported.
- Host `bool`: `0`/`1` (`@export`/`@c_fn`, by-val unpadded 1-leaf record: bit 0; import/cb/scalar `mut bool`: low byte != 0; struct/array/slice in memory: `0`/`1` or trap); narrow ints/tags cut to width.
- Traps: after a trap, framed exports, `main`, `blood_alloc`/`blood_free` reject re-entry. Discard instance on escaping trap/exception (no Wasm EH: outer host-import throw stays unlatched).

See also: `blood guide std`, `blood map --sig 'abi.*'`.
~~~~

## style

Everyday Prefer/Avoid idioms, package/file layout, visibility, fluent config, build DSLs.

~~~~text title="blood guide style"
# Style and Idioms

Each entry has a `name: str` and an `ok: bool`. This loop collects the names of
successful entries:

```blood
let names: Vec<str> = []
for entry in entries {
    if entry.ok {
        names.push(entry.name.clone())
    }
}
```

The comprehension says which names belong in the list:

```blood
let names = [entry.name.clone() for entry in entries if entry.ok]
```

The `.clone()` stays: each name belongs to the new list, and the copy is worth
seeing.

## Everyday idioms

- Write plain `let`, omitting `;`, binder types, generic arguments, and numeric
  suffixes when context fixes them; keep one cue like `0u8` when ambiguous. Use
  `xs.len()` and leading-dot variants like `.Some(v)`.
- Name every variant in a match; for one case write `if x is .Some(v) { use(v) }`.
  Hand owned values on with `match move x { .. }`.
- Use `m.get_view(k)` when a borrow will do; `m.get_cloned(k)` clones.
  `m.get(k) ?? d` gives a fallback on a miss, but still clones on a hit.
- Use `errdefer close(move h)` for failure cleanup.

## Which states are possible?

This door can be open and locked at once:

```blood
@derive(Copy) pub struct Door { pub open: bool, pub locked: bool }
```

This one cannot, so nobody has to check:

```blood
@derive(Copy) pub enum Door { Open, Closed, Locked }
```

## Packages, folders, files

`Package { name: "ui.desktop" }` in `pkg/ui/desktop` matches
`namespace ui.desktop` and the folder. Internal subfolders keep the parent
namespace without a manifest. Nest dot-chained package names when they clarify
call sites (avoid `util.*`, `misc.*`, `common.*`), giving each leaf its own
`package.blood` at a capability, FFI, optional-dependency, architecture, or
format/codec/driver boundary. Fold three or more `x_*` files into `x/`.
Tests use `*_tests.blood` in `Batch "tests"`; app folders and app package names
use kebab-case.

## Visibility

Bare items are public today. Mark exports and exported fields `pub`, hidden
items and fields `priv`. Sibling files in the same package and namespace can
call a private free function by its short name. A private method stays in its
file.

## Build DSLs from functions

Pass the builder first in a helper or use it as the method receiver. Put options
next and the callback last:

```blood
ui.kit.card_toned(mut v, "account", .Elevated, theme) { v =>
    ui.kit.section_heading(mut v, "title", "Account", theme)
    v.text("name", name, ui.StyleId.none())
}
```

Single-item helpers and value records omit the callback. Callers use scoped
blocks. Primitive `open_*` groups require an immediate `defer v.end(move g)`
and a direct `body(mut v)`; when `v.begin_memo(...)` returns `.Some(g)`,
close it with `v.end_memo(move g)`.

## Fluent configuration

A configuration step like `with_confidence` returns a configured `Self`: a
`Copy` receiver borrows so the base stays reusable, while an owning receiver
takes `move`.

```blood
let base = std.perf.stats.VerdictConfig.default()
let ship = base.with_confidence(990).with_min_effect(30)
```

For one field, use
`std.perf.stats.VerdictConfig { min_effect_permille: 50, ..base }`.

## Tuned kernels

When tuning obscures the operation in a dedicated file, add exactly three `//`
lines after any license above `namespace`:

```text
// Kernel: unescape_into uses SIMD to copy runs of non-quote bytes at once.
// Reference: pkg/csv/csv_tests.blood#ref_unescape
// Test: pkg/csv/csv_tests.blood#SIMD unescape_into matches scalar reference across short fields, lone quotes, and high bytes
```

`Kernel` names the operation and technique, `Reference` gives the scalar
implementation as `path#symbol`, and `Test` gives the exact test title comparing
both on the same inputs.

Configure lint rules in a root `blood-lint.json` (see `blood lint --help`).

See also: `blood guide language`, `blood guide naming`, `blood guide ownership`,
`blood map --sig std.perf.stats.VerdictConfig`
~~~~

## naming

Canonical vocabulary, lookup/ownership suffixes, predicates, avoiding stutter.

~~~~text title="blood guide naming"
# Naming (The Blood Lexicon)

Reuse the standard library's words so each name tells callers what a call does.

With `["Ada", "Bo", "Cam", "Dee"]` and `i = 1`, `remove` keeps order:

```blood
let gone = names.remove(i)?
```

That leaves Ada, Cam, Dee. With the same four names:

```blood
let gone = names.swap_remove(i)?
```

Now you have Ada, Dee, Cam. Both return Bo. `remove` shifts later names up;
`swap_remove` fills the gap with the last. The longer name signals lost order.

## What goes in a name

Name it `parse_row`, not `parse_csv_row` (callers write `csv.parse_row`). The verb
says whether a call reads, copies, changes, or takes the receiver. Omit `_exn`,
`io_`, and `_async`; `fails` and `needs` show them.

Use snake_case for files, functions, and fields, UpperCamel for types and
variants, kebab-case for app folders and app package names, and `*_tests.blood`
for tests.

## Ownership and conversion

`as_*` reads the same data another way: a view, or an `Option` from a tagged value
(`json.as_i64()`). Target: `as_*` borrows only with no `to_*` twin (chain `.to_owned()` to copy);
copying `as_str` and `as_str_view` are retiring. `to_*` borrows and returns an owned value,
`into_*` consumes the receiver, and `from_*` constructs or validates. On `Vec<u8>`,
`buf.to_str()?` copies bytes; `buf.into_str()?` takes the buffer
and reuses storage.

`to_*`, `into_*`, and `from_*` may declare `fails`; never add `try_from_*` for
validation. A failed consuming conversion must dispose of ownership or return a
`Result` holding the input.

## Mutation, removal, and lifecycle

`xs.sort()` edits in place; to keep the original, run `let ranked = xs.clone()`,
then `ranked.sort()`. Exception today: `s.trim()` returns an owned copy.

`with_*` borrows a `Copy` receiver and consumes an owning one. `Vec.with_capacity` is a constructor. Getters are bare nouns like
`timeout()`.

`take()` empties a slot, `pop()` shortens, and `remove(k)` removes an element.
Builders end with `finish`.

Most `close` calls consume the handle (`grpc.Channel.close(move ch)`);
`std.sync.Channel.close(ch)` borrows so live sinks get `Closed` while the owner
drains buffered items.

## Lookup, failure, and predicates

`m.get(k)` fails `NotFound` and clones on hit; `m.get_view(k)` (borrows) and
`m.get_cloned(k)` (clones) return `Option`. `m.get(k) ?? fallback` defaults a miss. Reserve `try_*` for immediate non-blocking/non-growing calls (`try_with`, `try_send`, `Vec.try_push`). `contains(x)`, `has_body()`,
`is_open()`, and `is_empty()` ask questions; `len()` counts elements; `capacity()` (target) replaces `cap()` (e.g. `Vec`/`Bytes.cap()` remain).

## Nouns, companions, and services

`Error` is a typed recoverable failure, `Options` defaulted per-call choices,
`Config` long-lived settings, and `Context` request-scoped data (not hidden
services). Spell them out, not `Opts`, `Cfg`, or `Ctx`. Put ambient capabilities
in `needs`. When a package is one service, keep the exact noun (`tls.Tls`,
`gpu.Gpu`, `blas.Blas`), like `image.Image`, not `*.Provider`/`*.Backend`/`*Service`
(`service Fs`, not `FsService`); use a role noun only when more specific
(`http.Client`, `sql.Db`, `lua.Host`).

Use `Owner.Companion` for one type's helpers (`Record.Kind`, `Client.Request`).
Package errors stay bare (`sql.Error`, never `*Err`); shared-field errors use `kind: Error.Kind`.

Name layers `Service.Impl`: `std.sys.Net.Live` (production), `std.sys.Dns.Memory`
(in-memory), or behavior (`std.sys.Clock.Fixed`). Single-primary-service and
dedicated backend packages may use flat `Impl` (`tls.Unaudited`, `blas.cblas.Live`).

## Modifiers and order

Put representation before encoding. `std.bytes.load_u32_le` is `load` (verb),
`u32` (representation), and `_le` (little-endian encoding). `into_*` consumes
the receiver and reuses storage; `_into` writes into a destination you pass.

To check public names on non-test paths, set `{"lexicon": true}` in `blood-lint.json` (`blood lint --help`).

See: `blood guide style`, `blood guide language`, `blood guide ownership`,
`blood map --sig std.Map.get_view`
~~~~

## traps

Common compiler/runtime traps, CLI refusals, and what Blood does not have yet.

~~~~text title="blood guide traps"
# Traps, Gotchas and Current Gaps

## CLI and refusals
- `blood --json check` prints a JSON report (`ok`, `diagnostics`, ...). Outside a `package.blood`/`workspace.blood` tree, `check`/`test`/`build` exit 2 (JSON: `no_project`).
- `--read-only-store needs an accepted head`: run `blood check` first.

| Refusal | Fix |
|---|---|
| `untyped_literal` | Annotate/suffix: `let x: u64 = 5`, `5u64`. |
| `unbound_name`, `dot_call` | Check spelling. Use `.Some(x)`/`.None` for values. |
| `syntax_error` | No `/* */`; use `//`/`///`. `region`/`recur`/`test` are keywords: use `r#region`. Parenthesize `{ .. }` values and closures in `if`/`while`/`for`/`match` headers. |
| `loop_arity_mismatch`, `infinite_loop_without_type` | `continue(..)` passes all state; `loop` needs `break`/`return`, or use `while true { .. }`. |
| `moved_read_param`, `region_escape_return` | Read params need `move`/clone; views cannot outlive `provide { std.mem.Arena }`. |
| `totality_violation` | `requires a < b` on `K: Ord`: `check` reads the trait's signature; `build`/`run`/`test` prove that the concrete method ends and has no effects. |
| `service_wiring` | Declare `fn f() needs { std.os.Libc }`. Use `provide` at the root or in a helper with the service. |

## Runtime traps
Native `blood test` prints `blood trap: <code>` and exits 1. Built programs exit 101 on traps, 1 on uncaught failures.
- Checked: `+ - *` and unary `-` (`integer_overflow`), shift counts (`shift_out_of_bounds`), division (`division_by_zero`). `@overflow(wrap)` wraps arithmetic and masks shift counts; `/ 0` and signed `MIN / -1` still trap.
- Int conversions wrap (`(-4i64).to_u64()` is `std.u64.MAX - 3`); clamp first (`std.num.max`/`clamp`). Float-to-int saturates; NaN gives 0.
- `utf8_boundary`: `s[a..b]` on a `str` cuts a character in two. `s.push_byte(b)` takes only ASCII (`requires_violation`). For text from outside, collect bytes in a `std.bytes.Bytes`, then `bytes.to_str()?`.
- `bounds_check` (`v[i]`, `std.buf.get`; `Vec.get` fails `NotFound`); `requires_violation`/`ensures_violation`; `assertion_failed`; `use_after_free`, `double_free`.
- `step_budget_exceeded`/`heap_budget_exceeded`/`buffer_copy_budget_exceeded` hit `max_steps`/`max_heap_allocs`/`max_buffer_copies`; put `@budget(max_heap_allocs: 0)` on a test wrapper, not a hot leaf.
- No guaranteed tail calls; use `loop` + `continue(...)`. Unseeded `Map`/`Set`/`std.OrderedMap`: use `std.SecureMap<K, V>` for untrusted keys.

## Clone and ownership traps
| Clones | Prefer |
|---|---|
| `Vec.append_cloned(mut v, more)` | `append_move(mut v, move more)` / `append_copy` |
| `Vec.slice(v, a, b)` | `v.view_of()[a..b]` / `v.slice_mut(a, b)` |
| `v.get(i)`, `find(p)`, `filter(k)` | `v.get_view(i)` / `v[i]`; `find_index(p)`; `retain(k)` |
| `Map.get`, `get_str`, `lookup*`; `std.OrderedMap.get`, `*_at` | `get_view(k)`, `get_view_str(key)`, `key_view_at(i)`, `value_view_at(i)` |
| `Map.keys/values/entries` | `keys_view()`, `values_view()`, `for_each`, `into_entries()` |

- `std.buf.get<T>` borrows/traps; `Vec.get`, `std.json.Value.get`/`at` clone: use `get_view`/`at_view`. `to_str()` is owned; drop `.clone()`.
- Slice without alloc: `let tail: view str = s[a..b]`. `match move` on implicitly recursive enums deep-clones tails (`O(N^2)` pop): use `Box<T>` (`.take()`) or a `Vec` index arena. Generic `.clone()` through `get_view` can hit `view_escapes`: use `Vec.get_cloned(i)`.
- `for x in vec` borrows; `for x in move v` owns/drains FIFO (queue: `std.VecDeque`). After `v[last]`, `v.truncate(last)`. No `move v[i]`: `std.Vec.replace(mut v, i, move x)` / `std.Vec.take(mut v, i)`.

## Not here yet
- No imports: only `@prelude` items are bare; use full paths for `std`, `bind`, `cli`, `abi`, `ws`.
- No `dyn`, associated types or generic trait methods. Use an `enum`, `<T: Trait>`, or a `service` with a `layer` per case (`blood guide effects`).
- No implicit sharing (`Box<T>` owns one value), arithmetic overloads or `as`: write `x.to_u8()`, `x.to_u64()`.
- No `Map.iter()` or `Vec.iter()`: use `for_each`, `Vec.map`/`filter`/`fold`.
- Second-class closures cannot name failures. Pass literals directly. Inline `Shared.with_mutex` callbacks may `fail`/`?` via `fails E`.
- No `String`/`Substring`: use `str` or `std.bytes.Bytes`.

See also: `blood guide effects`, `blood guide language`, `blood guide std`
~~~~

## upgrading

blood update, toolchain use, UPGRADE.md, api-diff.txt, pkg update, rewrite, lint --fix.

~~~~text title="blood guide upgrading"
# Upgrading Blood

Pre-alpha; no back-compat before 1.0. Order: compiler, notes, lockfile, rewrites, checks.

## 1. Compiler and pin

```sh
blood update --check # 0 current/no rollout, 1 available, 2 error
blood update # installs + sets default (POSIX)
blood toolchain use X.Y.Z # pin manifest (pass --from in step 4)
```

- `blood update`: `--check`, `--offline` (plus `--json`; `--offline`/`BLOOD_OFFLINE=1` exits 2). `--check` exits 0 when newer, paused, or outside rollout. POSIX updates `~/.blood/toolchains/` only, prints `UPGRADE.md` if present, keeps `toolchain:`. Windows prints `install.ps1` steps.
- `blood toolchain`: `install|default|use <X.Y.Z>` (no `v`), `list`. Windows lacks `install`, auto-download, `default`. Env vars: `blood guide packages`.

## 2. Notes, API diff, and skill

Archives (and release assets) ship migrations and skill:

| Platform | Default root | Migrations | Skill |
|---|---|---|---|
| POSIX | `~/.blood/toolchains/v<X.Y.Z>/` | `share/migrations/` | `share/skill/` |
| Windows | `%LOCALAPPDATA%\Programs\Blood\` | `share/blood/migrations/` | `share/blood/skill/` |

Migrations hold `UPGRADE.md`, `api-diff.txt`, `to-*.blood`; read notes first and refresh local skill copies. POSIX refuses group/world-writable (`0775`) manual extracts: run `chmod -R go-w <dir>`.

## 3. Packages

```sh
blood pkg update [NAME] # package.lock only
blood pkg fetch # fetch/verify package.lock
```

- `source: .Blood` locks to `refs/tags/v<X.Y.Z>` (no `@ref`/`--tag`/`--branch`/`--rev`). Run `blood pkg update` (`--dry-run`, `--offline`; no `--frozen`) before `rewrite --to` (stale lock refs fail preview too); on older pins, prefix `BLOOD_TOOLCHAIN=local` (or `X.Y.Z`).
- `blood pkg fetch` (`--offline`) keeps `package.lock`; `--frozen` checks cache offline.

## 4. `blood rewrite`

```sh
blood rewrite --list # built-in passes (--json ok)
blood rewrite --to X.Y.Z [--from A.B.C] [--apply] # cumulative (from, to]
blood rewrite --pass NAME [--apply] [--in DIR]... # preview
blood rewrite RULES.blood [--from A.B.C] [--apply] # Migration file
```

- `--to`/`--pass`/`RULES.blood`: POSIX live fs (Windows exits 2); repeatable rel `--in DIR`; `--json` ok. `--list` rejects other flags.
- `--to` composes all bundled `to-*.blood` in `(from, to]`, stops at a `bridge`, and bumps root-manifest `toolchain:` unless `--in`. It reads only `toolchain:`: pass `--from` if unpinned or pre-bumped (also `RULES.blood` with `from_before`). For trusted pins below `0.0.30`, prefix `BLOOD_TOOLCHAIN=local`.
- Syntax-only `--pass`/`RULES.blood` commit per file; planned runs (`leading-dot`, manifest passes) and `--to` commit as one batch.
- `--apply` needs a clean Git tree (incl. `package.lock`, untracked; commit it or pass `--allow-dirty`; 1 untracked `RULES.blood` ok).

Idempotent passes:

| Pass | Rewrites |
|---|---|
| `namespace-semicolon` | Strips trailing `;` on `namespace` |
| `explicit-visibility` | Adds `pub` to bare top-level items (not `test`/`impl`) and bare struct fields |
| `bare-match-variant` | Drops empty `{}`/`{ .. }` on `.V` in `match`, `is`, `let ... else` |
| `leading-dot` | `E.V` to `.V` where type-check stays clean (batch) |
| `callable-type` | Pipe closure types to `A -> R`; drops extra 1-param parens |
| `attribute-syntax` | `=`-keyed attr args to `:`; drops empty `@attr()` parens |
| `drop-batches` | Drops default-equivalent `batches:` in `package.blood` (else refuses; batch) |
| `ffi-links` | `Ffi` OS keys to `links` (batch) |

`strip-priv` is disabled (reserved, idempotent; not in `--list`, exits 2).

`Migration` (`schema_version: 1`; opt `to`, `bridge`, `.Pass.from_before`, `origin`: `.Std`/`.Blood`/`.Workspace`/`.Git`):

```text
Migration { rules: [
  .Rename { from: "cache.Old", to: "cache.New", origin: .Blood }
  .Replace { pattern: r#"cache.old($x)"#, to: r#"cache.new($x)"# }
  .Note { symbol: "cache.gone", message: "use cache.New", origin: .Blood }
  .Pass { name: "namespace-semicolon" }
] }
```

- Order: manifest `.Pass` (`drop-batches`, `ffi-links`), `.Rename`/`.Note`, `.Replace` (typed, exact live `pub` paths; before bumping), `leading-dot`, syntax `.Pass`. `--to` overlays removed externals for `.Rename`/`.Note` only, isolates `.Replace`, holds pin if deferred, skipped, or unbound (`std`, present pkg, bare).
- `.Rename` re-stages (blocked: exit 1); skips `x.method()` (blocks unpaired local moves; notes external/merge; paired ok).

## 5. `blood lint --fix` and verify

```sh
blood lint --fix --dry-run # preview (needs --fix)
blood lint --fix # writes after overlay re-check
```

- Writes directly (no clean-tree check); aborts on overlay error. `--frozen` needs `--dry-run`.
- Autofixable (4): `redundant_self_copy`, `needless_clone` (not read-borrow advice), `dead_provide_arena`, `needless_get_cloned` (not `unmarked_copy`).
- Finish: `blood test`, `blood check`, `blood lint`; `blood build` for binaries.
~~~~
