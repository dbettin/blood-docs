---
title: Derive
description: Generate JSON codecs, command-line parsers, HTTP routers and clients, binary formats and C headers from one type definition.
---

## One definition, many uses

`@derive(...)` on a type runs a Blood function at compile time that writes code for it. The generated code is checked like code you wrote, and it can't drift from the type, because it's regenerated whenever the type changes.

| Derive | Generates |
|---|---|
| `Copy` | Makes the type copy bit for bit |
| `Eq`, `Ord`, `Hash` | `==`, ordering and hashing |
| `Show`, `Default` | Printing and a default value |
| `std.Json` | JSON encoding and decoding |
| `std.Name`, `std.Enum` | Variant names as text, and parsing them back |
| `std.SoA` | A struct-of-arrays container |
| `std.Draw` | Random values for [property tests](property-testing) |
| `cli.Command` | A command-line parser with usage text |
| `bind.Pack` | A compact binary encoding |
| `http.Api` | An HTTP router and a typed client, from a service |
| `sql.Row` | Mapping query rows to the struct |
| `abi.C`, `abi.Metal`, `abi.Wgsl`, `abi.Hlsl` | C, Metal, WGSL and HLSL declarations |
| `verify.Statechart` | A Mermaid state diagram of an enum |

Derives work on generic types too: `@derive(Eq, Show) struct Pair<T> { ... }` writes one implementation used by every `Pair<T>`.

## JSON

```blood
@derive(std.Json, Eq, Show)
pub struct Observation {
    @std.Json(rename: "target") name: str,
    @std.Json(omit_empty: true) crater: Option<str>,
}

test "json both ways" {
    let o = Observation { name: "moon", crater: .None }
    assert std.json.encode(o) == r#"{"target":"moon"}"#
    let back = std.json.decode<Observation>(r#"{"target":"moon","crater":"Tycho"}"#)?
    assert back.crater is .Some("Tycho")
}
```

Attributes on fields adjust the format. For JSON you don't want to map to a type, `std.json.Cursor` walks a document without allocating, and `std.json.Doc` and `std.json.Pull` give tree and streaming access.

## Names for enum variants

```blood
@derive(std.Name, Copy)
pub enum Level { Debug, Warn, @std.Name(text: "fatal_error") Fatal }

test "variant names" {
    assert Level.Warn.name() == "warn"
    assert Level.Fatal.name() == "fatal_error"
}
```

## Command-line parsers

```blood
@derive(Copy, cli.Command)
pub struct Orbit {
    @cli.Command(short: "n", help: "How many moons") moons: u64 = 1,
    @cli.Command(short: "r", help: "Draw rings") rings: bool = false,
}

test "parse flags" {
    let o = cli.parse<Orbit>(["-n", "3", "-r"])?
    assert o.moons == 3 && o.rings
}
```

Defaults come from the field defaults. `cli.parse` fails with `cli.Usage`, and `cli.report(u)` prints the usage text and returns an exit code. Positional arguments, repeated flags and subcommands are attributes too.

## Struct of arrays

```blood
@derive(Copy, std.SoA)
pub struct Star { x: u8, y: u8 }

test "columns" {
    let stars = Star.SoA.new()
    stars.push(Star { x: 1, y: 2 })
    stars.push(Star { x: 3, y: 4 })
    assert stars.len() == 2
}
```

`Star.SoA` stores all the `x` values in one `Vec` and all the `y` values in another, which is faster when a loop reads one field of many items. It has `push`, `pop`, `get_view`, `set`, `swap_remove`, views and an iterator.

## Binary encoding

```blood
@derive(bind.Pack, Eq, Show)
pub struct Msg { id: u64, delta: i32, tag: str }

test "pack and unpack" {
    let out: buf<u8> = std.buf.new<u8>()
    Msg { id: 300, delta: -1, tag: "hi" }.pack(mut out)
    let bytes = out.view_of()
    let r = bind.reader(bytes)?
    let m: Msg = bind.Pack.unpack(bytes, mut r)?
    bind.finished(bytes, r)?
    assert m == Msg { id: 300, delta: -1, tag: "hi" }
    assert bytes.len() == 6
}
```

Integers are variable-length and signed ones are zigzag-encoded, so this message takes 6 bytes. Decoding refuses non-canonical input.

## C declarations

```blood
@repr(C) @derive(abi.C, Copy)
pub struct Quad { x: f32, y: f32, color: u32 }

test "a C declaration from a Blood type" {
    let decl = abi.C.c_decl(Option<Quad>.None)
    assert decl.contains("uint32_t color")
}
```

`abi.c_header` joins declarations into a header file, so C code and Blood code share one definition of the layout. See [FFI](ffi).

## HTTP and SQL

`@derive(http.Api)` on a service generates both a router and a typed client, and `@derive(sql.Row)` maps query results to a struct. See [HTTP and SQL](http-sql).

## Write your own

A trait names the function that derives it with `@deriver`. That function receives a `std.meta.Schema` describing the type and returns a plan of definitions to add. It runs at compile time, under a [budget](comptime#budgets):

```blood show
@deriver(std.meta.derive_name, attrs: std.NameAttrs, uses: [std.text.concat])
pub trait std.Name {
    fn name(x: Self) -> str from {};
}
```

Derivers build code with `quote { ... }`, splicing in pieces with `$x` and lists with `..$arms`. This is part of the deriver that numbers enum variants:

```blood show
let x: std.meta.Expr = std.meta.param(mut b, 0u32)
quote { match $x { ..$arms } }
```

A deriver can only see the definitions its schema reached, so it can't invent names or reach into unrelated code. It can refuse a type with a message, such as "EnumTag expects an enum", which the compiler reports at the `@derive`.

`@deriver(expand_derives: [...])` bundles several derives under one name; `@derive(std.Enum)` is such a bundle.
