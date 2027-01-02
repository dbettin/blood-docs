---
title: Derive
description: Write @derive above a type and the compiler generates code for it, like equality checks or JSON encoding.
---

Code that compares two structs field by field, or turns one into JSON, is easy to get wrong when you write it by hand. You list the traits you want in `@derive(...)`, and the compiler generates that code from the type's definition.

## Available derives

Each derive is a Blood function that runs at compile time. The compiler checks the generated code the same way it checks yours. When the type changes, the code is generated again.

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

The `@std.Json` attributes on a field change how it's written. If you don't want to map the JSON to a type, use `std.json.Value`, `Doc`, `Cursor`, `Pull`, `Framer` or `Writer` from [JSON](json) instead.

Some options go on a field or variant. Others go on the type itself, on their own line under `@derive`. You can write a true/false option bare: `@std.Json(default)` means `default: true`.

| Option | Where | Effect |
|---|---|---|
| `rename: "key"` | Field or variant | Uses `key` as the JSON name |
| `alias: "key"` | Field | Also accepts `key` when decoding |
| `omit_empty` | Field | Leaves the key out when the value is `None`, `""` or an empty `Vec` or `Map` |
| `default` | Field | Fills a missing key with `std.Default.default()` |
| `flatten` | Field | Writes a nested struct's keys into the enclosing object |
| `raw` | `str` field | Holds one JSON value as text and writes it unquoted |
| `rename_all: "camelCase"` | Type | Renames every field, or every variant of an enum. Also `snake_case`, `kebab-case`, `lowercase`, `UPPERCASE`, `PascalCase` and `SCREAMING_SNAKE_CASE` |
| `rename_all_fields: "..."` | Enum | Renames the fields inside every variant |
| `tag: "type"` | Enum | Writes the variant name as a `"type"` key inside the object |
| `transparent` | Struct with one field | Writes the struct as its field's value, with no object around it |
| `deny_unknown_fields` | Type | Fails decoding on a key the type doesn't have, instead of skipping it |

```blood
@derive(std.Json, Eq, Show)
@std.Json(rename_all: "camelCase", deny_unknown_fields)
pub struct Job {
    job_id: u64,
    @std.Json(alias: "owner") created_by: str,
    @std.Json(default) retries: u32,
    @std.Json(raw) payload: str,
}

@derive(std.Json, Eq, Show)
@std.Json(transparent)
pub struct UserId { id: u64 }

@derive(std.Json, Eq, Show)
@std.Json(tag: "type")
pub enum Event { Started { at: u64 }, Stopped }

test "json options" {
    let j = Job { job_id: 7, created_by: "ann", retries: 0, payload: r#"{"a":[1,2]}"# }
    assert std.json.encode(j) == r#"{"jobId":7,"createdBy":"ann","retries":0,"payload":{"a":[1,2]}}"#
    let back = std.json.decode<Job>(r#"{"jobId":7,"owner":"bo","payload":[true]}"#)?
    assert back.created_by == "bo" && back.retries == 0 && back.payload == "[true]"
    assert (try std.json.decode<Job>(r#"{"jobId":7,"owner":"bo","payload":1,"x":1}"#)) is .Err(_)
    assert std.json.encode(UserId { id: 42 }) == "42"
    assert std.json.encode(Event.Started { at: 5 }) == r#"{"type":"Started","at":5}"#
}
```

## Names for enum variants

```blood
@derive(std.Name, Copy)
pub enum Level { Debug, Warn, @std.Name(text: "fatal_error") Fatal }

test "variant names" {
    assert Level.Warn.name() == "warn"
    assert Level.Fatal.name() == "fatal_error"
}
```

## Defaults and printing

A derived `Default` for an enum returns the variant marked `@std.Default(default)`. A derived `Show` prints each field through its own `Show`, unless the field names a function with `@std.Show(show: f)`. That function takes the field's value and the string to append to:

