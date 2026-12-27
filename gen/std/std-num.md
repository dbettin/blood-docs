---
title: std/num
description: Number parsing, conversions and the Eq, Ord, Hash and Default traits.
---

`std/num` has 302 public items in blood 0.0.25. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="std-Default"><a class="ref-name" href="#std-Default">std.Default</a><a class="ref-of" href="#of-std-Default">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L166" target="_blank" rel="noopener" title="std.Default on GitHub">std/num.blood ↗</a></div>

```blood sig
pub trait Default
```

The starting value: zero, `false`, `""`, an empty container, `None`, for a derived struct
each field's own default, and for a derived enum the single variant marked with
`@std.Default(default)`. A trait function that returns `Self` takes its impl from where its
value goes, so `let p: Point = std.Default.default();` names no type.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }" data-top>Example</p>

```blood show
@derive(std.Default, std.Show)
enum DefaultLevel { Quiet, @std.Default(default) Normal, Loud }

@derive(std.Default, std.Show)
struct DefaultConfig { retries: u32, verbose: bool, name: str, level: DefaultLevel }
```

```blood show
let c: DefaultConfig = std.Default.default()
std.sys.Stdio.write_out("$c\n")?
```

<div class="ref-members" id="of-std-Default">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Default-default" data-of="std.Default"><a class="ref-name" href="#std-Default-default">std.Default.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L167" target="_blank" rel="noopener" title="std.Default.default on GitHub">std/num.blood ↗</a></div>

```blood sig
fn std.Default.default() -> Self from {}
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let n: u64 = std.Default.default()
let s: str = std.Default.default()
let o: std.Option<i32> = std.Default.default()
std.sys.Stdio.write_out("$n, \"$s\", ${o is .None}\n")?
```

</div>

<div class="ref-item" id="std-Eq"><a class="ref-name" href="#std-Eq">std.Eq</a><a class="ref-of" href="#of-std-Eq">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L129" target="_blank" rel="noopener" title="std.Eq on GitHub">std/num.blood ↗</a></div>

```blood sig
pub trait Eq
```

Field-by-field equality.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }" data-top>Example</p>

```blood show
@derive(std.Eq)
struct EqColor { r: u8, g: u8, b: u8 }
```

```blood show
let red = EqColor { r: 255, g: 0, b: 0 }
std.sys.Stdio.write_out("${red == EqColor { r: 255, g: 0, b: 0 }}\n")?
std.sys.Stdio.write_out("${red == EqColor { r: 255, g: 0, b: 1 }}\n")?
// Floats use IEEE ==: NaN equals nothing, itself included.
std.sys.Stdio.write_out("${std.f64.NAN == std.f64.NAN}\n")?
```

<div class="ref-members" id="of-std-Eq">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Eq-eq" data-of="std.Eq"><a class="ref-name" href="#std-Eq-eq">std.Eq.eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L130" target="_blank" rel="noopener" title="std.Eq.eq on GitHub">std/num.blood ↗</a></div>

```blood sig
fn std.Eq.eq(a: Self, b: Self) -> bool
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.Eq.eq("abc", "abc")}\n")?
// IEEE equality: -0.0 equals 0.0.
std.sys.Stdio.write_out("${std.Eq.eq(-0.0f64, 0.0)}\n")?
```

</div>

<div class="ref-item" id="std-Hash"><a class="ref-name" href="#std-Hash">std.Hash</a><a class="ref-of" href="#of-std-Hash">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L156" target="_blank" rel="noopener" title="std.Hash on GitHub">std/num.blood ↗</a></div>

```blood sig
pub trait Hash
```

A 64-bit FNV-1a hash of the fields in order (and an enum's variant position first).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }" data-top>Example</p>

```blood show
@derive(std.Hash)
struct HashKey { id: u32, tag: str }
```

```blood show
let a = HashKey { id: 7, tag: "x" }
let b = HashKey { id: 7, tag: "x" }
let c = HashKey { id: 8, tag: "x" }
std.sys.Stdio.write_out("a == b: ${a.hash() == b.hash()}\n")?
std.sys.Stdio.write_out("a == c: ${a.hash() == c.hash()}\n")?
```

<div class="ref-members" id="of-std-Hash">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Hash-hash" data-of="std.Hash"><a class="ref-name" href="#std-Hash-hash">std.Hash.hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L157" target="_blank" rel="noopener" title="std.Hash.hash on GitHub">std/num.blood ↗</a></div>

```blood sig
fn std.Hash.hash(v: Self) -> u64
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.Hash.hash(42u64)} ${true.hash()}\n")?
std.sys.Stdio.write_out("${"abc".hash() == "abc".hash()}\n")?
// -0.0 == 0.0, so they hash alike.
std.sys.Stdio.write_out("${(-0.0f64).hash() == (0.0f64).hash()}\n")?
```

</div>

<div class="ref-item" id="std-Ord"><a class="ref-name" href="#std-Ord">std.Ord</a><a class="ref-of" href="#of-std-Ord">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L145" target="_blank" rel="noopener" title="std.Ord on GitHub">std/num.blood ↗</a></div>

```blood sig
pub trait Ord
```

A total order: `cmp` answers `Equal` exactly when two values are the same, and reverses
itself when the arguments swap, so a sorted `Vec<T>` searches and sorts the same everywhere.
Lexicographic: the first field that differs decides; an enum's variants order by position
first. A float NaN is the one value that compares with nothing, so `unordered` names it and
`std.num.min`, `max` and `clamp` return the other operand rather than a NaN.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }" data-top>Example</p>

```blood show
@derive(std.Eq, std.Ord, std.Show)
struct OrdVersion { major: u32, minor: u32 }
```

```blood show
let a = OrdVersion { major: 1, minor: 10 }
let b = OrdVersion { major: 2, minor: 0 }
// The first field that differs decides.
std.sys.Stdio.write_out("${a.cmp(b)}\n")?
std.sys.Stdio.write_out("${std.num.max(a, b)}\n")?
```

<div class="ref-members" id="of-std-Ord">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Ord-cmp" data-of="std.Ord"><a class="ref-name" href="#std-Ord-cmp">std.Ord.cmp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L146" target="_blank" rel="noopener" title="std.Ord.cmp on GitHub">std/num.blood ↗</a></div>

```blood sig
fn std.Ord.cmp(a: Self, b: Self) -> Ordering
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.Ord.cmp(3i32, 7i32)}\n")?
std.sys.Stdio.write_out("${"pear".cmp("apple")}\n")?
// NaN sorts after every number.
std.sys.Stdio.write_out("${std.f64.NAN.cmp(1.0)}\n")?
```

<div class="ref-item" id="std-Ord-unordered" data-of="std.Ord"><a class="ref-name" href="#std-Ord-unordered">std.Ord.unordered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L150" target="_blank" rel="noopener" title="std.Ord.unordered on GitHub">std/num.blood ↗</a></div>

```blood sig
fn std.Ord.unordered(v: Self) -> bool
```

Whether `v` is unordered, as a float NaN is: no other value takes its place in `cmp`, so
`min`, `max` and `clamp` skip it. A type derived with `@derive(std.Ord)` answers whether
any field of it does.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.f64.NAN.unordered()} ${(1.5f64).unordered()}\n")?
// min skips the NaN and returns the other value.
std.sys.Stdio.write_out("${std.num.min(std.f64.NAN, 2.0)}\n")?
```

</div>


## Structs

<div class="ref-item" id="std-DefaultAttrs"><a class="ref-name" href="#std-DefaultAttrs">std.DefaultAttrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L172" target="_blank" rel="noopener" title="std.DefaultAttrs on GitHub">std/num.blood ↗</a></div>

```blood sig
pub struct std.DefaultAttrs { default: bool }
```

What `@std.Default(..)` may set on an enum variant: `default` (short for `default: true`)
chooses the single variant `@derive(std.Default)` returns.

<div class="ref-item" id="std-DivByZero"><a class="ref-name" href="#std-DivByZero">std.DivByZero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1041" target="_blank" rel="noopener" title="std.DivByZero on GitHub">std/num.blood ↗</a></div>

```blood sig
pub struct DivByZero
```

The error `checked_div` and `checked_rem` fail with when the divisor is zero.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try {
    let _ = 10u32.checked_div(0)?
} catch {
    std.DivByZero {} => std.sys.Stdio.write_out("10 / 0: DivByZero\n")?,
}
```

<div class="ref-item" id="std-Malformed"><a class="ref-name" href="#std-Malformed">std.Malformed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L122" target="_blank" rel="noopener" title="std.Malformed on GitHub">std/num.blood ↗</a></div>

```blood sig
pub struct Malformed { at: u64 }
```

The error a parser or decoder fails with: `at` is the byte offset of the first input that
doesn't fit (the input's length when it ends too soon).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try {
    let _ = std.text.parse_u64("12x")?
} catch {
    std.Malformed { at } => std.sys.Stdio.write_out("Malformed: bad byte at $at\n")?,
    _ => ?,
}
```

<div class="ref-item" id="std-NotFound"><a class="ref-name" href="#std-NotFound">std.NotFound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L116" target="_blank" rel="noopener" title="std.NotFound on GitHub">std/num.blood ↗</a></div>

```blood sig
pub struct NotFound
```

The error a lookup fails with when there is nothing to find (`std.text.find`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try {
    let _ = std.text.find("hello", "z")?
} catch {
    e => std.sys.Stdio.write_out("z: $e\n")?,
}
std.sys.Stdio.write_out("l at ${std.text.find("hello", "l")?}\n")?
```

<div class="ref-item" id="std-Overflow"><a class="ref-name" href="#std-Overflow">std.Overflow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L111" target="_blank" rel="noopener" title="std.Overflow on GitHub">std/num.blood ↗</a></div>

```blood sig
pub struct Overflow
```

The error a `checked_*` operation fails with when the exact result doesn't fit its type.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try {
    let _ = std.u8.checked_add(200, 100)?
} catch {
    e => std.sys.Stdio.write_out("200 + 100 in u8: $e\n")?,
}
```


## Enums

<div class="ref-item" id="std-Ordering"><a class="ref-name" href="#std-Ordering">std.Ordering</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L136" target="_blank" rel="noopener" title="std.Ordering on GitHub">std/num.blood ↗</a></div>

```blood sig
pub enum Ordering { Less, Equal, Greater }
```

What `std.Ord.cmp` answers.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let o: std.Ordering = std.Ord.cmp(2u64, 9u64)
std.sys.Stdio.write_out("$o, reversed ${o.reverse()}\n")?
// then breaks a tie with a second comparison.
std.sys.Stdio.write_out("${std.Ord.cmp(1u64, 1u64).then("b".cmp("a"))}\n")?
```


## Refined types

<div class="ref-item" id="std-NonMaxU16"><a class="ref-name" href="#std-NonMaxU16">std.NonMaxU16</a><a class="ref-of" href="#of-std-NonMaxU16">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1015" target="_blank" rel="noopener" title="std.NonMaxU16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub type NonMaxU16 = u16 where self < std.u16.MAX
```

<div class="ref-members" id="of-std-NonMaxU16">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-NonMaxU16-new" data-of="std.NonMaxU16"><a class="ref-name" href="#std-NonMaxU16-new">std.NonMaxU16.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1033" target="_blank" rel="noopener" title="std.NonMaxU16.new on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.NonMaxU16.new(v: u16) -> std.Option<std.NonMaxU16>
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.NonMaxU16.new(0) is .Some(_)} ${std.NonMaxU16.new(65535) is .Some(_)}\n")?
```

</div>

<div class="ref-item" id="std-NonMaxU32"><a class="ref-name" href="#std-NonMaxU32">std.NonMaxU32</a><a class="ref-of" href="#of-std-NonMaxU32">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1016" target="_blank" rel="noopener" title="std.NonMaxU32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub type NonMaxU32 = u32 where self < std.u32.MAX
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// Every u32 except MAX.
let i: std.NonMaxU32 = 0
std.sys.Stdio.write_out("${i.to_u64()} ${std.NonMaxU32.check(std.u32.MAX) is .None}\n")?
```

<div class="ref-members" id="of-std-NonMaxU32">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-NonMaxU32-new" data-of="std.NonMaxU32"><a class="ref-name" href="#std-NonMaxU32-new">std.NonMaxU32.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1035" target="_blank" rel="noopener" title="std.NonMaxU32.new on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.NonMaxU32.new(v: u32) -> std.Option<std.NonMaxU32>
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let slot = std.NonMaxU32.new(std.u32.MAX - 1) ?? 0
std.sys.Stdio.write_out("${slot.to_u64()}\n")?
std.sys.Stdio.write_out("MAX is None: ${std.NonMaxU32.new(std.u32.MAX) is .None}\n")?
```

</div>

<div class="ref-item" id="std-NonMaxU64"><a class="ref-name" href="#std-NonMaxU64">std.NonMaxU64</a><a class="ref-of" href="#of-std-NonMaxU64">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1017" target="_blank" rel="noopener" title="std.NonMaxU64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub type NonMaxU64 = u64 where self < std.u64.MAX
```

<div class="ref-members" id="of-std-NonMaxU64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-NonMaxU64-new" data-of="std.NonMaxU64"><a class="ref-name" href="#std-NonMaxU64-new">std.NonMaxU64.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1037" target="_blank" rel="noopener" title="std.NonMaxU64.new on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.NonMaxU64.new(v: u64) -> std.Option<std.NonMaxU64>
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("0: ${std.NonMaxU64.new(0) is .Some(_)}\n")?
std.sys.Stdio.write_out("MAX: ${std.NonMaxU64.new(std.u64.MAX) is .Some(_)}\n")?
```

</div>

<div class="ref-item" id="std-NonMaxU8"><a class="ref-name" href="#std-NonMaxU8">std.NonMaxU8</a><a class="ref-of" href="#of-std-NonMaxU8">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1014" target="_blank" rel="noopener" title="std.NonMaxU8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub type NonMaxU8 = u8 where self < std.u8.MAX
```

<div class="ref-members" id="of-std-NonMaxU8">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-NonMaxU8-new" data-of="std.NonMaxU8"><a class="ref-name" href="#std-NonMaxU8-new">std.NonMaxU8.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1031" target="_blank" rel="noopener" title="std.NonMaxU8.new on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.NonMaxU8.new(v: u8) -> std.Option<std.NonMaxU8>
```

Returns `.Some(v)` when `v < MAX`, or `.None` at `MAX`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for v in [254u8, 255] {
    match std.NonMaxU8.new(v) {
        .Some(n) => std.sys.Stdio.write_out("$v -> Some(${n.to_u64()})\n")?,
        .None => std.sys.Stdio.write_out("$v -> None\n")?,
    }
}
```

</div>

<div class="ref-item" id="std-NonZeroU16"><a class="ref-name" href="#std-NonZeroU16">std.NonZeroU16</a><a class="ref-of" href="#of-std-NonZeroU16">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1011" target="_blank" rel="noopener" title="std.NonZeroU16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub type NonZeroU16 = u16 where self != 0
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let n: std.NonZeroU16 = 1
std.sys.Stdio.write_out("${n.to_u64()} ${std.NonZeroU16.check(0) is .Some(_)}\n")?
```

<div class="ref-members" id="of-std-NonZeroU16">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-NonZeroU16-new" data-of="std.NonZeroU16"><a class="ref-name" href="#std-NonZeroU16-new">std.NonZeroU16.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1023" target="_blank" rel="noopener" title="std.NonZeroU16.new on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.NonZeroU16.new(v: u16) -> std.Option<std.NonZeroU16>
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let id = std.NonZeroU16.new(512) ?? 1
std.sys.Stdio.write_out("id ${id.to_u64()}\n")?
std.sys.Stdio.write_out("0 is None: ${std.NonZeroU16.new(0) is .None}\n")?
```

</div>

<div class="ref-item" id="std-NonZeroU32"><a class="ref-name" href="#std-NonZeroU32">std.NonZeroU32</a><a class="ref-of" href="#of-std-NonZeroU32">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1012" target="_blank" rel="noopener" title="std.NonZeroU32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub type NonZeroU32 = u32 where self != 0
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let n: std.NonZeroU32 = 3
std.sys.Stdio.write_out("${n.to_u64() * 2}\n")?
// let z: std.NonZeroU32 = 0 is rejected at compile time.
std.sys.Stdio.write_out("${std.NonZeroU32.check(0) is .None}\n")?
```

