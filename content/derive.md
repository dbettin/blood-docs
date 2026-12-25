---
title: Derive
description: Write @derive above a type and the compiler fills in its equality, printing or JSON code.
---

Comparing two structs field by field, or turning one into JSON, is dull code that's easy to get wrong when you write it by hand. With `@derive` you name the trait you want, and Blood writes that code from the type's own definition.

## Available derives

Behind each `@derive(...)` is a Blood function that runs at compile time and writes the code. The compiler checks what it writes like code you wrote yourself, and regenerates it whenever the type changes, so the type and its code can't drift apart.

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

Other derives in `std` and Blood's packages:

| Derive | Generates |
|---|---|
| `std.BitFlags` | A distinct bit in a `u64` mask for each variant of a fieldless enum, up to 64 |
| `std.EnumTag` | The zero-based variant number of any enum, including ones with payloads |
| `std.Variants`, `std.FromName` | Every variant in order; parsing a variant from its name. `std.Enum` bundles these with `std.Name` |
| `cli.Value` | Reading a fieldless enum from a command-line argument, with its spellings listed in `--help` |
| `sql.Params`, `sql.Patch` | Binding a struct's fields as query parameters; a partial `UPDATE` that skips unchanged fields |
| `http.Route`, `http.Query` | A request handler from a function; decoding a query string |
| `config.Config` | A typed configuration decoder |
| `ui.Choice` | A fieldless enum as the options of a segmented control, radio group, tabs or select |
| `abi.Swift` | Swift declarations |

Derives work on generic types too. `@derive(Eq, Show) struct Pair<T> { ... }` writes one implementation used by every `Pair<T>`.

Since 0.0.20, `@derive` and method calls only resolve to traits and implementations you can see. A private trait or an implementation you haven't imported, in another package or in `std`, no longer takes over silently.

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

The `@std.Json` attributes on a field change how it's written, here renaming one key and leaving out an empty `Option`. For JSON you don't want to map to a type, `std.json.Cursor` walks a document without allocating, and `std.json.Doc` and `std.json.Pull` give tree and streaming access.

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

A flag left off the command line takes the field's default value. When parsing fails, `cli.parse` fails with `cli.Usage`, and `cli.report(u)` prints the usage text and returns an exit code.

To get subcommands, derive `cli.Command` on an enum, and each variant becomes a subcommand named in kebab case. A variant that holds only a command type can leave its field unnamed. `@derive(cli.Value)` lets a fieldless enum be an argument's type, and a `Vec` field takes the flag more than once:

```blood
@derive(Copy, Eq, cli.Value)
pub enum Format { Text, Json }

/// Add a note.
@derive(cli.Command)
pub struct Add {
    @cli.Command(positional: true, help: "The note") text: str,
    @cli.Command(short: "t", help: "Tags") tag: Vec<str> = [],
}

/// List notes.
@derive(cli.Command)
pub struct List {
    @cli.Command(help: "Output format") format: Format = .Text,
}

/// A notes tool.
@derive(cli.Command)
@cli.Command(name: "notes", version: "0.1.0")
pub enum Notes { Add(Add), List(List) }

test "subcommands" {
    let n = cli.parse<Notes>(["add", "buy milk", "-t", "home", "-t", "today"])?
    match n {
        .Add(a) => assert a.text == "buy milk" && a.tag.len() == 2
        .List(_) => assert false
    }
    let l = cli.parse<Notes>(["list", "--format", "json"])?
    assert l is .List(List { format: .Json })
}
```

In `main`, `cli.run<Notes> { n => ... }` parses the process's arguments, prints help and errors, and calls the closure with the result. [Command-line apps](command-line-apps) covers the rest: every attribute, environment variables, error styles and shell completions.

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

`abi.c_header` joins declarations into a header file, so C code and Blood code share one definition of the layout. [FFI](ffi) covers calling C from Blood.

## HTTP and SQL

[HTTP and SQL](http-sql) covers `@derive(http.Api)`, which generates both a router and a typed client from a service, and `@derive(sql.Row)`, which maps query results to a struct.

## Writing a deriver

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

A deriver can only see the definitions its schema reached, so it can't invent names or reach into unrelated code. It can refuse a type with a message, such as "EnumTag expects an enum", which the compiler reports at the `@derive`. A deriver that refuses declares `fails { std.meta.Refused }` and fails with `std.meta.Refused { field, reason }`.

`@deriver(expand_derives: [...])` bundles several derives under one name. `@derive(std.Enum)` is one of these bundles.

### Forwarding a trait through an enum

`std.meta.derive_dispatch` is a ready-made deriver for your own traits. Put it on the trait, then derive the trait on an enum whose variants each hold one type that implements it. Each method matches the variant and calls the payload's own implementation, so you can use it where you'd want a trait object, without a heap allocation or a vtable:

```blood
@deriver(std.meta.derive_dispatch)
pub trait Shape {
    fn area(s: Self) -> u64
}

@derive(Copy)
pub struct Square { side: u64 }

@derive(Copy)
pub struct Rect { w: u64, h: u64 }

impl Shape for Square { fn area(s: Self) -> u64 { s.side * s.side } }
impl Shape for Rect { fn area(s: Self) -> u64 { s.w * s.h } }

@derive(Copy, Shape)
pub enum AnyShape { Square(Square), Rect(Rect) }

test "each payload uses its own impl" {
    let shapes: Vec<AnyShape> = [.Square(Square { side: 3 }), .Rect(Rect { w: 2, h: 5 })]
    let total = shapes.fold(0) { acc, s => acc + s.area() }
    assert total == 19
}
```

It also works on a struct with one field, but it refuses generic types. Since 0.0.21 it declares `fails { std.meta.Refused }`, so a deriver that calls it must declare that too.