```blood
@derive(std.Default, Eq, Show, Copy)
pub enum Speed { Slow, @std.Default(default) Normal, Fast }

fn hidden(x: str, mut s: str) { s.push("***") }

@derive(Show)
pub struct Login { user: str, @std.Show(show: hidden) password: str }

test "default variant and custom field printing" {
    let d: Speed = std.Default.default()
    assert d == Speed.Normal
    assert "${Login { user: "ann", password: "open sesame" }}" == "Login { user: ann, password: *** }"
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

A flag left off the command line takes the field's default value. If parsing fails, `cli.parse` fails with `cli.Usage`. Pass that to `cli.report(u)` to print the usage text and get an exit code back.

For subcommands, derive `cli.Command` on an enum. Each variant becomes a subcommand, named in kebab case.

- A variant that holds only a command type can leave its field unnamed, as `Add(Add)` does.
- With `@derive(cli.Value)`, a fieldless enum such as `Format` can be an argument's type.
- A `Vec` field lets the user pass its flag more than once, like `-t` here:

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

In `main`, call `cli.run<Notes> { n => ... }`. It parses the process's arguments and prints help and errors itself, then calls the closure with the result. The full list of attributes, along with environment variables, error styles and shell completions, is in [Command-line apps](command-line-apps).

## Configuration

`@derive(config.Config)` reads a struct from the settings the `config` package loads from TOML, `.env` files, environment variables and overrides. Each field reads the key with its own name.

- `@config.Config(key: "server.port")` reads a different key.
- Add `env: "PORT"` to name a key that takes priority over it whenever it's present.
- A field with a default can be missing.
- A missing `Option` field is `.None`.

```blood
@derive(config.Config)
pub struct Settings {
    @config.Config(key: "server.host") host: str,
    @config.Config(key: "server.port", env: "PORT") port: u16 = 8080,
    debug: bool = false,
}

test "keys, env names and defaults" {
    let toml = "[server]\nhost = \"0.0.0.0\"\nport = 9000\n"
    let s: Settings = config.Loader.new()
        .with_toml_str(toml, "app.toml")
        .with_override_pairs([("PORT", "7000")])
        .decode<Settings>()?
    assert s.host == "0.0.0.0" && s.port == 7000 && !s.debug
}
```

`env` doesn't read the process environment itself. Load the variables first with `Loader.with_env_keys` or `with_env_prefixed`.

A value that's present but wrong, like `PORT=abc`, fails instead of falling back to `key`. The error names the key without printing the value.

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

`Star.SoA` stores all the `x` values in one `Vec` and all the `y` values in another. That layout is faster when a loop reads one field of many items. It has `push`, `pop`, `get_view`, `set`, `swap_remove`, views and an iterator.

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

Because integers are variable-length and signed ones are zigzag-encoded, this message takes 6 bytes. Decoding refuses non-canonical input.

## C declarations

```blood
@repr(C) @derive(abi.C, Copy)
pub struct Quad { x: f32, y: f32, color: u32 }

test "a C declaration from a Blood type" {
    let decl = abi.C.c_decl(Option<Quad>.None)
    assert decl.contains("uint32_t color")
}
```

`abi.c_header` joins declarations into a header file. When C code and Blood code [call each other](ffi), both then use one definition of the layout.

## HTTP and SQL

A [service](effects) is a named set of operations that a function lists in its `needs`. `@derive(http.Api)` on a service generates a router and a typed client for [HTTP APIs](http). `@derive(sql.Row)` maps [SQL](sql) query results to a struct.

## Writing a deriver

A trait names the function that derives it with `@deriver`. That function receives a `std.meta.Schema` describing the type. It returns a plan of definitions to add, and it runs at compile time under a [budget](comptime#budgets):

```blood show
@deriver(std.meta.derive_name, attrs: std.NameAttrs, uses: [std.text.concat])
pub trait std.Name {
    fn name(x: Self) -> str from {};
}
```

A deriver builds code with `quote { ... }`. Inside the quote, `$x` splices in one piece of code and `..$arms` splices in a list. This is part of the deriver that numbers enum variants:

```blood show
let x: std.meta.Expr = std.meta.param(mut b, 0u32)
quote { match $x { ..$arms } }
```

A deriver sees only the definitions its schema reached. It can't invent names or look into unrelated code.

To refuse a type, a deriver declares `fails { std.meta.Refused }` and fails with `std.meta.Refused { field, reason }`. The compiler reports the reason, such as "EnumTag expects an enum", at the `@derive`.

`@deriver(expand_derives: [...])` bundles several derives under one name. `@derive(std.Enum)` is one of these bundles.

### Your own attributes

You can't declare a free-standing `@name` in Blood: every attribute belongs to a trait. List the keys the attribute takes in a struct, and pass that struct to `@deriver` as `attrs:`. Any field, variant or type header that derives the trait can then carry the attribute.

This deriver lists a struct's column names. On a field, `@Columns(name: ...)` changes its name in the list and `@Columns(skip: true)` leaves it out. On the type, `sep:` sets the separator:

```blood
pub struct ColumnAttrs {
    pub name: str = "",
    pub skip: bool = false,
    pub sep: str = ", ",
}