<div class="ref-members" id="of-std-NonZeroU32">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-NonZeroU32-new" data-of="std.NonZeroU32"><a class="ref-name" href="#std-NonZeroU32-new">std.NonZeroU32.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1025" target="_blank" rel="noopener" title="std.NonZeroU32.new on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.NonZeroU32.new(v: u32) -> std.Option<std.NonZeroU32>
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.NonZeroU32.new(1) is .Some(_)}\n")?
std.sys.Stdio.write_out("${std.NonZeroU32.new(0) is .Some(_)}\n")?
```

</div>

<div class="ref-item" id="std-NonZeroU64"><a class="ref-name" href="#std-NonZeroU64">std.NonZeroU64</a><a class="ref-of" href="#of-std-NonZeroU64">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1013" target="_blank" rel="noopener" title="std.NonZeroU64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub type NonZeroU64 = u64 where self != 0
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// A NonZeroU64 is a u64 that can't be 0, so dividing by it can't trap.
let d: std.NonZeroU64 = 8
std.sys.Stdio.write_out("${1000u64 / d}\n")?
std.sys.Stdio.write_out("0 fits: ${std.NonZeroU64.check(0) is .Some(_)}\n")?
```

<div class="ref-members" id="of-std-NonZeroU64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-NonZeroU64-new" data-of="std.NonZeroU64"><a class="ref-name" href="#std-NonZeroU64-new">std.NonZeroU64.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1027" target="_blank" rel="noopener" title="std.NonZeroU64.new on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.NonZeroU64.new(v: u64) -> std.Option<std.NonZeroU64>
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// A checked divisor: the division below can't trap.
for d in [4u64, 0] {
    match std.NonZeroU64.new(d) {
        .Some(n) => std.sys.Stdio.write_out("100 / $d = ${100u64 / n}\n")?,
        .None => std.sys.Stdio.write_out("100 / $d: no divisor\n")?,
    }
}
```

</div>

<div class="ref-item" id="std-NonZeroU8"><a class="ref-name" href="#std-NonZeroU8">std.NonZeroU8</a><a class="ref-of" href="#of-std-NonZeroU8">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1010" target="_blank" rel="noopener" title="std.NonZeroU8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub type NonZeroU8 = u8 where self != 0
```

Non-zero and non-maximum unsigned integers; each reserves one value for `Option<T>`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let b: std.NonZeroU8 = 255
std.sys.Stdio.write_out("${b.to_u64()} ${std.NonZeroU8.check(1) is .Some(_)}\n")?
```

<div class="ref-members" id="of-std-NonZeroU8">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-NonZeroU8-new" data-of="std.NonZeroU8"><a class="ref-name" href="#std-NonZeroU8-new">std.NonZeroU8.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1021" target="_blank" rel="noopener" title="std.NonZeroU8.new on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.NonZeroU8.new(v: u8) -> std.Option<std.NonZeroU8>
```

Returns `.Some(v)` when `v != 0`, or `.None` when `v == 0`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for v in [0u8, 7] {
    match std.NonZeroU8.new(v) {
        .Some(n) => std.sys.Stdio.write_out("$v -> Some(${n.to_u64()})\n")?,
        .None => std.sys.Stdio.write_out("$v -> None\n")?,
    }
}
```

</div>


## Functions

<div class="ref-item" id="std-f16-black_box"><a class="ref-name" href="#std-f16-black_box">std.f16.black_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1375" target="_blank" rel="noopener" title="std.f16.black_box on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f16.black_box(x: f16) -> f16 = @intrinsic("black_box")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let h = std.f16.black_box(std.f16.from_bits(0x3e00))
std.sys.Stdio.write_out("${h.to_f64()}\n")?
```

<div class="ref-item" id="std-f16-from_bits"><a class="ref-name" href="#std-f16-from_bits">std.f16.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1294" target="_blank" rel="noopener" title="std.f16.from_bits on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f16.from_bits(x: u16) -> f16 = @intrinsic("bitcast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.f16.from_bits(0x3c00).to_f64()}\n")?
std.sys.Stdio.write_out("${std.f16.from_bits(0xc000).to_f64()}\n")?
```

<div class="ref-item" id="std-f16-to_bits"><a class="ref-name" href="#std-f16-to_bits">std.f16.to_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1293" target="_blank" rel="noopener" title="std.f16.to_bits on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f16.to_bits(x: f16) -> u16 = @intrinsic("bitcast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let h: f16 = 1.0
std.sys.Stdio.write_out("${h.to_bits()} ${h.to_bits() == 0x3c00}\n")?
```

<div class="ref-item" id="std-f16-to_f32"><a class="ref-name" href="#std-f16-to_f32">std.f16.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1241" target="_blank" rel="noopener" title="std.f16.to_f32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f16.to_f32(x: f16) -> f32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let h: f16 = 1.5
std.sys.Stdio.write_out("${h.to_f32()} ${std.f16.from_bits(0x7bff).to_f32()}\n")?
```

<div class="ref-item" id="std-f16-to_f64"><a class="ref-name" href="#std-f16-to_f64">std.f16.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1242" target="_blank" rel="noopener" title="std.f16.to_f64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f16.to_f64(x: f16) -> f64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let h: f16 = 0.1
std.sys.Stdio.write_out("${h.to_f64()}\n")?
std.sys.Stdio.write_out("${std.f16.from_bits(0x7bff).to_f64()}\n")?
```


## Methods

<p class="ref-owner" id="of-std-bool">std.bool</p>

<div class="ref-item" id="std-bool-black_box"><a class="ref-name" href="#std-bool-black_box">std.bool.black_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1378" target="_blank" rel="noopener" title="std.bool.black_box on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.bool.black_box(x: bool) -> bool = @intrinsic("black_box")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
if std.bool.black_box(true) {
    std.sys.Stdio.write_out("taken\n")?
}
```

<p class="ref-owner" id="of-std-f32">std.f32</p>

<div class="ref-item" id="std-f32-abs"><a class="ref-name" href="#std-f32-abs">std.f32.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1360" target="_blank" rel="noopener" title="std.f32.abs on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.abs(x: f32) -> f32 = @intrinsic("f32_abs")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: f32 = -1.0 / 0.0
std.sys.Stdio.write_out("${x.abs()} ${(-0.25f32).abs()}\n")?
```

<div class="ref-item" id="std-f32-black_box"><a class="ref-name" href="#std-f32-black_box">std.f32.black_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1376" target="_blank" rel="noopener" title="std.f32.black_box on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.black_box(x: f32) -> f32 = @intrinsic("black_box")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.f32.black_box(0.25)}\n")?
```

<div class="ref-item" id="std-f32-from_bits"><a class="ref-name" href="#std-f32-from_bits">std.f32.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1296" target="_blank" rel="noopener" title="std.f32.from_bits on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.from_bits(x: u32) -> f32 = @intrinsic("bitcast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.f32.from_bits(0x3f80_0000)}\n")?
std.sys.Stdio.write_out("${std.f32.from_bits(0x7fc0_0000)}\n")?
```

<div class="ref-item" id="std-f32-sqrt"><a class="ref-name" href="#std-f32-sqrt">std.f32.sqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1314" target="_blank" rel="noopener" title="std.f32.sqrt on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.sqrt(x: f32) -> f32 = @intrinsic("f32_sqrt")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let two: f32 = 2.0
std.sys.Stdio.write_out("${two.sqrt()}\n")?
```

<div class="ref-item" id="std-f32-to_bits"><a class="ref-name" href="#std-f32-to_bits">std.f32.to_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1295" target="_blank" rel="noopener" title="std.f32.to_bits on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_bits(x: f32) -> u32 = @intrinsic("bitcast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: f32 = 1.0
std.sys.Stdio.write_out("${x.to_bits()} ${x.to_bits() == 0x3f80_0000}\n")?
```

<div class="ref-item" id="std-f32-to_f16"><a class="ref-name" href="#std-f32-to_f16">std.f32.to_f16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1243" target="_blank" rel="noopener" title="std.f32.to_f16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_f16(x: f32) -> f16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let tiny: f32 = 1e-8
let one: f32 = 1.0
std.sys.Stdio.write_out("${tiny.to_f16().to_f32()} ${one.to_f16().to_bits()}\n")?
```

<div class="ref-item" id="std-f32-to_f64"><a class="ref-name" href="#std-f32-to_f64">std.f32.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1244" target="_blank" rel="noopener" title="std.f32.to_f64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_f64(x: f32) -> f64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// The f32 nearest 0.1, shown at f64 precision.
let x: f32 = 0.1
std.sys.Stdio.write_out("$x -> ${x.to_f64()}\n")?
```

<div class="ref-item" id="std-f32-to_i16"><a class="ref-name" href="#std-f32-to_i16">std.f32.to_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1238" target="_blank" rel="noopener" title="std.f32.to_i16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_i16(x: f32) -> i16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// An audio sample in -1..1 scaled to 16 bits; values past the range clamp.
for s in [0.5f32, -1.5] {
    std.sys.Stdio.write_out("$s -> ${(s * 32767.0).to_i16()}\n")?
}
```

<div class="ref-item" id="std-f32-to_i32"><a class="ref-name" href="#std-f32-to_i32">std.f32.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1239" target="_blank" rel="noopener" title="std.f32.to_i32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_i32(x: f32) -> i32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: f32 = 2.5
let b: f32 = -2.5
// Truncates toward zero, not to the nearest.
std.sys.Stdio.write_out("${a.to_i32()} ${b.to_i32()}\n")?
```

<div class="ref-item" id="std-f32-to_i32_sat"><a class="ref-name" href="#std-f32-to_i32_sat">std.f32.to_i32_sat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1276" target="_blank" rel="noopener" title="std.f32.to_i32_sat on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_i32_sat(x: f32) -> i32
```

Converts `x` to `i32` by truncating toward zero and saturating to `[std.i32.MIN, std.i32.MAX]`;
any NaN yields `0`. Matches [`std.f32.to_i32`](std-num.html#std-f32-to_i32), making saturation explicit at the call site.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: f32 = 3e9
std.sys.Stdio.write_out("${x.to_i32_sat()} ${(-x).to_i32_sat()}\n")?
```

<div class="ref-item" id="std-f32-to_i64"><a class="ref-name" href="#std-f32-to_i64">std.f32.to_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1240" target="_blank" rel="noopener" title="std.f32.to_i64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_i64(x: f32) -> i64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: f32 = -0.5
let b: f32 = -1.0 / 0.0
std.sys.Stdio.write_out("${a.to_i64()} ${b.to_i64()}\n")?
```

<div class="ref-item" id="std-f32-to_i8"><a class="ref-name" href="#std-f32-to_i8">std.f32.to_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1237" target="_blank" rel="noopener" title="std.f32.to_i8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_i8(x: f32) -> i8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: f32 = -3.99
std.sys.Stdio.write_out("${x.to_i8()}\n")?
```

<div class="ref-item" id="std-f32-to_u16"><a class="ref-name" href="#std-f32-to_u16">std.f32.to_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1234" target="_blank" rel="noopener" title="std.f32.to_u16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_u16(x: f32) -> u16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let hz: f32 = 440.7
std.sys.Stdio.write_out("${hz.to_u16()}\n")?
```

<div class="ref-item" id="std-f32-to_u32"><a class="ref-name" href="#std-f32-to_u32">std.f32.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1235" target="_blank" rel="noopener" title="std.f32.to_u32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_u32(x: f32) -> u32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let price: f32 = 255.5
std.sys.Stdio.write_out("${price.to_u32()}\n")?
std.sys.Stdio.write_out("NaN -> ${(0.0f32 / 0.0).to_u32()}\n")?
```

<div class="ref-item" id="std-f32-to_u32_sat"><a class="ref-name" href="#std-f32-to_u32_sat">std.f32.to_u32_sat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1281" target="_blank" rel="noopener" title="std.f32.to_u32_sat on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_u32_sat(x: f32) -> u32
```

Converts `x` to `u32` by truncating toward zero and saturating to `[0, std.u32.MAX]`;
negative values and any NaN yield `0`. Matches [`std.f32.to_u32`](std-num.html#std-f32-to_u32), making saturation explicit.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: f32 = -0.5
std.sys.Stdio.write_out("${x.to_u32_sat()} ${(0.0f32 / 0.0).to_u32_sat()}\n")?
```

<div class="ref-item" id="std-f32-to_u64"><a class="ref-name" href="#std-f32-to_u64">std.f32.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1236" target="_blank" rel="noopener" title="std.f32.to_u64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_u64(x: f32) -> u64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// 16777217 has no exact f32, so the literal is already 16777216.
let big: f32 = 16_777_217.0
let half: f32 = 0.5
std.sys.Stdio.write_out("${big.to_u64()} ${half.to_u64()}\n")?
```

<div class="ref-item" id="std-f32-to_u8"><a class="ref-name" href="#std-f32-to_u8">std.f32.to_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1233" target="_blank" rel="noopener" title="std.f32.to_u8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f32.to_u8(x: f32) -> u8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// A 0..1 brightness scaled to a byte.
let level: f32 = 0.5
std.sys.Stdio.write_out("${(level * 255.0).to_u8()}\n")?
```

<p class="ref-owner" id="of-std-f64">std.f64</p>

<div class="ref-item" id="std-f64-abs"><a class="ref-name" href="#std-f64-abs">std.f64.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1361" target="_blank" rel="noopener" title="std.f64.abs on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.abs(x: f64) -> f64 = @intrinsic("f64_abs")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for x in [-2.5f64, -0.0, std.f64.NAN] {
    std.sys.Stdio.write_out("$x -> ${x.abs()}\n")?
}
```

<div class="ref-item" id="std-f64-black_box"><a class="ref-name" href="#std-f64-black_box">std.f64.black_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1377" target="_blank" rel="noopener" title="std.f64.black_box on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.black_box(x: f64) -> f64 = @intrinsic("black_box")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x = std.f64.black_box(2.0)
std.sys.Stdio.write_out("${x.sqrt()}\n")?
```

<div class="ref-item" id="std-f64-from_bits"><a class="ref-name" href="#std-f64-from_bits">std.f64.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1298" target="_blank" rel="noopener" title="std.f64.from_bits on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.from_bits(x: u64) -> f64 = @intrinsic("bitcast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.f64.from_bits(0x4000_0000_0000_0000)}\n")?
std.sys.Stdio.write_out("${std.f64.from_bits(std.f64.INF)}\n")?
```

<div class="ref-item" id="std-f64-sqrt"><a class="ref-name" href="#std-f64-sqrt">std.f64.sqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1315" target="_blank" rel="noopener" title="std.f64.sqrt on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.sqrt(x: f64) -> f64 = @intrinsic("f64_sqrt")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let two: f64 = 2.0
let neg: f64 = -1.0
std.sys.Stdio.write_out("${two.sqrt()} ${neg.sqrt()}\n")?
```

<div class="ref-item" id="std-f64-to_bits"><a class="ref-name" href="#std-f64-to_bits">std.f64.to_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1297" target="_blank" rel="noopener" title="std.f64.to_bits on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_bits(x: f64) -> u64 = @intrinsic("bitcast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(1.0f64).to_bits()}\n")?
// -0.0 == 0.0, but the sign bit differs.
std.sys.Stdio.write_out("${(-0.0f64).to_bits() == std.f64.SIGN}\n")?
```

<div class="ref-item" id="std-f64-to_f16"><a class="ref-name" href="#std-f64-to_f16">std.f64.to_f16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1254" target="_blank" rel="noopener" title="std.f64.to_f16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_f16(x: f64) -> f16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for x in [0.1f64, 65504.0, 70000.0] {
    std.sys.Stdio.write_out("$x -> ${x.to_f16().to_f64()}\n")?
}
```

<div class="ref-item" id="std-f64-to_f32"><a class="ref-name" href="#std-f64-to_f32">std.f64.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1255" target="_blank" rel="noopener" title="std.f64.to_f32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_f32(x: f64) -> f32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for x in [std.f64.PI, 0.1, 1e40] {
    std.sys.Stdio.write_out("$x -> ${x.to_f32()}\n")?
}
```

<div class="ref-item" id="std-f64-to_i16"><a class="ref-name" href="#std-f64-to_i16">std.f64.to_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1251" target="_blank" rel="noopener" title="std.f64.to_i16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_i16(x: f64) -> i16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for x in [40000.0f64, -12.9] {
    std.sys.Stdio.write_out("$x -> ${x.to_i16()}\n")?
}
```

