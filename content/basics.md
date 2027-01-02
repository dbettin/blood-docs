---
title: Basics
description: Most of Blood's syntax fits in one table. Each row links to the page that explains it.
---

A Blood file holds functions, types and tests side by side. You don't write imports, and a line doesn't need a semicolon at the end.

## Syntax summary

<div class="glance">

| Idea | Looks like | What to know |
|---|---|---|
| [Variable](#variables) | `let n: u64 = 3` | You can always reassign it. There's no `let mut` |
| [Function](functions) | `fn twice(n: u64) -> u64 { n * 2 }` | The last expression is the result |
| [Text](#strings) | `"hi $name"` | `$name` puts a variable in the string |
| [Struct](types) | `struct Point { x: u64, y: u64 = 0 }` | Fields can have defaults |
| [Method](methods) | `fn Point.sum(p: Point) -> u64 { ... }` | Call it as `p.sum()` |
| [Enum](types#enums) | `enum Shape { Dot, Circle(u64) }` | Each variant can carry its own data |
| [Match](patterns) | `match s { .Dot => 0, .Circle(r) => r }` | The compiler refuses a match that misses a case |
| [Condition](if) | `if n > 9 { "big" } else { "small" }` | It has a value, like a Rust `if` |
| [Pattern test](patterns#is) | `if x is .Some(v) { v } else { 0 }` | `x is .Some(v)` is a `bool`, and `v` exists inside the branch |
| [Loop](for) | `for x in xs { total += x }` | Borrows each item and leaves the list as it was |
| [Comprehension](comprehensions) | `[x * 2 for x in xs if x > 1]` | Builds a new `Vec` from a loop and a filter |
| [List and map](std#collections) | `let xs: Vec<u64> = [1, 2]` | `Vec` is the list, and `Map` and `Set` need no import either |
| [Missing value](types) | `let n = found ?? 0` | `Option` holds a value or nothing, and `??` fills the gap. There's no null |
| [Error](errors) | `fn load() -> str fails { TooBig }` | The signature lists what can go wrong, and `?` passes it on |
| [Ownership](ownership) | `add(mut xs, 3)` | A function only reads what you pass, unless you say `mut` or `move` |
| [Effect](effects) | `fn save() needs { std.sys.Fs }` | `needs` lists the outside services a function uses, such as files or the clock |
| [Rule on a type](refinement-contracts) | `type Percent = u64 where self <= 100` | A literal that breaks the rule doesn't compile |
| [Tasks](structured-concurrency) | `all { users()?, orders()? }` | Runs both at once and waits for both |
| [Test](testing) | `test "doubles" { assert twice(2) == 4 }` | Goes next to the code, and `blood test` runs it |

</div>

## Files and namespaces

- A package is a folder with a `package.blood`. Each `.blood` file belongs to the nearest one above it.
- `namespace a.b` puts every definition after it in `a.b`, until the next `namespace` line or the end of the file.
- There are no imports. You reach any public definition by its full dotted path, such as `std.text.join` or `http.Client`.

### Names that need no path

The standard library marks its most common names `@prelude`, so you can write `Vec` where the full name is `std.Vec`:

| Kind | Names |
|---|---|
| Values that may be missing or fail | `Option` `Result` `NotFound` `Malformed` |
| Collections | `Vec` `Map` `Set` |
| Memory | `Box` `Arena` |
| Sharing between tasks | `Shared` `Mutex` `Atomic` |
| Comparing and printing | `Eq` `Ord` `Ordering` `Hash` `Show` |
| Making and copying | `Default` `Copy` `Clone` |
| What a type may do | `Discard` `Portable` `Shareable` `Storable` |

In the last three rows, every name is a trait except `Ordering`, which is an enum. `Arena` is a [service](effects).

### A file

```blood
namespace shop.cart

/// A line in a shopping cart. `///` above a definition is its doc comment.
pub struct Line { sku: str, qty: u64 = 1 }

// A plain comment runs to the end of the line.
pub fn Line.total(l: Line, price: u64) -> u64 { l.qty * price }

test "Line.total multiplies" {
    let line = Line { sku: "tea" }
    assert line.total(3) == 3
}
```

Paths use dots, never `::`. A function named `Line.total` whose first parameter is a `Line` is a method, called as `line.total(3)`. Constructors follow the same pattern: `T.new`, `T.with_capacity(n)`, `T.from_*`, and `T.open` for a resource.

Comments are `//` and `///` only. `/* */` is a syntax error.

A statement ends at the end of its line. You need `;` only to put two statements on one line. An empty block is `{}`.

## Variables

`let` makes a variable that you can always reassign. There's no `let mut`.

```blood
test "let is reassignable" {
    let total: u64 = 0
    total += 5
    total *= 2
    assert total == 10
}
```

The compound assignments are `+= -= *= /= %= |= &= ^= <<= >>=`.

Parameters are [read-only borrows](ownership) unless the signature says `mut` or `move`.

## Constants

```blood
const MAX_LINES: u64 = 100
const KEY: [u8; 3] = b":id"

test "constants" {
    assert MAX_LINES > 0 && KEY.len() == 3
}
```

The compiler works out a `const` at compile time. If the value comes from a function call, it [runs that Blood code](comptime) during the build.

## Numbers

| Type | Holds |
|---|---|
| `u8 u16 u32 u64` | Unsigned integers. There's no `usize`. Lengths and indexes are `u64`. |
| `i8 i16 i32 i64` | Signed integers |
| `f16 f32 f64` | Floating point |
| `bool` | `true` or `false` |

A bare literal such as `3` takes its type from where it goes. If nothing decides the type, the compiler refuses the literal with `untyped_literal`:

```blood refused=untyped_literal
test "no type for the literal" {
    let count = 3
    assert count > 1
}
```

To fix it, annotate the binding (`let count: u64 = 3`) or put a suffix on the literal (`3u64`). Usually the surrounding code decides and you write neither: `x + 1` and `v.push(4)` compile as they are.

```blood
test "number literals" {
    assert 0xFFu8 == 255
    assert 0o755u32 == 493
    assert 0b1010_0101u8 == 165
    let big: f64 = 1.5e3
    assert big == 1500.0
    let half = 0.5f32
    assert half * 4.0 == 2.0
}
```

Integers can be hex (`0x`), octal (`0o`) or binary (`0b`). Underscores group digits, as in `16_777_216`.

Any integer suffix from `u8` to `i64` works, and floats take `f32` or `f64`. A literal too big for its type, such as `256u8`, is a compile error.

A character literal such as `'\n'` or `','` is an integer. It takes its type from where you use it, which lets you compare a `u8` with `','` directly. There's no `b'x'`.

Since 0.0.21 a character literal can be any Unicode scalar, but one outside ASCII needs a `u32`. `let c: u32 = 'é'` is 233. The same literal in a `u8` is refused with `literal_out_of_range`.

### Arithmetic is checked

`+`, `-`, `*` and unary `-` trap on overflow in every build mode, release builds included. A trap stops the program and prints where it happened. Division by zero and a shift past the type's width trap too.

```blood
test "checked and wrapping arithmetic" {
    let big: u8 = 250
    assert (big.checked_add(10) ?? 0) == 0
    assert big.wrapping_add(10) == 4
}
```

| To | Use |
|---|---|
| Wrap a single operation | `wrapping_add` or another `wrapping_` method |
| Make all arithmetic in a function wrap | `@overflow(wrap)` on the function |
| Fail with `std.Overflow` instead of trapping | `checked_add` |
| Stop at the limit | `saturating_add` |

`??` binds more loosely than `==`. Put the `??` expression in parentheses before you compare it, as the test does.

`/` truncates toward zero. `%` takes the sign of the left operand.

### Conversions

There's no `as`. Convert with methods:

```blood
test "conversions" {
    let n: i64 = -1
    assert n.to_u8() == 255
    let f: f64 = 3.9
    assert f.to_i64() == 3
    let wide: u64 = 300
    assert wide.to_u8() == 44
}
```

An integer conversion keeps the low bits and never traps. If a value might not fit, check it before you convert.

Converting a float to an integer truncates toward zero and saturates at the type's limits (NaN becomes 0). Text, bytes and your own types convert with other methods, listed on [Conversions](conversions).

Comparing unsigned integers of different widths works without a conversion: `i < x` with `i: u32` and `x: u64` widens `i`. Arithmetic never widens implicitly.

### Bit operations

`popcount`, `leading_zeros`, `trailing_zeros`, `rotate_left`, `rotate_right`, `reverse_bits`, `swap_bytes`, `saturating_add`, `mul_wide` and similar are methods on the integer types. `>>` is arithmetic on signed integers and logical on unsigned ones.

### Fused multiply-add

The compiler never fuses `a * b + c` into one instruction, in any build mode. Because it always rounds twice, a float result is the same on every target. When you want a single rounding, or the hardware FMA instruction, call `std.f64.fma(a, b, c)` (or `std.f32.fma`):

```blood
test "fma rounds once" {
    let a: f64 = 0.1
    assert a * 10.0 - 1.0 == 0.0
    assert std.f64.fma(a, 10.0, -1.0) != 0.0
}
```

## Operators

Blood's operators bind in nearly the same order as Rust's. [Operators](operators) lists every one, with the precedence table and the few places Blood differs from Rust and C.

You can't overload operators. `+` and the other arithmetic operators work only on built-in types. Your own types get `==` once they have `Eq`, and `<` once they have `Ord`.

## Expressions

In Blood, `if`, `match`, `loop` and `try ... catch` are [expressions](control-flow), so you can put any of them on the right of `let`. A plain `{ }` block is one too, and its value is its last expression. A function body is a block, which is why most functions end without `return`:

```blood
test "if gives a value" {
    let n: u64 = 12
    let parity = if n % 2 == 0 { "even" } else { "odd" }
    assert parity == "even"
}
```

## Strings

[`str`](strings) is UTF-8 text. `$name` inserts a variable and `${expr}` any expression whose type implements `Show`:

```blood
pub struct User { name: str, age: u64 }

test "interpolation" {
    let u = User { name: "Ada", age: 36 }
    let line = "${u.name} turns ${u.age + 1}"
    assert line == "Ada turns 37"
    assert "$$5" == "$5"
}
```

`"$u.name"` would insert `u` followed by the text `.name`, so use braces for anything longer than a plain name. `$$` is a literal dollar sign.

| Literal | Meaning |
|---|---|
| `"hi $name"` | Text with interpolation and escapes such as `\n` |
| `r"C:\path"` or `r#"say "hi""#` | Raw text, without escapes or interpolation |
| `"""` on its own line | A block string. The closing line's indentation is stripped, and it still interpolates. |
| `b"AB\x00"` | A fixed byte array, `[u8; 3]` |
| `c"name"` | A NUL-terminated C string for FFI |

Text and character literals take the escapes `\n`, `\r`, `\t`, `\0`, `\\`, `\"`, `\'`, `\xNN` for an ASCII byte and `\u{E9}` for any Unicode scalar. In a `b"..."` literal, `\xNN` can be any byte and `\u{...}` isn't allowed. `\$` isn't an escape: write `$$`.

```blood
test "escapes" {
    assert "\x41\u{E9}" == "Aé"
    let quote: u8 = '\''
    assert quote == 39
}
```

A block string also drops the newline right before the closing `"""`. To end the text with a newline, leave an empty line above the closing `"""`:

```blood
test "block strings" {
    let name = "Ada"
    let s = """
        hi $name
          indented
        """
    assert s == "hi Ada\n  indented"
    let t = """
        one

        """
    assert t == "one\n"
}
```

There's no `+` on strings. Append with `push`:

```blood
test "building text" {
    let s = "a"
    s.push("b")
    std.text.push_u64(mut s, 42)
    assert s == "ab42"
    assert std.text.join(["x", "y", "z"], ", ") == "x, y, z"
}
```

A `str` of up to 23 bytes is stored inline and never allocates.

### Tagged strings

A name right before the opening quote makes a tagged string: `tag"..."` or `tag"""..."""`. Each `$value` in it is a hole, and the tag decides what the hole becomes. The text you write around the holes is passed through as trusted.

| Tag | Builds | Holes become | Fails with |
|---|---|---|---|
| `std.url"..."` | A URL `str` | Percent-encoded for their part of the URL | `std.Malformed` |
| `std.sys.ShBuilder"..."` | A `std.sys.Command`, run with no shell | One argument each, never split | `std.sys.ShError` |
| `sql"..."` | A query | Bound parameters, see [SQL](sql#parameters-in-sql-strings) | Never. Errors surface when the query runs |
| `html"..."` | `html.Html` | Escaped for where they appear | Never. `html.strict"..."` fails with `html.Error` |

`sql` and `html` come from packages. A plain `"https://.../$name"` doesn't encode `name`. Build the URLs you pass to the [HTTP client](http#calling-other-apis) with `std.url`.

```blood
test "tagged strings escape their holes" {
    let id = "a b/c"
    let url = std.url"https://example.com/users/$id?q=${"x&y"}"?
    assert url == "https://example.com/users/a%20b%2Fc?q=x%26y"

    let msg = "fix: it's done; rm -rf /"
    let cmd = std.sys.ShBuilder"git commit -m $msg"?
    assert cmd.program == "git"
    assert cmd.args.len() == 3
    assert cmd.args[2] == msg
}
```

To read or build a query string, use `std.url.QueryParams`, new in 0.0.29. It keeps keys in order and allows a key more than once. `parse` decodes the text and `to_str` encodes it:

```blood
test "a query string" {
    let q = std.url.QueryParams.parse("tag=a&tag=b&q=x%20y")?
    assert q.get("q") == .Some("x y")
    assert q.get_all("tag") == ["a", "b"]
    q.remove("tag")
    q.set("page", "2")
    assert q.to_str() == "q=x+y&page=2"
}
```

`set` replaces every value a key has, and `append` adds one more. `std.enc.percent_encode(bytes, .Component)` encodes one part by hand.

A tag that can fail reports its error once the whole string is built. `?`, `??`, `try` and `catch` apply to the tagged string as a unit. Since 0.0.26 you can put `catch` straight after the string, without `?`:

```blood
test "a tagged string that fails" {
    let url = std.url"" catch { std.Malformed { .. } => "no url" }
    assert url == "no url"
    let why = try { std.sys.ShBuilder"ls | wc"?.program } catch {
        std.sys.ShError.ShellMetachar { at, .. } => "metachar at $at"
        _ => "other"
    }
    assert why == "metachar at 3"
}
```

`$$` is still a literal dollar sign. A tagged string has no raw form, because `r"..."` takes no tag. A tag of your own is a builder type plus a `begin` function marked `@interpolator` ([Writing your own tag](strings#writing-your-own-tag)).

### Reading a URL

`std.url.parse` splits a URL into its parts and fails with `std.Malformed` if the text isn't a URL. It follows the rules browsers use (the WHATWG URL standard): the scheme and host come back in lower case, a default port is dropped, and `..` is folded out of the path.

```blood
test "the parts of a URL" {
    let u = std.url.parse("HTTPS://ada@Example.com:8443/docs/../api?tag=a%20b&page=2#top")?
    assert u.scheme == "https"
    assert u.userinfo == "ada"
    assert u.host == "example.com"
    assert u.port == .Some(8443)
    assert u.path == "/api"
    assert u.fragment == .Some("top")

    let query = u.query ?? ""
    assert std.url.query_param(query, "tag")? == "a b"
    assert (std.url.query_param(query, "sort") ?? "newest") == "newest"
    assert std.url.parse("https://example.com:443/")?.port is .None
}
```

`query` and `fragment` are `.None` when the URL has no `?` or `#`. `query_param` returns the first value of a key, decoded, and fails with `std.NotFound` if the key isn't there. To read every key, pass the query to `std.url.QueryParams.parse`.

`std.url.resolve(base, link)` follows a link the way a browser does: `resolve("https://example.com/docs/intro", "../api")` gives `https://example.com/api`. `std.url.encode_component(mut s, text)` appends `text` to `s`, percent-encoded for use as one part of a path or query.

## Visibility

Mark what other packages may use with `pub`, and what stays inside with `priv`.

```blood show
pub struct Account {
    pub id: u64
    priv balance: i64    // other packages can't build an Account or touch this field
}

priv fn helper() {}      // only this package sees it
```

An item with neither keyword is public today. That will change, so mark new items `pub` or `priv`.

Other packages can't construct a struct that has a `priv` field or update it, and they can't read or write that field. (Reading has been refused since 0.0.22.) Files in the same package and namespace can call each other's `priv` functions by their short name.

Since 0.0.29, `@sealed` closes a type without hiding it. Other packages can read a sealed struct's `pub` fields. They can't build one, update it with `..` or take it apart in a pattern, which leaves your own functions as the only way to make one.

On a trait or a service, `@sealed` stops other packages from adding implementations. Nobody outside can implement a sealed trait or provide a layer, which is an implementation, for a sealed service:

```blood show
@sealed
pub struct Token {
    pub id: u64          // other packages can read this
}

pub fn issue(id: u64) -> Token { Token { id } }

@sealed
pub trait Marker {}      // only this package and namespace can implement it
```

In another package, `lib.Token { id: 4 }` fails with `privacy_violation`, and so does `impl lib.Marker for Mine`.

An `impl` has no `pub` or `priv` of its own: other packages see it when they can see everything it names. If its trait, type or bounds name a `priv` item, it stays in your package.

## Names

Types, variants, traits and services are `UpperCamelCase`. Everything else is `snake_case`. Blood's own code follows the conventions on the [style page](style).

Some words are reserved and can't be used as names, such as `fn`, `match` and `test`. Write `r#name` to use one anyway, as in `std.r#test`.

Other words, such as `needs`, `from` and `all`, are keywords only where the grammar expects them. [Keywords](keywords) lists every one, with what it means.