@deriver(derive_columns, attrs: ColumnAttrs)
pub trait Columns {
    fn columns() -> str
}

@budget(max_steps: 200000)
pub fn derive_columns(s: std.meta.Schema) -> std.meta.DerivePlan fails { std.meta.Refused } {
    let std.meta.DefShape.Struct { fields, .. } = std.meta.def_info(s, s.target).shape else {
        fail std.meta.Refused { field: "", reason: "Columns expects a struct" }
    }
    let sep = std.meta.attr_str(std.meta.def_attrs(s, s.target), "sep", ", ")?
    let names: Vec<str> = []
    for f in fields {
        if std.meta.attr_bool(f.attrs, "skip")? { continue }
        names.push(std.meta.attr_str(f.attrs, "name", f.name)?)
    }
    let joined = std.text.join(names, sep)
    let b = std.meta.builder(s)
    std.meta.emit_one(b, "columns", .Default, quote { $joined })
}

@derive(Columns)
pub struct User {
    id: u64,
    @Columns(name: "user_name") name: str,
    @Columns(skip: true) password_hash: str,
}

@derive(Columns)
@Columns(sep: " | ")
pub struct Point { x: i64, y: i64 }

test "field attributes rename and skip columns" {
    assert Columns.columns<User>() == "id, user_name"
    assert Columns.columns<Point>() == "x | y"
}
```

Because the deriver joins the names at compile time, `columns()` returns a string literal.

A field's attributes are in `f.attrs` and a variant's are in `v.attrs`. To get the type's own, call `std.meta.def_attrs(s, s.target)`. Read them with these functions from `std.meta`:

| Function | Returns |
|---|---|
| `attr_str(attrs, key, default)` | A string value |
| `attr_int(attrs, key, default)` | An integer value |
| `attr_bool(attrs, key)` | A true/false value, `false` when absent |
| `has_attr(attrs, key)` | Whether the key was written |
| `attr_variant(attrs, key)` | A fieldless variant written as `.Name` |
| `attr_fn(attrs, key)` | A function the user named, to call from generated code |

The compiler checks every attribute against the struct before the deriver runs. Each of these errors points at the `@derive`:

| Mistake | Error |
|---|---|
| A misspelled key | `unknown attribute key nmae` |
| A wrong value type | ``attribute key `skip` expects `bool`, got `str` `` |
| Deriving `Columns` on an enum | `Columns expects a struct` |

A key with the same name as one of the trait's functions can also take a function. That's how `@std.Show(show: f)` works. `std.meta.call_or_override` writes a call to that function, or to the trait's own when the key isn't set.

### Sharing another trait's attributes

Two traits can read the same attributes. With `attr_owner: Columns`, a deriver reads the `@Columns(...)` settings, and users don't have to write a second attribute.

`std.FromName` does this with `@std.Name`. One `text:` then sets the name for both printing and parsing.

### Generating extra functions and types

A deriver normally writes one implementation of its trait. To also add functions, structs, enums, constants, layers (implementations of a service) or other impls, declare their names in `outputs:` and return `std.meta.items(b, [...])` instead of `emit`:

```blood
#> pub struct ColumnAttrs { pub name: str = "", pub skip: bool = false, pub sep: str = ", " }
#> @deriver(derive_columns, attrs: ColumnAttrs)
#> pub trait Columns { fn columns() -> str }
#> @budget(max_steps: 200000)
#> pub fn derive_columns(s: std.meta.Schema) -> std.meta.DerivePlan fails { std.meta.Refused } {
#>     let std.meta.DefShape.Struct { fields, .. } = std.meta.def_info(s, s.target).shape else {
#>         fail std.meta.Refused { field: "", reason: "Columns expects a struct" }
#>     }
#>     let sep = std.meta.attr_str(std.meta.def_attrs(s, s.target), "sep", ", ")?
#>     let names: Vec<str> = []
#>     for f in fields {
#>         if std.meta.attr_bool(f.attrs, "skip")? { continue }
#>         names.push(std.meta.attr_str(f.attrs, "name", f.name)?)
#>     }
#>     let joined = std.text.join(names, sep)
#>     let b = std.meta.builder(s)
#>     std.meta.emit_one(b, "columns", .Default, quote { $joined })
#> }
#>
@deriver(derive_column_count, attr_owner: Columns, outputs: ["fn {T}.column_count"])
pub trait ColumnCount {}