<div class="ref-item" id="std-f64-to_i32"><a class="ref-name" href="#std-f64-to_i32">std.f64.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1252" target="_blank" rel="noopener" title="std.f64.to_i32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_i32(x: f64) -> i32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for x in [-3.7f64, 3e9, -3e9, std.f64.NAN] {
    std.sys.Stdio.write_out("$x -> ${x.to_i32()}\n")?
}
```

<div class="ref-item" id="std-f64-to_i32_sat"><a class="ref-name" href="#std-f64-to_i32_sat">std.f64.to_i32_sat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1286" target="_blank" rel="noopener" title="std.f64.to_i32_sat on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_i32_sat(x: f64) -> i32
```

Converts `x` to `i32` by truncating toward zero and saturating to `[std.i32.MIN, std.i32.MAX]`;
any NaN yields `0`. Matches [`std.f64.to_i32`](std-num.html#std-f64-to_i32), making saturation explicit at the call site.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for x in [1e12f64, -1e12, -0.9, std.f64.NAN] {
    std.sys.Stdio.write_out("$x -> ${x.to_i32_sat()}\n")?
}
```

<div class="ref-item" id="std-f64-to_i64"><a class="ref-name" href="#std-f64-to_i64">std.f64.to_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1253" target="_blank" rel="noopener" title="std.f64.to_i64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_i64(x: f64) -> i64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for x in [-2.9f64, 1e300, std.f64.NAN] {
    std.sys.Stdio.write_out("$x -> ${x.to_i64()}\n")?
}
```

<div class="ref-item" id="std-f64-to_i8"><a class="ref-name" href="#std-f64-to_i8">std.f64.to_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1250" target="_blank" rel="noopener" title="std.f64.to_i8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_i8(x: f64) -> i8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for x in [-200.0f64, 99.99] {
    std.sys.Stdio.write_out("$x -> ${x.to_i8()}\n")?
}
```

<div class="ref-item" id="std-f64-to_u16"><a class="ref-name" href="#std-f64-to_u16">std.f64.to_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1247" target="_blank" rel="noopener" title="std.f64.to_u16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_u16(x: f64) -> u16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for x in [65535.9f64, 1e6, -3.0] {
    std.sys.Stdio.write_out("$x -> ${x.to_u16()}\n")?
}
```

<div class="ref-item" id="std-f64-to_u32"><a class="ref-name" href="#std-f64-to_u32">std.f64.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1248" target="_blank" rel="noopener" title="std.f64.to_u32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_u32(x: f64) -> u32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for x in [7.9f64, -1.5, 1e10] {
    std.sys.Stdio.write_out("$x -> ${x.to_u32()}\n")?
}
```

<div class="ref-item" id="std-f64-to_u32_sat"><a class="ref-name" href="#std-f64-to_u32_sat">std.f64.to_u32_sat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1291" target="_blank" rel="noopener" title="std.f64.to_u32_sat on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_u32_sat(x: f64) -> u32
```

Converts `x` to `u32` by truncating toward zero and saturating to `[0, std.u32.MAX]`;
negative values and any NaN yield `0`. Matches [`std.f64.to_u32`](std-num.html#std-f64-to_u32), making saturation explicit.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for x in [-1.0f64, 4.5e9, 12.7] {
    std.sys.Stdio.write_out("$x -> ${x.to_u32_sat()}\n")?
}
```

<div class="ref-item" id="std-f64-to_u64"><a class="ref-name" href="#std-f64-to_u64">std.f64.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1249" target="_blank" rel="noopener" title="std.f64.to_u64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_u64(x: f64) -> u64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// Truncates toward zero and saturates; NaN gives 0.
for x in [3.99f64, -2.5, 1e20, std.f64.NAN] {
    std.sys.Stdio.write_out("$x -> ${x.to_u64()}\n")?
}
```

<div class="ref-item" id="std-f64-to_u8"><a class="ref-name" href="#std-f64-to_u8">std.f64.to_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1246" target="_blank" rel="noopener" title="std.f64.to_u8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.f64.to_u8(x: f64) -> u8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
for x in [127.9f64, 300.0, -5.0] {
    std.sys.Stdio.write_out("$x -> ${x.to_u8()}\n")?
}
```

<p class="ref-owner" id="of-std-i16">std.i16</p>

<div class="ref-item" id="std-i16-abs"><a class="ref-name" href="#std-i16-abs">std.i16.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1363" target="_blank" rel="noopener" title="std.i16.abs on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.abs(x: i16) -> i16
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i16.abs(-32767)}\n")?
```

<div class="ref-item" id="std-i16-black_box"><a class="ref-name" href="#std-i16-black_box">std.i16.black_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1372" target="_blank" rel="noopener" title="std.i16.black_box on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.black_box(x: i16) -> i16 = @intrinsic("black_box")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i16.black_box(300) * 2}\n")?
```

<div class="ref-item" id="std-i16-checked_add"><a class="ref-name" href="#std-i16-checked_add">std.i16.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L706" target="_blank" rel="noopener" title="std.i16.checked_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.checked_add(a: i16, b: i16) -> i16 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i16 = 32000
try { let _ = x.checked_add(800)? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-i16-checked_div"><a class="ref-name" href="#std-i16-checked_div">std.i16.checked_div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1111" target="_blank" rel="noopener" title="std.i16.checked_div on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.checked_div(a: i16, b: i16) -> i16 fails { std.DivByZero, std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try { let _ = std.i16.MIN.checked_div(-1)? } catch {
    std.DivByZero {} => std.sys.Stdio.write_out("DivByZero\n")?,
    std.Overflow {} => std.sys.Stdio.write_out("MIN / -1: Overflow\n")?,
}
```

<div class="ref-item" id="std-i16-checked_mul"><a class="ref-name" href="#std-i16-checked_mul">std.i16.checked_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L718" target="_blank" rel="noopener" title="std.i16.checked_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.checked_mul(a: i16, b: i16) -> i16 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i16 = 200
try { let _ = x.checked_mul(200)? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-i16-checked_neg"><a class="ref-name" href="#std-i16-checked_neg">std.i16.checked_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1121" target="_blank" rel="noopener" title="std.i16.checked_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.checked_neg(a: i16) -> i16 fails { std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try { let _ = std.i16.MIN.checked_neg()? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-i16-checked_rem"><a class="ref-name" href="#std-i16-checked_rem">std.i16.checked_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1116" target="_blank" rel="noopener" title="std.i16.checked_rem on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.checked_rem(a: i16, b: i16) -> i16 fails { std.DivByZero, std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i16 = -32768
try { let _ = x.checked_rem(-1)? } catch {
    std.DivByZero {} => std.sys.Stdio.write_out("DivByZero\n")?,
    std.Overflow {} => std.sys.Stdio.write_out("MIN % -1: Overflow\n")?,
}
```

<div class="ref-item" id="std-i16-checked_sub"><a class="ref-name" href="#std-i16-checked_sub">std.i16.checked_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L712" target="_blank" rel="noopener" title="std.i16.checked_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.checked_sub(a: i16, b: i16) -> i16 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i16 = -32768
try { let _ = x.checked_sub(1)? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-i16-saturating_add"><a class="ref-name" href="#std-i16-saturating_add">std.i16.saturating_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L849" target="_blank" rel="noopener" title="std.i16.saturating_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.saturating_add(lhs: i16, rhs: i16) -> i16
```

`lhs + rhs`, clamped to the range of `i16`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i16 = -30000
std.sys.Stdio.write_out("${x.saturating_add(-10000)}\n")?
```

<div class="ref-item" id="std-i16-saturating_mul"><a class="ref-name" href="#std-i16-saturating_mul">std.i16.saturating_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L862" target="_blank" rel="noopener" title="std.i16.saturating_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.saturating_mul(lhs: i16, rhs: i16) -> i16
```

`lhs * rhs`, clamped to the range of `i16`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i16 = -300
std.sys.Stdio.write_out("${x.saturating_mul(300)}\n")?
```

<div class="ref-item" id="std-i16-to_f32"><a class="ref-name" href="#std-i16-to_f32">std.i16.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1210" target="_blank" rel="noopener" title="std.i16.to_f32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.to_f32(x: i16) -> f32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let sample: i16 = 8192
std.sys.Stdio.write_out("${sample.to_f32() / 32768.0}\n")?
```

<div class="ref-item" id="std-i16-to_f64"><a class="ref-name" href="#std-i16-to_f64">std.i16.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1211" target="_blank" rel="noopener" title="std.i16.to_f64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.to_f64(x: i16) -> f64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let sample: i16 = -16384
std.sys.Stdio.write_out("${sample.to_f64() / 32768.0}\n")?
```

<div class="ref-item" id="std-i16-to_i32"><a class="ref-name" href="#std-i16-to_i32">std.i16.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1208" target="_blank" rel="noopener" title="std.i16.to_i32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.to_i32(x: i16) -> i32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i16.MIN.to_i32() * 2}\n")?
```

<div class="ref-item" id="std-i16-to_i64"><a class="ref-name" href="#std-i16-to_i64">std.i16.to_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1209" target="_blank" rel="noopener" title="std.i16.to_i64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.to_i64(x: i16) -> i64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let t: i16 = -300
std.sys.Stdio.write_out("${t.to_i64()}\n")?
```

<div class="ref-item" id="std-i16-to_i8"><a class="ref-name" href="#std-i16-to_i8">std.i16.to_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1207" target="_blank" rel="noopener" title="std.i16.to_i8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.to_i8(x: i16) -> i8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-200i16).to_i8()}\n")?
```

<div class="ref-item" id="std-i16-to_u16"><a class="ref-name" href="#std-i16-to_u16">std.i16.to_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1204" target="_blank" rel="noopener" title="std.i16.to_u16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.to_u16(x: i16) -> u16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i16.MIN.to_u16()}\n")?
```

<div class="ref-item" id="std-i16-to_u32"><a class="ref-name" href="#std-i16-to_u32">std.i16.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1205" target="_blank" rel="noopener" title="std.i16.to_u32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.to_u32(x: i16) -> u32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i16.MIN.to_u32()}\n")?
```

<div class="ref-item" id="std-i16-to_u64"><a class="ref-name" href="#std-i16-to_u64">std.i16.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1206" target="_blank" rel="noopener" title="std.i16.to_u64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.to_u64(x: i16) -> u64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i16 = 1000
let y: i16 = -1000
std.sys.Stdio.write_out("${x.to_u64()} ${y.to_u64()}\n")?
```

<div class="ref-item" id="std-i16-to_u8"><a class="ref-name" href="#std-i16-to_u8">std.i16.to_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1203" target="_blank" rel="noopener" title="std.i16.to_u8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.to_u8(x: i16) -> u8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-56i16).to_u8()}\n")?
```

<div class="ref-item" id="std-i16-wrapping_add"><a class="ref-name" href="#std-i16-wrapping_add">std.i16.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L554" target="_blank" rel="noopener" title="std.i16.wrapping_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.wrapping_add(lhs: i16, rhs: i16) -> i16 = @intrinsic("wrapping_add")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i16 = 32767
std.sys.Stdio.write_out("${x.wrapping_add(10)}\n")?
```

<div class="ref-item" id="std-i16-wrapping_mul"><a class="ref-name" href="#std-i16-wrapping_mul">std.i16.wrapping_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L572" target="_blank" rel="noopener" title="std.i16.wrapping_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.wrapping_mul(lhs: i16, rhs: i16) -> i16 = @intrinsic("wrapping_mul")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: i16 = -200
std.sys.Stdio.write_out("${a.wrapping_mul(200)}\n")?
```

<div class="ref-item" id="std-i16-wrapping_neg"><a class="ref-name" href="#std-i16-wrapping_neg">std.i16.wrapping_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L598" target="_blank" rel="noopener" title="std.i16.wrapping_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.wrapping_neg(x: i16) -> i16
```

Wrapping negation modulo `2^16` (`0i16.wrapping_sub(x)`): `0` yields `0` and `std.i16.MIN` wraps to `std.i16.MIN`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i16 = 32767
std.sys.Stdio.write_out("${x.wrapping_neg()}\n")?
```

<div class="ref-item" id="std-i16-wrapping_sub"><a class="ref-name" href="#std-i16-wrapping_sub">std.i16.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L563" target="_blank" rel="noopener" title="std.i16.wrapping_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i16.wrapping_sub(lhs: i16, rhs: i16) -> i16 = @intrinsic("wrapping_sub")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i16 = -32000
std.sys.Stdio.write_out("${x.wrapping_sub(1000)}\n")?
```

<p class="ref-owner" id="of-std-i32">std.i32</p>

<div class="ref-item" id="std-i32-abs"><a class="ref-name" href="#std-i32-abs">std.i32.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1364" target="_blank" rel="noopener" title="std.i32.abs on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.abs(x: i32) -> i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let delta: i32 = -2_000_000_000
std.sys.Stdio.write_out("${delta.abs()}\n")?
```

<div class="ref-item" id="std-i32-black_box"><a class="ref-name" href="#std-i32-black_box">std.i32.black_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1373" target="_blank" rel="noopener" title="std.i32.black_box on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.black_box(x: i32) -> i32 = @intrinsic("black_box")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i32.black_box(std.i32.MIN)}\n")?
```

<div class="ref-item" id="std-i32-cast_unsigned"><a class="ref-name" href="#std-i32-cast_unsigned">std.i32.cast_unsigned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1263" target="_blank" rel="noopener" title="std.i32.cast_unsigned on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.cast_unsigned(x: i32) -> u32
```

Reinterprets the 32 bits of `x` as an unsigned `u32` without changing width.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-1i32).cast_unsigned()} ${std.i32.MIN.cast_unsigned()}\n")?
```

<div class="ref-item" id="std-i32-checked_add"><a class="ref-name" href="#std-i32-checked_add">std.i32.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L725" target="_blank" rel="noopener" title="std.i32.checked_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.checked_add(a: i32, b: i32) -> i32 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i32 = 7
std.sys.Stdio.write_out("${x.checked_add(-10)?}\n")?
```

