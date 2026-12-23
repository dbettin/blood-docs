---
title: Basics
description: Files, namespaces, variables, numbers, strings and visibility.
---

## Files and namespaces

Every `.blood` file belongs to one package, the folder with the nearest `package.blood`. Inside a file, `namespace a.b` names everything up to the next `namespace` line or the end of the file.

There are no imports. You reach any public definition by its full dotted path, such as `std.text.join` or `http.Client`. A few common standard library names are marked `@prelude` and work bare: `Vec`, `Option`, `Result`, `Map`, `Set`, `Box`, `Ordering`, `NotFound`, `Eq`, `Copy`, `Shared`, `Mutex` and `Atomic`.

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

Paths use dots, never `::`. A function named `Line.total` whose first parameter is a `Line` is a method, so you can call it as `line.total(3)`. Constructors follow the same pattern: `T.new`, `T.with_capacity(n)`, `T.from_*`, and `T.open` for a resource.

Only `//` and `///` comments exist; `/* */` is a syntax error. Statements end at the end of the line, with no `;`. An empty block is `{}`.

## Variables

`let` makes a variable, and you can always reassign it. There's no `let mut`.

```blood
test "let is reassignable" {
    let total: u64 = 0
    total += 5
    total *= 2
    assert total == 10
}
```

Every compound assignment exists: `+= -= *= /= %= |= &= ^= <<= >>=`.

Parameters are different: they're read-only borrows unless the signature says `mut` or `move`. See [Ownership](ownership).

## Constants

```blood
const MAX_LINES: u64 = 100
const KEY: [u8; 3] = b":id"

test "constants" {
    assert MAX_LINES > 0 && KEY.len() == 3
}
```

A `const` is computed at compile time, by running Blood code if it has to. See [Compile-time code](comptime).

## Numbers

| Type | Holds |
|---|---|
| `u8 u16 u32 u64` | Unsigned integers. There's no `usize`; lengths and indexes are `u64`. |
| `i8 i16 i32 i64` | Signed integers |
| `f16 f32 f64` | Floating point |
| `bool` | `true` or `false` |

A bare literal such as `3` takes its type from where it goes. If nothing fixes the type, the checker refuses it with `untyped_literal`:

```blood refused=untyped_literal
test "no type for the literal" {
    let count = 3
    assert count > 1
}
```

Annotate the binding (`let count: u64 = 3`) or suffix one literal (`3u64`). Usually the context decides and you write neither: `x + 1`, `v.push(4)` and `assert n == 0` all work. Underscores group digits: `16_777_216`.

Character literals such as `'\n'`, `','` and `'a'` are ASCII codes that take their slot's integer type, so you can compare a `u8` with `','` directly. There's no `b'x'`.

### Arithmetic is checked

`+`, `-`, `*` and unary `-` trap on overflow in every build mode, including release builds. Division by zero and a shift past the type's width trap too.

```blood
test "checked and wrapping arithmetic" {
    let big: u8 = 250
    assert (big.checked_add(10) ?? 0) == 0
    assert big.wrapping_add(10) == 4
}
```

When you want wrapping, say so: `wrapping_add` and friends for one operation, or `@overflow(wrap)` on a whole function. `checked_add` fails with `std.Overflow` instead of trapping, and `saturating_add` stops at the limit. `??` binds loosely, so wrap it in parentheses before comparing. `/` truncates toward zero and `%` takes the sign of the left operand.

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

Integer conversions keep the low bits and never trap. Float to integer conversions truncate toward zero and saturate: NaN becomes 0. When a value might not fit and that matters, check it first.

Comparing unsigned integers of different widths works without a conversion: `i < x` with `i: u32` and `x: u64` widens `i`. Arithmetic never widens implicitly.

### Bit operations

`popcount`, `leading_zeros`, `trailing_zeros`, `rotate_left`, `rotate_right`, `reverse_bits`, `swap_bytes`, `saturating_add`, `mul_wide` and similar are methods on the integer types. `>>` is arithmetic on signed integers and logical on unsigned ones.

## Operators

From tightest to loosest:

| Level | Operators |
|---|---|
| Unary | `-x` `!x` `~x` |
| Multiply | `*` `/` `%` |
| Add | `+` `-` |
| Shift | `<<` `>>` |
| Bitwise | `&`, then `^`, then `\|` |
| Compare | `<` `<=` `>` `>=`, then `==` `!=` |
| Pattern test | `is` |
| Logic | `&&`, then `\|\|` |
| Default | `??` (right-associative) |
| Assign | `=` and compound forms |

`==` and `!=` go through the `Eq` trait and comparisons through `Ord`, so your own types can use them. Arithmetic operators can't be overloaded.

## Strings

`str` is UTF-8 text. `$name` inserts a variable and `${expr}` any expression whose type implements `Show`:

```blood
pub struct User { name: str, age: u64 }

test "interpolation" {
    let u = User { name: "Ada", age: 36 }
    let line = "${u.name} turns ${u.age + 1}"
    assert line == "Ada turns 37"
    assert "$$5" == "$5"
}
```

`"$u.name"` would insert `u` and then the text `.name`. Use braces for anything longer than a name. `$$` is a literal dollar sign.

| Literal | Meaning |
|---|---|
| `"hi $name"` | Text with interpolation and escapes such as `\n` |
| `r"C:\path"` or `r#"say "hi""#` | Raw text: no escapes, no interpolation |
| `"""` on its own line | A block string. The closing line's indentation is stripped, and it still interpolates. |
| `b"AB\x00"` | A fixed byte array, `[u8; 3]` |
| `c"name"` | A NUL-terminated C string for FFI |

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

A `str` of up to 23 bytes is stored inline and never allocates. More on text and bytes in [Text and bytes](text-bytes).

## Visibility

Mark what other packages may use with `pub`, and what stays inside with `priv`.

```blood show
pub struct Account {
    pub id: u64
    priv balance: i64    // other packages can't build an Account or write this field
}

priv fn helper() {}      // only this package sees it
```

Bare items are public today, but that will change, so mark new items `pub` or `priv` explicitly. A `priv` field stops other packages from constructing the struct, updating it or writing the field. Files in the same package and namespace can call each other's `priv` functions by their short name.

## Names

Types, variants, traits and services are `UpperCamelCase`. Everything else is `snake_case`. A keyword used as a name is written `r#name`, such as `std.r#test`. The [style page](style) has the naming conventions Blood's own code follows.