@budget(max_steps: 200000)
pub fn derive_column_count(s: std.meta.Schema) -> std.meta.DerivePlan fails { std.meta.Refused } {
    let info = std.meta.def_info(s, s.target)
    let std.meta.DefShape.Struct { fields, .. } = info.shape else {
        fail std.meta.Refused { field: "", reason: "ColumnCount expects a struct" }
    }
    let n: u64 = 0
    for f in fields {
        if !std.meta.attr_bool(f.attrs, "skip")? { n = n + 1 }
    }
    let b = std.meta.builder(s)
    let count = std.meta.Item.Fn {
        name: "${info.name}.column_count",
        params: [],
        return_type: std.meta.u64_ty(mut b),
        needs: [],
        overflow: .Default,
        body: quote { $n },
    }
    std.meta.items(b, [count])
}

@derive(Columns, ColumnCount)
pub struct Account {
    id: u64,
    @Columns(skip: true) token: str,
    email: str,
}

test "a companion function next to the type" {
    assert Columns.columns<Account>() == "id, email"
    assert Account.column_count() == 2
}
```

An `outputs` pattern can use these placeholders:

| Placeholder | Stands for |
|---|---|
| `{T}` | The type's name. |
| `{attr:key}` | A value set in the type's attribute. |
| `{op}` | Each operation, when the target is a service. |

A trait that has methods lists `"default"` in `outputs` for its own impl. A deriver that returns an item `outputs` doesn't name fails with `trait has no declared @deriver outputs`.

`std.SoA` uses `outputs` to write `Particle.SoA`, and `http.Api` uses it for its router and client. `forward_derives: ["{T}.SoA"]` makes a generated type derive the same `std.Json`, `Eq` and `Show` as the target.

`@derive` also works on a function or a service. The deriver then reads a `DefShape.Fn` or `DefShape.Service`. `@derive(abi.C)` on a function and `@derive(http.Api)` on a service work this way.

Such a deriver returns `std.meta.define(...)` for one new function, or items such as a layer.

### `@deriver` options

| Option | Purpose |
|---|---|
| First argument | The function that writes the code |
| `attrs: S` | The struct listing the keys users may write in the trait's attribute |
| `attr_owner: Trait` | Use another trait's attribute instead of having one of its own |
| `uses: [...]` | Functions and types the generated code calls. The deriver gets each with `std.meta.declared_use` |
| `outputs: [...]` | Names of the extra functions and types the deriver writes |
| `forward_derives: [...]` | Generated types that copy the target's `std.Json`, `Eq` and `Show` derives |
| `expand_derives: [...]` | Other derives to run in its place, with no function of its own |

### Forwarding a trait through an enum

`std.meta.derive_dispatch` is a ready-made deriver for your own traits. Put it on the trait, then derive the trait on an enum whose variants each hold one type that implements it.

Each generated method matches on the variant and calls the payload's own implementation. You can use the enum where you'd otherwise use a trait object, and it needs no heap allocation or vtable:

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

`derive_dispatch` also works on a struct with one field. It refuses generic types. Since 0.0.21 it declares `fails { std.meta.Refused }`, and any deriver that calls it must declare that too.