<div class="ref-item" id="std-i32-checked_div"><a class="ref-name" href="#std-i32-checked_div">std.i32.checked_div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1125" target="_blank" rel="noopener" title="std.i32.checked_div on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.checked_div(a: i32, b: i32) -> i32 fails { std.DivByZero, std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i32 = -100
std.sys.Stdio.write_out("${x.checked_div(-3)?}\n")?
```

<div class="ref-item" id="std-i32-checked_mul"><a class="ref-name" href="#std-i32-checked_mul">std.i32.checked_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L737" target="_blank" rel="noopener" title="std.i32.checked_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.checked_mul(a: i32, b: i32) -> i32 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i32 = -46_340
std.sys.Stdio.write_out("${x.checked_mul(46_340)?}\n")?
```

<div class="ref-item" id="std-i32-checked_neg"><a class="ref-name" href="#std-i32-checked_neg">std.i32.checked_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1135" target="_blank" rel="noopener" title="std.i32.checked_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.checked_neg(a: i32) -> i32 fails { std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i32 = -5
std.sys.Stdio.write_out("${x.checked_neg()?}\n")?
```

<div class="ref-item" id="std-i32-checked_rem"><a class="ref-name" href="#std-i32-checked_rem">std.i32.checked_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1130" target="_blank" rel="noopener" title="std.i32.checked_rem on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.checked_rem(a: i32, b: i32) -> i32 fails { std.DivByZero, std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try { let _ = (-1i32).checked_rem(0)? } catch {
    std.DivByZero {} => std.sys.Stdio.write_out("-1 % 0: DivByZero\n")?,
    std.Overflow {} => std.sys.Stdio.write_out("Overflow\n")?,
}
```

<div class="ref-item" id="std-i32-checked_sub"><a class="ref-name" href="#std-i32-checked_sub">std.i32.checked_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L731" target="_blank" rel="noopener" title="std.i32.checked_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.checked_sub(a: i32, b: i32) -> i32 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i32 = 0
std.sys.Stdio.write_out("${x.checked_sub(std.i32.MAX)?}\n")?
try { let _ = (-2i32).checked_sub(std.i32.MAX)? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-i32-saturating_add"><a class="ref-name" href="#std-i32-saturating_add">std.i32.saturating_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L875" target="_blank" rel="noopener" title="std.i32.saturating_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.saturating_add(lhs: i32, rhs: i32) -> i32
```

`lhs + rhs`, clamped to the range of `i32`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i32 = 2_000_000_000
std.sys.Stdio.write_out("${x.saturating_add(x)}\n")?
```

<div class="ref-item" id="std-i32-saturating_mul"><a class="ref-name" href="#std-i32-saturating_mul">std.i32.saturating_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L888" target="_blank" rel="noopener" title="std.i32.saturating_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.saturating_mul(lhs: i32, rhs: i32) -> i32
```

`lhs * rhs`, clamped to the range of `i32`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i32 = 100_000
std.sys.Stdio.write_out("${x.saturating_mul(100_000)}\n")?
```

<div class="ref-item" id="std-i32-saturating_sub"><a class="ref-name" href="#std-i32-saturating_sub">std.i32.saturating_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L940" target="_blank" rel="noopener" title="std.i32.saturating_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.saturating_sub(lhs: i32, rhs: i32) -> i32
```

`lhs - rhs`, clamped to the range of `i32`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i32 = -2_000_000_000
std.sys.Stdio.write_out("${x.saturating_sub(2_000_000_000)}\n")?
```

<div class="ref-item" id="std-i32-to_f32"><a class="ref-name" href="#std-i32-to_f32">std.i32.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1220" target="_blank" rel="noopener" title="std.i32.to_f32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.to_f32(x: i32) -> f32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-16_777_217i32).to_f32()}\n")?
```

<div class="ref-item" id="std-i32-to_f64"><a class="ref-name" href="#std-i32-to_f64">std.i32.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1221" target="_blank" rel="noopener" title="std.i32.to_f64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.to_f64(x: i32) -> f64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let scores: [i32; 4] = [3, 4, 4, 5]
let total: i32 = 0
for s in scores {
    total = total + s
}
std.sys.Stdio.write_out("mean ${total.to_f64() / 4.0}\n")?
```

<div class="ref-item" id="std-i32-to_i16"><a class="ref-name" href="#std-i32-to_i16">std.i32.to_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1218" target="_blank" rel="noopener" title="std.i32.to_i16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.to_i16(x: i32) -> i16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${100_000i32.to_i16()}\n")?
```

<div class="ref-item" id="std-i32-to_i64"><a class="ref-name" href="#std-i32-to_i64">std.i32.to_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1219" target="_blank" rel="noopener" title="std.i32.to_i64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.to_i64(x: i32) -> i64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// In i32, MIN - 1 would trap.
std.sys.Stdio.write_out("${std.i32.MIN.to_i64() - 1}\n")?
```

<div class="ref-item" id="std-i32-to_i8"><a class="ref-name" href="#std-i32-to_i8">std.i32.to_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1217" target="_blank" rel="noopener" title="std.i32.to_i8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.to_i8(x: i32) -> i8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${300i32.to_i8()}\n")?
```

<div class="ref-item" id="std-i32-to_u16"><a class="ref-name" href="#std-i32-to_u16">std.i32.to_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1214" target="_blank" rel="noopener" title="std.i32.to_u16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.to_u16(x: i32) -> u16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${443i32.to_u16()} ${(-443i32).to_u16()}\n")?
```

<div class="ref-item" id="std-i32-to_u32"><a class="ref-name" href="#std-i32-to_u32">std.i32.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1215" target="_blank" rel="noopener" title="std.i32.to_u32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.to_u32(x: i32) -> u32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-2i32).to_u32()} ${7i32.to_u32()}\n")?
```

<div class="ref-item" id="std-i32-to_u64"><a class="ref-name" href="#std-i32-to_u64">std.i32.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1216" target="_blank" rel="noopener" title="std.i32.to_u64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.to_u64(x: i32) -> u64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i32.MAX.to_u64()}\n")?
std.sys.Stdio.write_out("${std.i32.MIN.to_u64()}\n")?
```

<div class="ref-item" id="std-i32-to_u8"><a class="ref-name" href="#std-i32-to_u8">std.i32.to_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1213" target="_blank" rel="noopener" title="std.i32.to_u8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.to_u8(x: i32) -> u8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let shift: i32 = 2
let c = (97 + shift).to_u8()
std.sys.Stdio.write_out("$c is '${std.text.from_scalar(c.to_u32())}'\n")?
```

<div class="ref-item" id="std-i32-unsigned_abs"><a class="ref-name" href="#std-i32-unsigned_abs">std.i32.unsigned_abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L967" target="_blank" rel="noopener" title="std.i32.unsigned_abs on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.unsigned_abs(x: i32) -> u32
```

The magnitude of `x`, the most negative i32 exact: i32.MIN's is 2^31.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i32.MIN.unsigned_abs()} ${(-9i32).unsigned_abs()}\n")?
```

<div class="ref-item" id="std-i32-wrapping_add"><a class="ref-name" href="#std-i32-wrapping_add">std.i32.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L555" target="_blank" rel="noopener" title="std.i32.wrapping_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.wrapping_add(lhs: i32, rhs: i32) -> i32 = @intrinsic("wrapping_add")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i32.MIN.wrapping_add(-1)}\n")?
```

<div class="ref-item" id="std-i32-wrapping_mul"><a class="ref-name" href="#std-i32-wrapping_mul">std.i32.wrapping_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L573" target="_blank" rel="noopener" title="std.i32.wrapping_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.wrapping_mul(lhs: i32, rhs: i32) -> i32 = @intrinsic("wrapping_mul")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: i32 = 46_341
std.sys.Stdio.write_out("${a.wrapping_mul(a)}\n")?
```

<div class="ref-item" id="std-i32-wrapping_neg"><a class="ref-name" href="#std-i32-wrapping_neg">std.i32.wrapping_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L602" target="_blank" rel="noopener" title="std.i32.wrapping_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.wrapping_neg(x: i32) -> i32
```

Wrapping negation modulo `2^32` (`0i32.wrapping_sub(x)`): `0` yields `0` and `std.i32.MIN` wraps to `std.i32.MIN`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i32.MIN.wrapping_neg()}\n")?
```

<div class="ref-item" id="std-i32-wrapping_sub"><a class="ref-name" href="#std-i32-wrapping_sub">std.i32.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L564" target="_blank" rel="noopener" title="std.i32.wrapping_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i32.wrapping_sub(lhs: i32, rhs: i32) -> i32 = @intrinsic("wrapping_sub")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i32 = 0
std.sys.Stdio.write_out("${x.wrapping_sub(std.i32.MIN)}\n")?
```

<p class="ref-owner" id="of-std-i64">std.i64</p>

<div class="ref-item" id="std-i64-abs"><a class="ref-name" href="#std-i64-abs">std.i64.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1365" target="_blank" rel="noopener" title="std.i64.abs on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.abs(x: i64) -> i64
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let from: i64 = 120
let to: i64 = 45
std.sys.Stdio.write_out("distance ${(to - from).abs()}\n")?
```

<div class="ref-item" id="std-i64-black_box"><a class="ref-name" href="#std-i64-black_box">std.i64.black_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1374" target="_blank" rel="noopener" title="std.i64.black_box on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.black_box(x: i64) -> i64 = @intrinsic("black_box")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x = std.i64.black_box(-42)
std.sys.Stdio.write_out("${x.abs()}\n")?
```

<div class="ref-item" id="std-i64-cast_unsigned"><a class="ref-name" href="#std-i64-cast_unsigned">std.i64.cast_unsigned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1271" target="_blank" rel="noopener" title="std.i64.cast_unsigned on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.cast_unsigned(x: i64) -> u64
```

Reinterprets the 64 bits of `x` as an unsigned `u64` without changing width.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-1i64).cast_unsigned()}\n")?
```

<div class="ref-item" id="std-i64-checked_add"><a class="ref-name" href="#std-i64-checked_add">std.i64.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L744" target="_blank" rel="noopener" title="std.i64.checked_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.checked_add(a: i64, b: i64) -> i64 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try { let _ = std.i64.MAX.checked_add(1)? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-i64-checked_div"><a class="ref-name" href="#std-i64-checked_div">std.i64.checked_div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1139" target="_blank" rel="noopener" title="std.i64.checked_div on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.checked_div(a: i64, b: i64) -> i64 fails { std.DivByZero, std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try { let _ = (-9i64).checked_div(0)? } catch {
    std.DivByZero {} => std.sys.Stdio.write_out("-9 / 0: DivByZero\n")?,
    std.Overflow {} => std.sys.Stdio.write_out("Overflow\n")?,
}
```

<div class="ref-item" id="std-i64-checked_mul"><a class="ref-name" href="#std-i64-checked_mul">std.i64.checked_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L756" target="_blank" rel="noopener" title="std.i64.checked_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.checked_mul(a: i64, b: i64) -> i64 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try { let _ = std.i64.MIN.checked_mul(-1)? } catch { e => std.sys.Stdio.write_out("MIN * -1: $e\n")? }
```

<div class="ref-item" id="std-i64-checked_neg"><a class="ref-name" href="#std-i64-checked_neg">std.i64.checked_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1149" target="_blank" rel="noopener" title="std.i64.checked_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.checked_neg(a: i64) -> i64 fails { std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try { let _ = std.i64.MIN.checked_neg()? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-i64-checked_rem"><a class="ref-name" href="#std-i64-checked_rem">std.i64.checked_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1144" target="_blank" rel="noopener" title="std.i64.checked_rem on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.checked_rem(a: i64, b: i64) -> i64 fails { std.DivByZero, std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: i64 = 17
std.sys.Stdio.write_out("${x.checked_rem(-5)?}\n")?
```

<div class="ref-item" id="std-i64-checked_sub"><a class="ref-name" href="#std-i64-checked_sub">std.i64.checked_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L750" target="_blank" rel="noopener" title="std.i64.checked_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.checked_sub(a: i64, b: i64) -> i64 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try { let _ = std.i64.MIN.checked_sub(1)? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-i64-div_floor"><a class="ref-name" href="#std-i64-div_floor">std.i64.div_floor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L978" target="_blank" rel="noopener" title="std.i64.div_floor on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.div_floor(a: i64, b: i64) -> i64
```

Division rounding down, where plain `/` truncates toward zero: `div_floor(-1, 2)` is -1.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// Plain / truncates toward zero; div_floor rounds down.
std.sys.Stdio.write_out("${-7i64 / 2} vs ${std.i64.div_floor(-7, 2)}\n")?
std.sys.Stdio.write_out("${std.i64.div_floor(7, -2)} ${std.i64.div_floor(7, 2)}\n")?
```

<div class="ref-item" id="std-i64-rem_floor"><a class="ref-name" href="#std-i64-rem_floor">std.i64.rem_floor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L984" target="_blank" rel="noopener" title="std.i64.rem_floor on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.rem_floor(a: i64, b: i64) -> i64
```

The remainder `div_floor` leaves, with the sign of `b`: `rem_floor(-1, 2)` is 1.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// The remainder takes the divisor's sign, so it suits wrapping an index.
std.sys.Stdio.write_out("${-7i64 % 3} vs ${std.i64.rem_floor(-7, 3)}\n")?
std.sys.Stdio.write_out("${std.i64.rem_floor(7, -3)}\n")?
```

<div class="ref-item" id="std-i64-saturating_add"><a class="ref-name" href="#std-i64-saturating_add">std.i64.saturating_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L901" target="_blank" rel="noopener" title="std.i64.saturating_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.saturating_add(lhs: i64, rhs: i64) -> i64
```

`lhs + rhs`, clamped to the range of `i64`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i64.MIN.saturating_add(-1) == std.i64.MIN}\n")?
```

<div class="ref-item" id="std-i64-saturating_mul"><a class="ref-name" href="#std-i64-saturating_mul">std.i64.saturating_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L914" target="_blank" rel="noopener" title="std.i64.saturating_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.saturating_mul(lhs: i64, rhs: i64) -> i64
```

`lhs * rhs`, clamped to the range of `i64`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i64.MAX.saturating_mul(-2) == std.i64.MIN}\n")?
```

<div class="ref-item" id="std-i64-saturating_sub"><a class="ref-name" href="#std-i64-saturating_sub">std.i64.saturating_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L953" target="_blank" rel="noopener" title="std.i64.saturating_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.saturating_sub(lhs: i64, rhs: i64) -> i64
```

`lhs - rhs`, clamped to the range of `i64`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i64.MIN.saturating_sub(1) == std.i64.MIN}\n")?
std.sys.Stdio.write_out("${std.i64.saturating_sub(0, std.i64.MIN) == std.i64.MAX}\n")?
```

<div class="ref-item" id="std-i64-to_f32"><a class="ref-name" href="#std-i64-to_f32">std.i64.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1230" target="_blank" rel="noopener" title="std.i64.to_f32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.to_f32(x: i64) -> f32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let n: i64 = 1_000_000_007
std.sys.Stdio.write_out("${n.to_f32()}\n")?
```

<div class="ref-item" id="std-i64-to_f64"><a class="ref-name" href="#std-i64-to_f64">std.i64.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1231" target="_blank" rel="noopener" title="std.i64.to_f64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.to_f64(x: i64) -> f64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i64.MAX.to_f64()}\n")?
```

<div class="ref-item" id="std-i64-to_i16"><a class="ref-name" href="#std-i64-to_i16">std.i64.to_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1228" target="_blank" rel="noopener" title="std.i64.to_i16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.to_i16(x: i64) -> i16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: i64 = -40000
std.sys.Stdio.write_out("${a.to_i16()}\n")?
```

<div class="ref-item" id="std-i64-to_i32"><a class="ref-name" href="#std-i64-to_i32">std.i64.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1229" target="_blank" rel="noopener" title="std.i64.to_i32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.to_i32(x: i64) -> i32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: i64 = 5_000_000_000
let b: i64 = -7
std.sys.Stdio.write_out("${a.to_i32()} ${b.to_i32()}\n")?
```

<div class="ref-item" id="std-i64-to_i8"><a class="ref-name" href="#std-i64-to_i8">std.i64.to_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1227" target="_blank" rel="noopener" title="std.i64.to_i8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.to_i8(x: i64) -> i8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: i64 = -129
std.sys.Stdio.write_out("${a.to_i8()}\n")?
```

<div class="ref-item" id="std-i64-to_u16"><a class="ref-name" href="#std-i64-to_u16">std.i64.to_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1224" target="_blank" rel="noopener" title="std.i64.to_u16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.to_u16(x: i64) -> u16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let port: i64 = 8080
let bad: i64 = -1
std.sys.Stdio.write_out("${port.to_u16()} ${bad.to_u16()}\n")?
```

<div class="ref-item" id="std-i64-to_u32"><a class="ref-name" href="#std-i64-to_u32">std.i64.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1225" target="_blank" rel="noopener" title="std.i64.to_u32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.to_u32(x: i64) -> u32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: i64 = -1
let b: i64 = 0x1_0000_0001
std.sys.Stdio.write_out("${a.to_u32()} ${b.to_u32()}\n")?
```

<div class="ref-item" id="std-i64-to_u64"><a class="ref-name" href="#std-i64-to_u64">std.i64.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1226" target="_blank" rel="noopener" title="std.i64.to_u64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.to_u64(x: i64) -> u64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let small: i64 = 42
let neg: i64 = -2
std.sys.Stdio.write_out("${small.to_u64()}\n")?
std.sys.Stdio.write_out("${neg.to_u64()}\n")?
```

<div class="ref-item" id="std-i64-to_u8"><a class="ref-name" href="#std-i64-to_u8">std.i64.to_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1223" target="_blank" rel="noopener" title="std.i64.to_u8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.to_u8(x: i64) -> u8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: i64 = -1
let b: i64 = 1000
std.sys.Stdio.write_out("${a.to_u8()} ${b.to_u8()}\n")?
```

<div class="ref-item" id="std-i64-unsigned_abs"><a class="ref-name" href="#std-i64-unsigned_abs">std.i64.unsigned_abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L973" target="_blank" rel="noopener" title="std.i64.unsigned_abs on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.unsigned_abs(x: i64) -> u64
```

The magnitude of `x`, the most negative i64 exact: i64.MIN's is 2^63.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// abs() on MIN would trap; unsigned_abs fits it in a u64.
std.sys.Stdio.write_out("${std.i64.MIN.unsigned_abs()}\n")?
std.sys.Stdio.write_out("${(-5i64).unsigned_abs()}\n")?
```

<div class="ref-item" id="std-i64-wrapping_add"><a class="ref-name" href="#std-i64-wrapping_add">std.i64.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L556" target="_blank" rel="noopener" title="std.i64.wrapping_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.wrapping_add(lhs: i64, rhs: i64) -> i64 = @intrinsic("wrapping_add")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i64.MAX.wrapping_add(1) == std.i64.MIN}\n")?
```

<div class="ref-item" id="std-i64-wrapping_mul"><a class="ref-name" href="#std-i64-wrapping_mul">std.i64.wrapping_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L574" target="_blank" rel="noopener" title="std.i64.wrapping_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.wrapping_mul(lhs: i64, rhs: i64) -> i64 = @intrinsic("wrapping_mul")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i64.MAX.wrapping_mul(2)}\n")?
```

<div class="ref-item" id="std-i64-wrapping_neg"><a class="ref-name" href="#std-i64-wrapping_neg">std.i64.wrapping_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L606" target="_blank" rel="noopener" title="std.i64.wrapping_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.wrapping_neg(x: i64) -> i64
```

Wrapping negation modulo `2^64` (`0i64.wrapping_sub(x)`): `0` yields `0` and `std.i64.MIN` wraps to `std.i64.MIN`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-42i64).wrapping_neg()}\n")?
```

<div class="ref-item" id="std-i64-wrapping_sub"><a class="ref-name" href="#std-i64-wrapping_sub">std.i64.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L565" target="_blank" rel="noopener" title="std.i64.wrapping_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i64.wrapping_sub(lhs: i64, rhs: i64) -> i64 = @intrinsic("wrapping_sub")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i64.MIN.wrapping_sub(1) == std.i64.MAX}\n")?
```

<p class="ref-owner" id="of-std-i8">std.i8</p>

<div class="ref-item" id="std-i8-abs"><a class="ref-name" href="#std-i8-abs">std.i8.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1362" target="_blank" rel="noopener" title="std.i8.abs on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.abs(x: i8) -> i8
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-127i8).abs()}\n")?
// std.i8.MIN.abs() traps: 128 doesn't fit in i8.
```

<div class="ref-item" id="std-i8-black_box"><a class="ref-name" href="#std-i8-black_box">std.i8.black_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1371" target="_blank" rel="noopener" title="std.i8.black_box on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.black_box(x: i8) -> i8 = @intrinsic("black_box")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i8.black_box(-7)}\n")?
```

<div class="ref-item" id="std-i8-checked_add"><a class="ref-name" href="#std-i8-checked_add">std.i8.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L687" target="_blank" rel="noopener" title="std.i8.checked_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.checked_add(a: i8, b: i8) -> i8 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-100i8).checked_add(-28)?}\n")?
try { let _ = (-100i8).checked_add(-29)? } catch { e => std.sys.Stdio.write_out("-100 + -29: $e\n")? }
```

<div class="ref-item" id="std-i8-checked_div"><a class="ref-name" href="#std-i8-checked_div">std.i8.checked_div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1097" target="_blank" rel="noopener" title="std.i8.checked_div on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.checked_div(a: i8, b: i8) -> i8 fails { std.DivByZero, std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// MIN / -1 is 128, which i8 can't hold.
std.sys.Stdio.write_out("${(-7i8).checked_div(2)?}\n")?
try { let _ = std.i8.MIN.checked_div(-1)? } catch {
    std.DivByZero {} => std.sys.Stdio.write_out("DivByZero\n")?,
    std.Overflow {} => std.sys.Stdio.write_out("MIN / -1: Overflow\n")?,
}
```

<div class="ref-item" id="std-i8-checked_mul"><a class="ref-name" href="#std-i8-checked_mul">std.i8.checked_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L699" target="_blank" rel="noopener" title="std.i8.checked_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.checked_mul(a: i8, b: i8) -> i8 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// -128 fits in i8, +128 does not.
std.sys.Stdio.write_out("${(-64i8).checked_mul(2)?}\n")?
try { let _ = 64i8.checked_mul(2)? } catch { e => std.sys.Stdio.write_out("64 * 2: $e\n")? }
```

<div class="ref-item" id="std-i8-checked_neg"><a class="ref-name" href="#std-i8-checked_neg">std.i8.checked_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1107" target="_blank" rel="noopener" title="std.i8.checked_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.checked_neg(a: i8) -> i8 fails { std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i8.MAX.checked_neg()?}\n")?
try { let _ = std.i8.MIN.checked_neg()? } catch { e => std.sys.Stdio.write_out("-MIN: $e\n")? }
```

<div class="ref-item" id="std-i8-checked_rem"><a class="ref-name" href="#std-i8-checked_rem">std.i8.checked_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1102" target="_blank" rel="noopener" title="std.i8.checked_rem on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.checked_rem(a: i8, b: i8) -> i8 fails { std.DivByZero, std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// The result takes the sign of the dividend.
std.sys.Stdio.write_out("${(-7i8).checked_rem(3)?}\n")?
try { let _ = std.i8.MIN.checked_rem(-1)? } catch {
    std.DivByZero {} => std.sys.Stdio.write_out("DivByZero\n")?,
    std.Overflow {} => std.sys.Stdio.write_out("MIN % -1: Overflow\n")?,
}
```

<div class="ref-item" id="std-i8-checked_sub"><a class="ref-name" href="#std-i8-checked_sub">std.i8.checked_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L693" target="_blank" rel="noopener" title="std.i8.checked_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.checked_sub(a: i8, b: i8) -> i8 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-1i8).checked_sub(127)?}\n")?
try { let _ = (-2i8).checked_sub(127)? } catch { e => std.sys.Stdio.write_out("-2 - 127: $e\n")? }
```

<div class="ref-item" id="std-i8-saturating_add"><a class="ref-name" href="#std-i8-saturating_add">std.i8.saturating_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L823" target="_blank" rel="noopener" title="std.i8.saturating_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.saturating_add(lhs: i8, rhs: i8) -> i8
```

`lhs + rhs`, clamped to the range of `i8`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-100i8).saturating_add(-100)} ${100i8.saturating_add(100)}\n")?
```

<div class="ref-item" id="std-i8-saturating_mul"><a class="ref-name" href="#std-i8-saturating_mul">std.i8.saturating_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L836" target="_blank" rel="noopener" title="std.i8.saturating_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.saturating_mul(lhs: i8, rhs: i8) -> i8
```

`lhs * rhs`, clamped to the range of `i8`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-50i8).saturating_mul(3)} ${(-50i8).saturating_mul(-3)}\n")?
```

<div class="ref-item" id="std-i8-to_f32"><a class="ref-name" href="#std-i8-to_f32">std.i8.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1200" target="_blank" rel="noopener" title="std.i8.to_f32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.to_f32(x: i8) -> f32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i8.MIN.to_f32() / 128.0}\n")?
```

<div class="ref-item" id="std-i8-to_f64"><a class="ref-name" href="#std-i8-to_f64">std.i8.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1201" target="_blank" rel="noopener" title="std.i8.to_f64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.to_f64(x: i8) -> f64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i8.MIN.to_f64()}\n")?
```

<div class="ref-item" id="std-i8-to_i16"><a class="ref-name" href="#std-i8-to_i16">std.i8.to_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1197" target="_blank" rel="noopener" title="std.i8.to_i16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.to_i16(x: i8) -> i16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-5i8).to_i16() * 1000}\n")?
```

<div class="ref-item" id="std-i8-to_i32"><a class="ref-name" href="#std-i8-to_i32">std.i8.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1198" target="_blank" rel="noopener" title="std.i8.to_i32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.to_i32(x: i8) -> i32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-100i8).to_i32() * 100}\n")?
```

<div class="ref-item" id="std-i8-to_i64"><a class="ref-name" href="#std-i8-to_i64">std.i8.to_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1199" target="_blank" rel="noopener" title="std.i8.to_i64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.to_i64(x: i8) -> i64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i8.MIN.to_i64()}\n")?
```

<div class="ref-item" id="std-i8-to_u16"><a class="ref-name" href="#std-i8-to_u16">std.i8.to_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1194" target="_blank" rel="noopener" title="std.i8.to_u16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.to_u16(x: i8) -> u16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-1i8).to_u16()}\n")?
```

<div class="ref-item" id="std-i8-to_u32"><a class="ref-name" href="#std-i8-to_u32">std.i8.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1195" target="_blank" rel="noopener" title="std.i8.to_u32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.to_u32(x: i8) -> u32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-1i8).to_u32()}\n")?
```

<div class="ref-item" id="std-i8-to_u64"><a class="ref-name" href="#std-i8-to_u64">std.i8.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1196" target="_blank" rel="noopener" title="std.i8.to_u64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.to_u64(x: i8) -> u64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// A negative value is sign-extended, then read as unsigned.
std.sys.Stdio.write_out("${100i8.to_u64()}\n")?
std.sys.Stdio.write_out("${(-1i8).to_u64()}\n")?
```

<div class="ref-item" id="std-i8-to_u8"><a class="ref-name" href="#std-i8-to_u8">std.i8.to_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1193" target="_blank" rel="noopener" title="std.i8.to_u8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.to_u8(x: i8) -> u8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(-1i8).to_u8()} ${std.i8.MIN.to_u8()}\n")?
```

<div class="ref-item" id="std-i8-wrapping_add"><a class="ref-name" href="#std-i8-wrapping_add">std.i8.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L553" target="_blank" rel="noopener" title="std.i8.wrapping_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.wrapping_add(lhs: i8, rhs: i8) -> i8 = @intrinsic("wrapping_add")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i8.MAX.wrapping_add(1)}\n")?
```

<div class="ref-item" id="std-i8-wrapping_mul"><a class="ref-name" href="#std-i8-wrapping_mul">std.i8.wrapping_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L571" target="_blank" rel="noopener" title="std.i8.wrapping_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.wrapping_mul(lhs: i8, rhs: i8) -> i8 = @intrinsic("wrapping_mul")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${64i8.wrapping_mul(2)} ${(-64i8).wrapping_mul(2)}\n")?
```

<div class="ref-item" id="std-i8-wrapping_neg"><a class="ref-name" href="#std-i8-wrapping_neg">std.i8.wrapping_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L594" target="_blank" rel="noopener" title="std.i8.wrapping_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.wrapping_neg(x: i8) -> i8
```

Wrapping negation modulo `2^8` (`0i8.wrapping_sub(x)`): `0` yields `0` and `std.i8.MIN` wraps to `std.i8.MIN`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${5i8.wrapping_neg()} ${std.i8.MIN.wrapping_neg()}\n")?
```

<div class="ref-item" id="std-i8-wrapping_sub"><a class="ref-name" href="#std-i8-wrapping_sub">std.i8.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L562" target="_blank" rel="noopener" title="std.i8.wrapping_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.i8.wrapping_sub(lhs: i8, rhs: i8) -> i8 = @intrinsic("wrapping_sub")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i8.MIN.wrapping_sub(1)}\n")?
```

<p class="ref-owner" id="of-std-u16">std.u16</p>

<div class="ref-item" id="std-u16-black_box"><a class="ref-name" href="#std-u16-black_box">std.u16.black_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1368" target="_blank" rel="noopener" title="std.u16.black_box on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.black_box(x: u16) -> u16 = @intrinsic("black_box")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u16.black_box(8080)}\n")?
```

<div class="ref-item" id="std-u16-borrowing_sub"><a class="ref-name" href="#std-u16-borrowing_sub">std.u16.borrowing_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L614" target="_blank" rel="noopener" title="std.u16.borrowing_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.borrowing_sub(lhs: u16, rhs: u16, borrow: bool) -> (u16, bool) = @intrinsic("borrowing_sub")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u16 = 1000
let (d, b) = a.borrowing_sub(1, false)
std.sys.Stdio.write_out("$d $b\n")?
```

<div class="ref-item" id="std-u16-carrying_add"><a class="ref-name" href="#std-u16-carrying_add">std.u16.carrying_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L609" target="_blank" rel="noopener" title="std.u16.carrying_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.carrying_add(lhs: u16, rhs: u16, carry: bool) -> (u16, bool) = @intrinsic("carrying_add")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u16 = 40000
let (s, c) = a.carrying_add(30000, false)
std.sys.Stdio.write_out("$s $c\n")?
```

<div class="ref-item" id="std-u16-checked_add"><a class="ref-name" href="#std-u16-checked_add">std.u16.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L636" target="_blank" rel="noopener" title="std.u16.checked_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.checked_add(a: u16, b: u16) -> u16 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u16 = 60000
try { let _ = a.checked_add(6000)? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-u16-checked_div"><a class="ref-name" href="#std-u16-checked_div">std.u16.checked_div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1055" target="_blank" rel="noopener" title="std.u16.checked_div on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.checked_div(a: u16, b: u16) -> u16 fails { std.DivByZero }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u16 = 1
try { let _ = a.checked_div(0)? } catch { std.DivByZero {} => std.sys.Stdio.write_out("DivByZero\n")? }
```

<div class="ref-item" id="std-u16-checked_mul"><a class="ref-name" href="#std-u16-checked_mul">std.u16.checked_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L647" target="_blank" rel="noopener" title="std.u16.checked_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.checked_mul(a: u16, b: u16) -> u16 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u16 = 256
try { let _ = a.checked_mul(256)? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-u16-checked_neg"><a class="ref-name" href="#std-u16-checked_neg">std.u16.checked_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1063" target="_blank" rel="noopener" title="std.u16.checked_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.checked_neg(a: u16) -> u16 fails { std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: u16 = 65535
try { let _ = x.checked_neg()? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-u16-checked_rem"><a class="ref-name" href="#std-u16-checked_rem">std.u16.checked_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1059" target="_blank" rel="noopener" title="std.u16.checked_rem on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.checked_rem(a: u16, b: u16) -> u16 fails { std.DivByZero }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u16 = 65535
std.sys.Stdio.write_out("${a.checked_rem(256)?}\n")?
```

<div class="ref-item" id="std-u16-checked_sub"><a class="ref-name" href="#std-u16-checked_sub">std.u16.checked_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L642" target="_blank" rel="noopener" title="std.u16.checked_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.checked_sub(a: u16, b: u16) -> u16 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u16 = 0
try { let _ = a.checked_sub(1)? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-u16-isqrt"><a class="ref-name" href="#std-u16-isqrt">std.u16.isqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1335" target="_blank" rel="noopener" title="std.u16.isqrt on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.isqrt(n: u16) -> u16
```

Floor integer square root `floor(sqrt(n))`, exact over `0..=std.u16.MAX`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u16.MAX.isqrt()} ${std.u16.isqrt(65025)}\n")?
```

<div class="ref-item" id="std-u16-saturating_add"><a class="ref-name" href="#std-u16-saturating_add">std.u16.saturating_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L781" target="_blank" rel="noopener" title="std.u16.saturating_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.saturating_add(lhs: u16, rhs: u16) -> u16
```

`lhs + rhs`, clamped to the range of `u16`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: u16 = 65000
std.sys.Stdio.write_out("${x.saturating_add(1000)}\n")?
```

<div class="ref-item" id="std-u16-saturating_mul"><a class="ref-name" href="#std-u16-saturating_mul">std.u16.saturating_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L788" target="_blank" rel="noopener" title="std.u16.saturating_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.saturating_mul(lhs: u16, rhs: u16) -> u16
```

`lhs * rhs`, clamped to the range of `u16`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u16 = 300
std.sys.Stdio.write_out("${a.saturating_mul(300)} ${a.saturating_mul(2)}\n")?
```

<div class="ref-item" id="std-u16-to_f32"><a class="ref-name" href="#std-u16-to_f32">std.u16.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1170" target="_blank" rel="noopener" title="std.u16.to_f32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.to_f32(x: u16) -> f32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u16.MAX.to_f32() / 2.0}\n")?
```

<div class="ref-item" id="std-u16-to_f64"><a class="ref-name" href="#std-u16-to_f64">std.u16.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1171" target="_blank" rel="noopener" title="std.u16.to_f64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.to_f64(x: u16) -> f64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u16 = 3
let b: u16 = 2
std.sys.Stdio.write_out("${a / b} vs ${a.to_f64() / b.to_f64()}\n")?
```

<div class="ref-item" id="std-u16-to_i16"><a class="ref-name" href="#std-u16-to_i16">std.u16.to_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1167" target="_blank" rel="noopener" title="std.u16.to_i16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.to_i16(x: u16) -> i16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// 0x8000 is the sign bit of an i16.
std.sys.Stdio.write_out("${32767u16.to_i16()} ${32768u16.to_i16()}\n")?
```

<div class="ref-item" id="std-u16-to_i32"><a class="ref-name" href="#std-u16-to_i32">std.u16.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1168" target="_blank" rel="noopener" title="std.u16.to_i32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.to_i32(x: u16) -> i32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u16.MAX.to_i32()}\n")?
```

<div class="ref-item" id="std-u16-to_i64"><a class="ref-name" href="#std-u16-to_i64">std.u16.to_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1169" target="_blank" rel="noopener" title="std.u16.to_i64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.to_i64(x: u16) -> i64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u16 = 10
let b: u16 = 30
std.sys.Stdio.write_out("${a.to_i64() - b.to_i64()}\n")?
```

<div class="ref-item" id="std-u16-to_i8"><a class="ref-name" href="#std-u16-to_i8">std.u16.to_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1166" target="_blank" rel="noopener" title="std.u16.to_i8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.to_i8(x: u16) -> i8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${255u16.to_i8()}\n")?
```

<div class="ref-item" id="std-u16-to_u32"><a class="ref-name" href="#std-u16-to_u32">std.u16.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1164" target="_blank" rel="noopener" title="std.u16.to_u32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.to_u32(x: u16) -> u32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: u16 = 65535
std.sys.Stdio.write_out("${x.to_u32() * 2}\n")?
```

<div class="ref-item" id="std-u16-to_u64"><a class="ref-name" href="#std-u16-to_u64">std.u16.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1165" target="_blank" rel="noopener" title="std.u16.to_u64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.to_u64(x: u16) -> u64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let port: u16 = 65535
std.sys.Stdio.write_out("${std.u16.to_u64(port)}\n")?
```

<div class="ref-item" id="std-u16-to_u8"><a class="ref-name" href="#std-u16-to_u8">std.u16.to_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1163" target="_blank" rel="noopener" title="std.u16.to_u8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.to_u8(x: u16) -> u8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${256u16.to_u8()} ${65u16.to_u8()}\n")?
```

<div class="ref-item" id="std-u16-wrapping_add"><a class="ref-name" href="#std-u16-wrapping_add">std.u16.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L550" target="_blank" rel="noopener" title="std.u16.wrapping_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.wrapping_add(lhs: u16, rhs: u16) -> u16 = @intrinsic("wrapping_add")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// A 16-bit sequence number rolls over to 0.
let seq: u16 = 65535
std.sys.Stdio.write_out("${seq.wrapping_add(1)}\n")?
```

<div class="ref-item" id="std-u16-wrapping_mul"><a class="ref-name" href="#std-u16-wrapping_mul">std.u16.wrapping_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L568" target="_blank" rel="noopener" title="std.u16.wrapping_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.wrapping_mul(lhs: u16, rhs: u16) -> u16 = @intrinsic("wrapping_mul")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u16 = 300
std.sys.Stdio.write_out("${a.wrapping_mul(300)}\n")?
```

<div class="ref-item" id="std-u16-wrapping_neg"><a class="ref-name" href="#std-u16-wrapping_neg">std.u16.wrapping_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L582" target="_blank" rel="noopener" title="std.u16.wrapping_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.wrapping_neg(x: u16) -> u16
```

Wrapping negation modulo `2^16` (`0u16.wrapping_sub(x)`): `0` yields `0` and `1` yields `std.u16.MAX`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u16.wrapping_neg(3)}\n")?
```

<div class="ref-item" id="std-u16-wrapping_sub"><a class="ref-name" href="#std-u16-wrapping_sub">std.u16.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L559" target="_blank" rel="noopener" title="std.u16.wrapping_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u16.wrapping_sub(lhs: u16, rhs: u16) -> u16 = @intrinsic("wrapping_sub")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u16 = 2
std.sys.Stdio.write_out("${a.wrapping_sub(65535)}\n")?
```

<p class="ref-owner" id="of-std-u32">std.u32</p>

<div class="ref-item" id="std-u32-black_box"><a class="ref-name" href="#std-u32-black_box">std.u32.black_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1369" target="_blank" rel="noopener" title="std.u32.black_box on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.black_box(x: u32) -> u32 = @intrinsic("black_box")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u32.black_box(std.u32.MAX)}\n")?
```

<div class="ref-item" id="std-u32-borrowing_sub"><a class="ref-name" href="#std-u32-borrowing_sub">std.u32.borrowing_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L615" target="_blank" rel="noopener" title="std.u32.borrowing_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.borrowing_sub(lhs: u32, rhs: u32, borrow: bool) -> (u32, bool) = @intrinsic("borrowing_sub")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u32 = 0
let (d, b) = a.borrowing_sub(0, true)
std.sys.Stdio.write_out("$d $b\n")?
```

<div class="ref-item" id="std-u32-carrying_add"><a class="ref-name" href="#std-u32-carrying_add">std.u32.carrying_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L610" target="_blank" rel="noopener" title="std.u32.carrying_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.carrying_add(lhs: u32, rhs: u32, carry: bool) -> (u32, bool) = @intrinsic("carrying_add")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let (s, c) = std.u32.MAX.carrying_add(std.u32.MAX, true)
std.sys.Stdio.write_out("$s $c\n")?
```

<div class="ref-item" id="std-u32-cast_signed"><a class="ref-name" href="#std-u32-cast_signed">std.u32.cast_signed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1259" target="_blank" rel="noopener" title="std.u32.cast_signed on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.cast_signed(x: u32) -> i32
```

Reinterprets the 32 bits of `x` as a two's-complement signed `i32` without changing width.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${0x8000_0000u32.cast_signed()}\n")?
```

<div class="ref-item" id="std-u32-checked_add"><a class="ref-name" href="#std-u32-checked_add">std.u32.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L653" target="_blank" rel="noopener" title="std.u32.checked_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.checked_add(a: u32, b: u32) -> u32 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let total: u32 = 4_000_000_000
std.sys.Stdio.write_out("${total.checked_add(294_967_295)?}\n")?
try { let _ = total.checked_add(294_967_296)? } catch { e => std.sys.Stdio.write_out("one more: $e\n")? }
```

<div class="ref-item" id="std-u32-checked_div"><a class="ref-name" href="#std-u32-checked_div">std.u32.checked_div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1067" target="_blank" rel="noopener" title="std.u32.checked_div on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.checked_div(a: u32, b: u32) -> u32 fails { std.DivByZero }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u32 = 9
std.sys.Stdio.write_out("${a.checked_div(2)?}\n")?
```

<div class="ref-item" id="std-u32-checked_mul"><a class="ref-name" href="#std-u32-checked_mul">std.u32.checked_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L664" target="_blank" rel="noopener" title="std.u32.checked_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.checked_mul(a: u32, b: u32) -> u32 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let w: u32 = 65536
std.sys.Stdio.write_out("${w.checked_mul(65535)?}\n")?
```

<div class="ref-item" id="std-u32-checked_neg"><a class="ref-name" href="#std-u32-checked_neg">std.u32.checked_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1075" target="_blank" rel="noopener" title="std.u32.checked_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.checked_neg(a: u32) -> u32 fails { std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: u32 = 0
std.sys.Stdio.write_out("${x.checked_neg()?}\n")?
```

<div class="ref-item" id="std-u32-checked_rem"><a class="ref-name" href="#std-u32-checked_rem">std.u32.checked_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1071" target="_blank" rel="noopener" title="std.u32.checked_rem on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.checked_rem(a: u32, b: u32) -> u32 fails { std.DivByZero }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u32 = 5
try { let _ = a.checked_rem(0)? } catch { std.DivByZero {} => std.sys.Stdio.write_out("DivByZero\n")? }
```

<div class="ref-item" id="std-u32-checked_sub"><a class="ref-name" href="#std-u32-checked_sub">std.u32.checked_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L659" target="_blank" rel="noopener" title="std.u32.checked_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.checked_sub(a: u32, b: u32) -> u32 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u32 = 10
std.sys.Stdio.write_out("${a.checked_sub(3)?}\n")?
```

<div class="ref-item" id="std-u32-isqrt"><a class="ref-name" href="#std-u32-isqrt">std.u32.isqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1333" target="_blank" rel="noopener" title="std.u32.isqrt on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.isqrt(n: u32) -> u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let n: u32 = 99
std.sys.Stdio.write_out("${n.isqrt()} ${std.u32.MAX.isqrt()}\n")?
```

<div class="ref-item" id="std-u32-saturating_add"><a class="ref-name" href="#std-u32-saturating_add">std.u32.saturating_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L795" target="_blank" rel="noopener" title="std.u32.saturating_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.saturating_add(lhs: u32, rhs: u32) -> u32
```

`lhs + rhs`, clamped to the range of `u32`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u32.saturating_add(4_000_000_000, 500_000_000)}\n")?
```

<div class="ref-item" id="std-u32-saturating_mul"><a class="ref-name" href="#std-u32-saturating_mul">std.u32.saturating_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L802" target="_blank" rel="noopener" title="std.u32.saturating_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.saturating_mul(lhs: u32, rhs: u32) -> u32
```

`lhs * rhs`, clamped to the range of `u32`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u32 = 70_000
std.sys.Stdio.write_out("${a.saturating_mul(70_000)}\n")?
```

<div class="ref-item" id="std-u32-saturating_sub"><a class="ref-name" href="#std-u32-saturating_sub">std.u32.saturating_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L930" target="_blank" rel="noopener" title="std.u32.saturating_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.saturating_sub(lhs: u32, rhs: u32) -> u32
```

`lhs - rhs`, or `0` when `rhs` is the larger: [`std.u64.saturating_sub`](std-num.html#std-u64-saturating_sub) at `u32` width.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u32 = 10
std.sys.Stdio.write_out("${a.saturating_sub(11)}\n")?
```

<div class="ref-item" id="std-u32-to_f32"><a class="ref-name" href="#std-u32-to_f32">std.u32.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1180" target="_blank" rel="noopener" title="std.u32.to_f32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.to_f32(x: u32) -> f32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// Rounds up to 2^32 = 4294967296; the shortest f32 text for that is 4294967300.0.
let x = std.u32.MAX.to_f32()
std.sys.Stdio.write_out("$x ${x.to_f64()}\n")?
```

<div class="ref-item" id="std-u32-to_f64"><a class="ref-name" href="#std-u32-to_f64">std.u32.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1181" target="_blank" rel="noopener" title="std.u32.to_f64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.to_f64(x: u32) -> f64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u32.MAX.to_f64()}\n")?
```

<div class="ref-item" id="std-u32-to_i16"><a class="ref-name" href="#std-u32-to_i16">std.u32.to_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1177" target="_blank" rel="noopener" title="std.u32.to_i16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.to_i16(x: u32) -> i16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${65535u32.to_i16()}\n")?
```

<div class="ref-item" id="std-u32-to_i32"><a class="ref-name" href="#std-u32-to_i32">std.u32.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1178" target="_blank" rel="noopener" title="std.u32.to_i32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.to_i32(x: u32) -> i32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u32.MAX.to_i32()}\n")?
```

<div class="ref-item" id="std-u32-to_i64"><a class="ref-name" href="#std-u32-to_i64">std.u32.to_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1179" target="_blank" rel="noopener" title="std.u32.to_i64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.to_i64(x: u32) -> i64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// Zero-extended, so it stays positive.
std.sys.Stdio.write_out("${std.u32.MAX.to_i64()}\n")?
```

<div class="ref-item" id="std-u32-to_i8"><a class="ref-name" href="#std-u32-to_i8">std.u32.to_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1176" target="_blank" rel="noopener" title="std.u32.to_i8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.to_i8(x: u32) -> i8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${128u32.to_i8()}\n")?
```

<div class="ref-item" id="std-u32-to_u16"><a class="ref-name" href="#std-u32-to_u16">std.u32.to_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1174" target="_blank" rel="noopener" title="std.u32.to_u16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.to_u16(x: u32) -> u16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${65536u32.to_u16()} ${65535u32.to_u16()}\n")?
```

<div class="ref-item" id="std-u32-to_u64"><a class="ref-name" href="#std-u32-to_u64">std.u32.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1175" target="_blank" rel="noopener" title="std.u32.to_u64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.to_u64(x: u32) -> u64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u32 = 4_000_000_000
// a * 2 in u32 would trap; widen first.
std.sys.Stdio.write_out("${a.to_u64() * 2}\n")?
```

<div class="ref-item" id="std-u32-to_u8"><a class="ref-name" href="#std-u32-to_u8">std.u32.to_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1173" target="_blank" rel="noopener" title="std.u32.to_u8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.to_u8(x: u32) -> u8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// 0x1234 keeps its low byte, 0x34.
let w: u32 = 0x1234
std.sys.Stdio.write_out("${w.to_u8()}\n")?
```

<div class="ref-item" id="std-u32-wrapping_add"><a class="ref-name" href="#std-u32-wrapping_add">std.u32.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L551" target="_blank" rel="noopener" title="std.u32.wrapping_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.wrapping_add(lhs: u32, rhs: u32) -> u32 = @intrinsic("wrapping_add")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u32.wrapping_add(std.u32.MAX, 2)}\n")?
```

<div class="ref-item" id="std-u32-wrapping_mul"><a class="ref-name" href="#std-u32-wrapping_mul">std.u32.wrapping_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L569" target="_blank" rel="noopener" title="std.u32.wrapping_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.wrapping_mul(lhs: u32, rhs: u32) -> u32 = @intrinsic("wrapping_mul")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u32 = 100_000
std.sys.Stdio.write_out("${a.wrapping_mul(100_000)}\n")?
```

<div class="ref-item" id="std-u32-wrapping_neg"><a class="ref-name" href="#std-u32-wrapping_neg">std.u32.wrapping_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L586" target="_blank" rel="noopener" title="std.u32.wrapping_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.wrapping_neg(x: u32) -> u32
```

Wrapping negation modulo `2^32` (`0u32.wrapping_sub(x)`): `0` yields `0` and `1` yields `std.u32.MAX`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${1u32.wrapping_neg() == std.u32.MAX}\n")?
```

<div class="ref-item" id="std-u32-wrapping_sub"><a class="ref-name" href="#std-u32-wrapping_sub">std.u32.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L560" target="_blank" rel="noopener" title="std.u32.wrapping_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u32.wrapping_sub(lhs: u32, rhs: u32) -> u32 = @intrinsic("wrapping_sub")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u32.wrapping_sub(3, 5)}\n")?
```

<p class="ref-owner" id="of-std-u64">std.u64</p>

<div class="ref-item" id="std-u64-black_box"><a class="ref-name" href="#std-u64-black_box">std.u64.black_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1370" target="_blank" rel="noopener" title="std.u64.black_box on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.black_box(x: u64) -> u64 = @intrinsic("black_box")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let n = std.u64.black_box(1_000)
std.sys.Stdio.write_out("${n * 2}\n")?
```

<div class="ref-item" id="std-u64-borrowing_sub"><a class="ref-name" href="#std-u64-borrowing_sub">std.u64.borrowing_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L616" target="_blank" rel="noopener" title="std.u64.borrowing_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.borrowing_sub(lhs: u64, rhs: u64, borrow: bool) -> (u64, bool) = @intrinsic("borrowing_sub")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// 128-bit 2^64 - 1, split into (low, high) u64 limbs.
let (lo, borrow) = 0u64.borrowing_sub(1, false)
let (hi, _) = 1u64.borrowing_sub(0, borrow)
std.sys.Stdio.write_out("low $lo, high $hi\n")?
```

<div class="ref-item" id="std-u64-carrying_add"><a class="ref-name" href="#std-u64-carrying_add">std.u64.carrying_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L611" target="_blank" rel="noopener" title="std.u64.carrying_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.carrying_add(lhs: u64, rhs: u64, carry: bool) -> (u64, bool) = @intrinsic("carrying_add")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// 128-bit add with (low, high) limbs: (MAX, 0) + (1, 0).
let (lo, carry) = std.u64.MAX.carrying_add(1, false)
let (hi, _) = 0u64.carrying_add(0, carry)
std.sys.Stdio.write_out("low $lo, high $hi\n")?
```

<div class="ref-item" id="std-u64-cast_signed"><a class="ref-name" href="#std-u64-cast_signed">std.u64.cast_signed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1267" target="_blank" rel="noopener" title="std.u64.cast_signed on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.cast_signed(x: u64) -> i64
```

Reinterprets the 64 bits of `x` as a two's-complement signed `i64` without changing width.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u64.MAX.cast_signed()} ${42u64.cast_signed()}\n")?
```

<div class="ref-item" id="std-u64-checked_add"><a class="ref-name" href="#std-u64-checked_add">std.u64.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L670" target="_blank" rel="noopener" title="std.u64.checked_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.checked_add(a: u64, b: u64) -> u64 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try { let _ = std.u64.MAX.checked_add(1)? } catch { e => std.sys.Stdio.write_out("MAX + 1: $e\n")? }
```

<div class="ref-item" id="std-u64-checked_div"><a class="ref-name" href="#std-u64-checked_div">std.u64.checked_div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1079" target="_blank" rel="noopener" title="std.u64.checked_div on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.checked_div(a: u64, b: u64) -> u64 fails { std.DivByZero }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let total: u64 = 1_000
let count: u64 = 0
let avg = try { total.checked_div(count)? } catch { std.DivByZero {} => 0 }
std.sys.Stdio.write_out("average $avg\n")?
```

<div class="ref-item" id="std-u64-checked_mul"><a class="ref-name" href="#std-u64-checked_mul">std.u64.checked_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L681" target="_blank" rel="noopener" title="std.u64.checked_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.checked_mul(a: u64, b: u64) -> u64 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let n: u64 = 1u64 << 32
try { let _ = n.checked_mul(n)? } catch { e => std.sys.Stdio.write_out("2^32 * 2^32: $e\n")? }
```

<div class="ref-item" id="std-u64-checked_neg"><a class="ref-name" href="#std-u64-checked_neg">std.u64.checked_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1087" target="_blank" rel="noopener" title="std.u64.checked_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.checked_neg(a: u64) -> u64 fails { std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
try { let _ = 5u64.checked_neg()? } catch { e => std.sys.Stdio.write_out("$e\n")? }
```

<div class="ref-item" id="std-u64-checked_rem"><a class="ref-name" href="#std-u64-checked_rem">std.u64.checked_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1083" target="_blank" rel="noopener" title="std.u64.checked_rem on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.checked_rem(a: u64, b: u64) -> u64 fails { std.DivByZero }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let n: u64 = 1_000_003
std.sys.Stdio.write_out("${n.checked_rem(1_000)?}\n")?
```

<div class="ref-item" id="std-u64-checked_sub"><a class="ref-name" href="#std-u64-checked_sub">std.u64.checked_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L676" target="_blank" rel="noopener" title="std.u64.checked_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.checked_sub(a: u64, b: u64) -> u64 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let balance: u64 = 100
try { let _ = balance.checked_sub(250)? } catch { e => std.sys.Stdio.write_out("100 - 250: $e\n")? }
```

<div class="ref-item" id="std-u64-isqrt"><a class="ref-name" href="#std-u64-isqrt">std.u64.isqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1320" target="_blank" rel="noopener" title="std.u64.isqrt on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.isqrt(n: u64) -> u64
```

Floor integer square root `floor(sqrt(n))`. Total over `0..=std.u64.MAX` with no overflow:
folds the first Heron step from `2^ceil(bits(n)/2)` into a shift, then steps downward via
Heron's method.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u64.MAX.isqrt()}\n")?
std.sys.Stdio.write_out("${std.u64.isqrt(1_000_000_000_000)}\n")?
```

<div class="ref-item" id="std-u64-saturating_add"><a class="ref-name" href="#std-u64-saturating_add">std.u64.saturating_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L809" target="_blank" rel="noopener" title="std.u64.saturating_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.saturating_add(lhs: u64, rhs: u64) -> u64
```

`lhs + rhs`, clamped to the range of `u64`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u64.MAX.saturating_add(1) == std.u64.MAX}\n")?
```

<div class="ref-item" id="std-u64-saturating_mul"><a class="ref-name" href="#std-u64-saturating_mul">std.u64.saturating_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L816" target="_blank" rel="noopener" title="std.u64.saturating_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.saturating_mul(lhs: u64, rhs: u64) -> u64
```

`lhs * rhs`, clamped to the range of `u64`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let ns: u64 = 10_000_000_000
std.sys.Stdio.write_out("${ns.saturating_mul(ns) == std.u64.MAX}\n")?
```

<div class="ref-item" id="std-u64-saturating_sub"><a class="ref-name" href="#std-u64-saturating_sub">std.u64.saturating_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L920" target="_blank" rel="noopener" title="std.u64.saturating_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.saturating_sub(lhs: u64, rhs: u64) -> u64
```

`lhs - rhs`, or `0` when `rhs` is the larger: saturating unsigned subtraction that cannot wrap.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let stock: u64 = 3
std.sys.Stdio.write_out("${stock.saturating_sub(5)} ${stock.saturating_sub(1)}\n")?
```

<div class="ref-item" id="std-u64-to_f32"><a class="ref-name" href="#std-u64-to_f32">std.u64.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1190" target="_blank" rel="noopener" title="std.u64.to_f32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.to_f32(x: u64) -> f32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// f32 holds 24 bits of mantissa, so larger values round.
let n: u64 = 16_777_217
std.sys.Stdio.write_out("${n.to_f32()}\n")?
```

<div class="ref-item" id="std-u64-to_f64"><a class="ref-name" href="#std-u64-to_f64">std.u64.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1191" target="_blank" rel="noopener" title="std.u64.to_f64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.to_f64(x: u64) -> f64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// Above 2^53 not every integer fits; this rounds to the nearest.
let n: u64 = 9_007_199_254_740_993
std.sys.Stdio.write_out("${n.to_f64()}\n")?
```

<div class="ref-item" id="std-u64-to_i16"><a class="ref-name" href="#std-u64-to_i16">std.u64.to_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1187" target="_blank" rel="noopener" title="std.u64.to_i16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.to_i16(x: u64) -> i16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${40000u64.to_i16()}\n")?
```

<div class="ref-item" id="std-u64-to_i32"><a class="ref-name" href="#std-u64-to_i32">std.u64.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1188" target="_blank" rel="noopener" title="std.u64.to_i32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.to_i32(x: u64) -> i32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${(1u64 << 31).to_i32()}\n")?
std.sys.Stdio.write_out("${((1u64 << 32) + 7).to_i32()}\n")?
```

<div class="ref-item" id="std-u64-to_i64"><a class="ref-name" href="#std-u64-to_i64">std.u64.to_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1189" target="_blank" rel="noopener" title="std.u64.to_i64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.to_i64(x: u64) -> i64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// Same bits, read as signed.
std.sys.Stdio.write_out("${std.u64.MAX.to_i64()}\n")?
std.sys.Stdio.write_out("${(1u64 << 63).to_i64()}\n")?
```

<div class="ref-item" id="std-u64-to_i8"><a class="ref-name" href="#std-u64-to_i8">std.u64.to_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1186" target="_blank" rel="noopener" title="std.u64.to_i8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.to_i8(x: u64) -> i8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${259u64.to_i8()}\n")?
```

<div class="ref-item" id="std-u64-to_u16"><a class="ref-name" href="#std-u64-to_u16">std.u64.to_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1184" target="_blank" rel="noopener" title="std.u64.to_u16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.to_u16(x: u64) -> u16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let n: u64 = 70_000
std.sys.Stdio.write_out("${n.to_u16()}\n")?
```

<div class="ref-item" id="std-u64-to_u32"><a class="ref-name" href="#std-u64-to_u32">std.u64.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1185" target="_blank" rel="noopener" title="std.u64.to_u32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.to_u32(x: u64) -> u32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// Narrowing keeps the low 32 bits.
let n: u64 = 4_294_967_296 + 5
std.sys.Stdio.write_out("${n.to_u32()}\n")?
```

<div class="ref-item" id="std-u64-to_u8"><a class="ref-name" href="#std-u64-to_u8">std.u64.to_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1183" target="_blank" rel="noopener" title="std.u64.to_u8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.to_u8(x: u64) -> u8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u64 = 300
std.sys.Stdio.write_out("${a.to_u8()} ${255u64.to_u8()}\n")?
```

<div class="ref-item" id="std-u64-wrapping_add"><a class="ref-name" href="#std-u64-wrapping_add">std.u64.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L552" target="_blank" rel="noopener" title="std.u64.wrapping_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.wrapping_add(lhs: u64, rhs: u64) -> u64 = @intrinsic("wrapping_add")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u64.MAX.wrapping_add(1)}\n")?
```

<div class="ref-item" id="std-u64-wrapping_mul"><a class="ref-name" href="#std-u64-wrapping_mul">std.u64.wrapping_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L570" target="_blank" rel="noopener" title="std.u64.wrapping_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.wrapping_mul(lhs: u64, rhs: u64) -> u64 = @intrinsic("wrapping_mul")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u64.MAX.wrapping_mul(2)}\n")?
```

<div class="ref-item" id="std-u64-wrapping_neg"><a class="ref-name" href="#std-u64-wrapping_neg">std.u64.wrapping_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L590" target="_blank" rel="noopener" title="std.u64.wrapping_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.wrapping_neg(x: u64) -> u64
```

Wrapping negation modulo `2^64` (`0u64.wrapping_sub(x)`): `0` yields `0` and `1` yields `std.u64.MAX`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// x.wrapping_neg() & x keeps only the lowest set bit.
let x: u64 = 0b1011000
std.sys.Stdio.write_out("${x.wrapping_neg() & x}\n")?
```

<div class="ref-item" id="std-u64-wrapping_sub"><a class="ref-name" href="#std-u64-wrapping_sub">std.u64.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L561" target="_blank" rel="noopener" title="std.u64.wrapping_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u64.wrapping_sub(lhs: u64, rhs: u64) -> u64 = @intrinsic("wrapping_sub")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// A counter that wrapped past MAX: the difference is still right.
let before: u64 = std.u64.MAX - 2
let after: u64 = 5
std.sys.Stdio.write_out("${after.wrapping_sub(before)} ticks\n")?
```

<p class="ref-owner" id="of-std-u8">std.u8</p>

<div class="ref-item" id="std-u8-black_box"><a class="ref-name" href="#std-u8-black_box">std.u8.black_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1367" target="_blank" rel="noopener" title="std.u8.black_box on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.black_box(x: u8) -> u8 = @intrinsic("black_box")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// Returns its argument; the optimizer can't see through it, so a benchmark loop isn't folded away.
let sum: u64 = 0
for i in 0..4u64 {
    sum = sum + std.u8.black_box(10).to_u64() + i
}
std.sys.Stdio.write_out("$sum\n")?
```

<div class="ref-item" id="std-u8-borrowing_sub"><a class="ref-name" href="#std-u8-borrowing_sub">std.u8.borrowing_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L613" target="_blank" rel="noopener" title="std.u8.borrowing_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.borrowing_sub(lhs: u8, rhs: u8, borrow: bool) -> (u8, bool) = @intrinsic("borrowing_sub")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// Returns the low result and whether it borrowed.
let (d, b) = 3u8.borrowing_sub(5, false)
std.sys.Stdio.write_out("$d $b\n")?
let (d2, b2) = 5u8.borrowing_sub(3, true)
std.sys.Stdio.write_out("$d2 $b2\n")?
```

<div class="ref-item" id="std-u8-carrying_add"><a class="ref-name" href="#std-u8-carrying_add">std.u8.carrying_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L608" target="_blank" rel="noopener" title="std.u8.carrying_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.carrying_add(lhs: u8, rhs: u8, carry: bool) -> (u8, bool) = @intrinsic("carrying_add")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// Returns the low result and the carry out.
let (s, c) = 200u8.carrying_add(100, false)
std.sys.Stdio.write_out("$s $c\n")?
let (s2, c2) = 1u8.carrying_add(1, true)
std.sys.Stdio.write_out("$s2 $c2\n")?
```

<div class="ref-item" id="std-u8-checked_add"><a class="ref-name" href="#std-u8-checked_add">std.u8.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L619" target="_blank" rel="noopener" title="std.u8.checked_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.checked_add(a: u8, b: u8) -> u8 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${200u8.checked_add(55)?}\n")?
try { let _ = 200u8.checked_add(56)? } catch { e => std.sys.Stdio.write_out("200 + 56: $e\n")? }
```

<div class="ref-item" id="std-u8-checked_div"><a class="ref-name" href="#std-u8-checked_div">std.u8.checked_div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1043" target="_blank" rel="noopener" title="std.u8.checked_div on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.checked_div(a: u8, b: u8) -> u8 fails { std.DivByZero }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${200u8.checked_div(7)?}\n")?
try { let _ = 200u8.checked_div(0)? } catch { std.DivByZero {} => std.sys.Stdio.write_out("200 / 0: DivByZero\n")? }
```

<div class="ref-item" id="std-u8-checked_mul"><a class="ref-name" href="#std-u8-checked_mul">std.u8.checked_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L630" target="_blank" rel="noopener" title="std.u8.checked_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.checked_mul(a: u8, b: u8) -> u8 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${15u8.checked_mul(17)?}\n")?
try { let _ = 16u8.checked_mul(16)? } catch { e => std.sys.Stdio.write_out("16 * 16: $e\n")? }
```

<div class="ref-item" id="std-u8-checked_neg"><a class="ref-name" href="#std-u8-checked_neg">std.u8.checked_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1051" target="_blank" rel="noopener" title="std.u8.checked_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.checked_neg(a: u8) -> u8 fails { std.Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// Only 0 can be negated in an unsigned type.
std.sys.Stdio.write_out("${0u8.checked_neg()?}\n")?
try { let _ = 1u8.checked_neg()? } catch { e => std.sys.Stdio.write_out("-1: $e\n")? }
```

<div class="ref-item" id="std-u8-checked_rem"><a class="ref-name" href="#std-u8-checked_rem">std.u8.checked_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1047" target="_blank" rel="noopener" title="std.u8.checked_rem on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.checked_rem(a: u8, b: u8) -> u8 fails { std.DivByZero }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${200u8.checked_rem(7)?}\n")?
try { let _ = 200u8.checked_rem(0)? } catch { std.DivByZero {} => std.sys.Stdio.write_out("200 % 0: DivByZero\n")? }
```

<div class="ref-item" id="std-u8-checked_sub"><a class="ref-name" href="#std-u8-checked_sub">std.u8.checked_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L625" target="_blank" rel="noopener" title="std.u8.checked_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.checked_sub(a: u8, b: u8) -> u8 fails { Overflow }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${5u8.checked_sub(5)?}\n")?
try { let _ = 5u8.checked_sub(6)? } catch { e => std.sys.Stdio.write_out("5 - 6: $e\n")? }
```

<div class="ref-item" id="std-u8-isqrt"><a class="ref-name" href="#std-u8-isqrt">std.u8.isqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1359" target="_blank" rel="noopener" title="std.u8.isqrt on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.isqrt(n: u8) -> u8
```

Floor integer square root `floor(sqrt(n))`, exact over `0..=std.u8.MAX`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${255u8.isqrt()} ${16u8.isqrt()} ${15u8.isqrt()}\n")?
```

<div class="ref-item" id="std-u8-saturating_add"><a class="ref-name" href="#std-u8-saturating_add">std.u8.saturating_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L767" target="_blank" rel="noopener" title="std.u8.saturating_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.saturating_add(lhs: u8, rhs: u8) -> u8
```

`lhs + rhs`, clamped to the range of `u8`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let hp: u8 = 200
std.sys.Stdio.write_out("${hp.saturating_add(30)} ${hp.saturating_add(100)}\n")?
```

<div class="ref-item" id="std-u8-saturating_mul"><a class="ref-name" href="#std-u8-saturating_mul">std.u8.saturating_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L774" target="_blank" rel="noopener" title="std.u8.saturating_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.saturating_mul(lhs: u8, rhs: u8) -> u8
```

`lhs * rhs`, clamped to the range of `u8`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${10u8.saturating_mul(20)} ${20u8.saturating_mul(20)}\n")?
```

<div class="ref-item" id="std-u8-to_f32"><a class="ref-name" href="#std-u8-to_f32">std.u8.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1160" target="_blank" rel="noopener" title="std.u8.to_f32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.to_f32(x: u8) -> f32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let b: u8 = 200
std.sys.Stdio.write_out("${b.to_f32() / 255.0}\n")?
```

<div class="ref-item" id="std-u8-to_f64"><a class="ref-name" href="#std-u8-to_f64">std.u8.to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1161" target="_blank" rel="noopener" title="std.u8.to_f64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.to_f64(x: u8) -> f64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let alpha: u8 = 128
std.sys.Stdio.write_out("${alpha.to_f64() / 255.0}\n")?
```

<div class="ref-item" id="std-u8-to_i16"><a class="ref-name" href="#std-u8-to_i16">std.u8.to_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1157" target="_blank" rel="noopener" title="std.u8.to_i16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.to_i16(x: u8) -> i16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let b: u8 = 200
std.sys.Stdio.write_out("${b.to_i16() - 255}\n")?
```

<div class="ref-item" id="std-u8-to_i32"><a class="ref-name" href="#std-u8-to_i32">std.u8.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1158" target="_blank" rel="noopener" title="std.u8.to_i32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.to_i32(x: u8) -> i32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u8 = 200
let b: u8 = 250
std.sys.Stdio.write_out("${a.to_i32() - b.to_i32()}\n")?
```

<div class="ref-item" id="std-u8-to_i64"><a class="ref-name" href="#std-u8-to_i64">std.u8.to_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1159" target="_blank" rel="noopener" title="std.u8.to_i64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.to_i64(x: u8) -> i64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let level: u8 = 255
std.sys.Stdio.write_out("${-level.to_i64()}\n")?
```

<div class="ref-item" id="std-u8-to_i8"><a class="ref-name" href="#std-u8-to_i8">std.u8.to_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1156" target="_blank" rel="noopener" title="std.u8.to_i8 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.to_i8(x: u8) -> i8 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${200u8.to_i8()} ${127u8.to_i8()}\n")?
```

<div class="ref-item" id="std-u8-to_u16"><a class="ref-name" href="#std-u8-to_u16">std.u8.to_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1153" target="_blank" rel="noopener" title="std.u8.to_u16 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.to_u16(x: u8) -> u16 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let b: u8 = 255
std.sys.Stdio.write_out("${b.to_u16() * 2}\n")?
```

<div class="ref-item" id="std-u8-to_u32"><a class="ref-name" href="#std-u8-to_u32">std.u8.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1154" target="_blank" rel="noopener" title="std.u8.to_u32 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.to_u32(x: u8) -> u32 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let bytes: [u8; 3] = [200, 100, 50]
let sum: u32 = 0
for b in bytes {
    sum = sum + b.to_u32()
}
std.sys.Stdio.write_out("$sum\n")?
```

<div class="ref-item" id="std-u8-to_u64"><a class="ref-name" href="#std-u8-to_u64">std.u8.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1155" target="_blank" rel="noopener" title="std.u8.to_u64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.to_u64(x: u8) -> u64 = @intrinsic("cast")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let b: u8 = 255
let n = b.to_u64()
// Widening keeps the value, so the sum no longer overflows.
std.sys.Stdio.write_out("$n + 1 = ${n + 1}\n")?
```

<div class="ref-item" id="std-u8-wrapping_add"><a class="ref-name" href="#std-u8-wrapping_add">std.u8.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L549" target="_blank" rel="noopener" title="std.u8.wrapping_add on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.wrapping_add(lhs: u8, rhs: u8) -> u8 = @intrinsic("wrapping_add")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let a: u8 = 250
std.sys.Stdio.write_out("${a.wrapping_add(10)}\n")?
```

<div class="ref-item" id="std-u8-wrapping_mul"><a class="ref-name" href="#std-u8-wrapping_mul">std.u8.wrapping_mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L567" target="_blank" rel="noopener" title="std.u8.wrapping_mul on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.wrapping_mul(lhs: u8, rhs: u8) -> u8 = @intrinsic("wrapping_mul")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${16u8.wrapping_mul(16)} ${15u8.wrapping_mul(17)}\n")?
```

<div class="ref-item" id="std-u8-wrapping_neg"><a class="ref-name" href="#std-u8-wrapping_neg">std.u8.wrapping_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L578" target="_blank" rel="noopener" title="std.u8.wrapping_neg on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.wrapping_neg(x: u8) -> u8
```

Wrapping negation modulo `2^8` (`0u8.wrapping_sub(x)`): `0` yields `0` and `1` yields `std.u8.MAX`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${1u8.wrapping_neg()} ${0u8.wrapping_neg()} ${200u8.wrapping_neg()}\n")?
```

<div class="ref-item" id="std-u8-wrapping_sub"><a class="ref-name" href="#std-u8-wrapping_sub">std.u8.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L558" target="_blank" rel="noopener" title="std.u8.wrapping_sub on GitHub">std/num.blood ↗</a></div>

```blood sig
pub fn std.u8.wrapping_sub(lhs: u8, rhs: u8) -> u8 = @intrinsic("wrapping_sub")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${0u8.wrapping_sub(1)}\n")?
```


## Constants

<div class="ref-item" id="std-f16-INF"><a class="ref-name" href="#std-f16-INF">std.f16.INF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1302" target="_blank" rel="noopener" title="std.f16.INF on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.f16.INF: u16
```

<div class="ref-item" id="std-f16-SIGN"><a class="ref-name" href="#std-f16-SIGN">std.f16.SIGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1301" target="_blank" rel="noopener" title="std.f16.SIGN on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.f16.SIGN: u16
```

`f16`'s sign bit and the bits of its infinity, matching `std.f32` and `std.f64`.

<div class="ref-item" id="std-f32-EXP"><a class="ref-name" href="#std-f32-EXP">std.f32.EXP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1308" target="_blank" rel="noopener" title="std.f32.EXP on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.f32.EXP: u32
```

<div class="ref-item" id="std-f32-INF"><a class="ref-name" href="#std-f32-INF">std.f32.INF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1309" target="_blank" rel="noopener" title="std.f32.INF on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.f32.INF: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.f32.INF} ${std.f32.from_bits(std.f32.INF)}\n")?
let big: f32 = 1e30
std.sys.Stdio.write_out("${(big * big).to_bits() == std.f32.INF}\n")?
```

<div class="ref-item" id="std-f32-MANTISSA"><a class="ref-name" href="#std-f32-MANTISSA">std.f32.MANTISSA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1307" target="_blank" rel="noopener" title="std.f32.MANTISSA on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.f32.MANTISSA: u32
```

<div class="ref-item" id="std-f32-SIGN"><a class="ref-name" href="#std-f32-SIGN">std.f32.SIGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1306" target="_blank" rel="noopener" title="std.f32.SIGN on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.f32.SIGN: u32
```

`f32`'s layout: the sign bit (`SIGN`), the mantissa field's mask (`MANTISSA`), the exponent
field's lowest bit (`EXP`, 2^23, the boundary the denormal test and the 24-bit mantissa
extraction agree on), and the bits of infinity (`INF`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
let x: f32 = 2.0
// Flipping the sign bit negates.
std.sys.Stdio.write_out("${std.f32.from_bits(x.to_bits() ^ std.f32.SIGN)}\n")?
```

<div class="ref-item" id="std-f64-INF"><a class="ref-name" href="#std-f64-INF">std.f64.INF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1312" target="_blank" rel="noopener" title="std.f64.INF on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.f64.INF: u64
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// The bits of +infinity, not the float itself.
std.sys.Stdio.write_out("${std.f64.INF}\n")?
std.sys.Stdio.write_out("${std.f64.from_bits(std.f64.INF)}\n")?
```

<div class="ref-item" id="std-f64-SIGN"><a class="ref-name" href="#std-f64-SIGN">std.f64.SIGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1311" target="_blank" rel="noopener" title="std.f64.SIGN on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.f64.SIGN: u64
```

`f64`'s sign bit and the bits of its infinity: what canonical float hashing tests.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// The sign bit; testing it tells -0.0 from 0.0, which == can't.
for x in [-0.0f64, 0.0, -3.5] {
    std.sys.Stdio.write_out("$x negative: ${x.to_bits() & std.f64.SIGN != 0}\n")?
}
```

<div class="ref-item" id="std-hash-FNV_BASIS"><a class="ref-name" href="#std-hash-FNV_BASIS">std.hash.FNV_BASIS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L224" target="_blank" rel="noopener" title="std.hash.FNV_BASIS on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.hash.FNV_BASIS: u64
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// FNV-1a of "a": start at the basis, xor each byte, multiply by the prime.
let h = std.hash.FNV_BASIS
h = (h ^ 97).wrapping_mul(std.hash.FNV_PRIME)
std.sys.Stdio.write_out("${std.hash.FNV_BASIS}\n$h\n")?
```

<div class="ref-item" id="std-hash-FNV_PRIME"><a class="ref-name" href="#std-hash-FNV_PRIME">std.hash.FNV_PRIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L225" target="_blank" rel="noopener" title="std.hash.FNV_PRIME on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.hash.FNV_PRIME: u64
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.hash.FNV_PRIME}\n")?
// 2^40 + 2^8 + 0xb3
std.sys.Stdio.write_out("${std.hash.FNV_PRIME == (1u64 << 40) + 256 + 0xb3}\n")?
```

<div class="ref-item" id="std-i16-MAX"><a class="ref-name" href="#std-i16-MAX">std.i16.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1003" target="_blank" rel="noopener" title="std.i16.MAX on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.i16.MAX: i16
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i16.MAX}\n")?
```

<div class="ref-item" id="std-i16-MIN"><a class="ref-name" href="#std-i16-MIN">std.i16.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1002" target="_blank" rel="noopener" title="std.i16.MIN on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.i16.MIN: i16
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i16.MIN}\n")?
```

<div class="ref-item" id="std-i32-MAX"><a class="ref-name" href="#std-i32-MAX">std.i32.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1005" target="_blank" rel="noopener" title="std.i32.MAX on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.i32.MAX: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i32.MAX}\n")?
```

<div class="ref-item" id="std-i32-MIN"><a class="ref-name" href="#std-i32-MIN">std.i32.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1004" target="_blank" rel="noopener" title="std.i32.MIN on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.i32.MIN: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i32.MIN}\n")?
```

<div class="ref-item" id="std-i64-MAX"><a class="ref-name" href="#std-i64-MAX">std.i64.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1007" target="_blank" rel="noopener" title="std.i64.MAX on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.i64.MAX: i64
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i64.MAX}\n")?
std.sys.Stdio.write_out("${std.i64.MAX.to_u64() + 1 == 1u64 << 63}\n")?
```

<div class="ref-item" id="std-i64-MIN"><a class="ref-name" href="#std-i64-MIN">std.i64.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1006" target="_blank" rel="noopener" title="std.i64.MIN on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.i64.MIN: i64
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i64.MIN}\n")?
// It has no positive counterpart, so negating it wraps to itself.
std.sys.Stdio.write_out("${std.i64.MIN.wrapping_neg() == std.i64.MIN}\n")?
```

<div class="ref-item" id="std-i8-MAX"><a class="ref-name" href="#std-i8-MAX">std.i8.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1001" target="_blank" rel="noopener" title="std.i8.MAX on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.i8.MAX: i8
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i8.MAX}\n")?
```

<div class="ref-item" id="std-i8-MIN"><a class="ref-name" href="#std-i8-MIN">std.i8.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L1000" target="_blank" rel="noopener" title="std.i8.MIN on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.i8.MIN: i8
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.i8.MIN}\n")?
```

<div class="ref-item" id="std-u16-MAX"><a class="ref-name" href="#std-u16-MAX">std.u16.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L992" target="_blank" rel="noopener" title="std.u16.MAX on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.u16.MAX: u16
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u16.MAX}\n")?
```

<div class="ref-item" id="std-u16-MIN"><a class="ref-name" href="#std-u16-MIN">std.u16.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L991" target="_blank" rel="noopener" title="std.u16.MIN on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.u16.MIN: u16
```

<div class="ref-item" id="std-u32-MAX"><a class="ref-name" href="#std-u32-MAX">std.u32.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L994" target="_blank" rel="noopener" title="std.u32.MAX on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.u32.MAX: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u32.MAX}\n")?
```

<div class="ref-item" id="std-u32-MAX_U64"><a class="ref-name" href="#std-u32-MAX_U64">std.u32.MAX_U64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L997" target="_blank" rel="noopener" title="std.u32.MAX_U64 on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.u32.MAX_U64: u64
```

The same bound as a u64, so a `requires` on a u64 value can name it (calls are not
writable in a requires clause yet).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
// u32's max as a u64, for comparing with u64 values.
std.sys.Stdio.write_out("${std.u32.MAX_U64}\n")?
let n: u64 = 5_000_000_000
std.sys.Stdio.write_out("fits in u32: ${n <= std.u32.MAX_U64}\n")?
```

<div class="ref-item" id="std-u32-MIN"><a class="ref-name" href="#std-u32-MIN">std.u32.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L993" target="_blank" rel="noopener" title="std.u32.MIN on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.u32.MIN: u32
```

<div class="ref-item" id="std-u64-MAX"><a class="ref-name" href="#std-u64-MAX">std.u64.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L999" target="_blank" rel="noopener" title="std.u64.MAX on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.u64.MAX: u64
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u64.MAX}\n")?
std.sys.Stdio.write_out("wraps to ${std.u64.MAX.wrapping_add(1)}\n")?
```

<div class="ref-item" id="std-u64-MIN"><a class="ref-name" href="#std-u64-MIN">std.u64.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L998" target="_blank" rel="noopener" title="std.u64.MIN on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.u64.MIN: u64
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u64.MIN}\n")?
```

<div class="ref-item" id="std-u8-MAX"><a class="ref-name" href="#std-u8-MAX">std.u8.MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L990" target="_blank" rel="noopener" title="std.u8.MAX on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.u8.MAX: u8
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u8.MAX}\n")?
```

<div class="ref-item" id="std-u8-MIN"><a class="ref-name" href="#std-u8-MIN">std.u8.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood#L989" target="_blank" rel="noopener" title="std.u8.MIN on GitHub">std/num.blood ↗</a></div>

```blood sig
pub const std.u8.MIN: u8
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Overflow, std.DivByZero, std.Malformed, std.NotFound }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.u8.MIN}\n")?
```


## Trait implementations

<p class="ref-impls"><code id="std-Default_for_bool">Default for bool</code> <code id="std-Default_for_f32">Default for f32</code> <code id="std-Default_for_f64">Default for f64</code> <code id="std-Default_for_i16">Default for i16</code> <code id="std-Default_for_i32">Default for i32</code> <code id="std-Default_for_i64">Default for i64</code> <code id="std-Default_for_i8">Default for i8</code> <code id="std-Default_for_str">Default for str</code> <code id="std-Default_for_u16">Default for u16</code> <code id="std-Default_for_u32">Default for u32</code> <code id="std-Default_for_u64">Default for u64</code> <code id="std-Default_for_u8">Default for u8</code> <code id="std-Default_for_unit">Default for ()</code> <code id="std-Eq_for_bool">Eq for bool</code> <code id="std-Eq_for_f32">Eq for f32</code> <code id="std-Eq_for_f64">Eq for f64</code> <code id="std-Eq_for_i16">Eq for i16</code> <code id="std-Eq_for_i32">Eq for i32</code> <code id="std-Eq_for_i64">Eq for i64</code> <code id="std-Eq_for_i8">Eq for i8</code> <code id="std-Eq_for_Malformed">std.Eq for std.Malformed</code> <code id="std-Eq_for_NotFound">std.Eq for std.NotFound</code> <code id="std-Eq_for_Overflow">std.Eq for std.Overflow</code> <code id="std-Eq_for_slice_T">impl&lt;T: std.Eq> std.Eq for [T]</code> <code id="std-Eq_for_str">Eq for str</code> <code id="std-Eq_for_u16">Eq for u16</code> <code id="std-Eq_for_u32">Eq for u32</code> <code id="std-Eq_for_u64">Eq for u64</code> <code id="std-Eq_for_u8">Eq for u8</code> <code id="std-Eq_for_unit">Eq for ()</code> <code id="std-Hash_for_bool">Hash for bool</code> <code id="std-Hash_for_f32">Hash for f32</code> <code id="std-Hash_for_f64">Hash for f64</code> <code id="std-Hash_for_i16">Hash for i16</code> <code id="std-Hash_for_i32">Hash for i32</code> <code id="std-Hash_for_i64">Hash for i64</code> <code id="std-Hash_for_i8">Hash for i8</code> <code id="std-Hash_for_str">Hash for str</code> <code id="std-Hash_for_u16">Hash for u16</code> <code id="std-Hash_for_u32">Hash for u32</code> <code id="std-Hash_for_u64">Hash for u64</code> <code id="std-Hash_for_u8">Hash for u8</code> <code id="std-Hash_for_unit">Hash for ()</code> <code id="std-Ord_for_bool">Ord for bool</code> <code id="std-Ord_for_f32">Ord for f32</code> <code id="std-Ord_for_f64">Ord for f64</code> <code id="std-Ord_for_i16">Ord for i16</code> <code id="std-Ord_for_i32">Ord for i32</code> <code id="std-Ord_for_i64">Ord for i64</code> <code id="std-Ord_for_i8">Ord for i8</code> <code id="std-Ord_for_str">Ord for str</code> <code id="std-Ord_for_u16">Ord for u16</code> <code id="std-Ord_for_u32">Ord for u32</code> <code id="std-Ord_for_u64">Ord for u64</code> <code id="std-Ord_for_u8">Ord for u8</code> <code id="std-Ord_for_unit">Ord for ()</code> <code id="std-Show_for_Malformed">std.Show for std.Malformed</code> <code id="std-Show_for_NotFound">std.Show for std.NotFound</code> <code id="std-Show_for_Overflow">std.Show for std.Overflow</code></p>


## Files

| File | Items |
|---|---|
| [std/num.blood](https://github.com/anomalyco/blood/blob/v0.0.25/std/num.blood) | 302 |
