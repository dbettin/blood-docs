---
title: Basics
description: Blood has no imports, so you call everything by its full path.
---

## Files and namespaces

Every `.blood` file belongs to one package, the folder with the nearest `package.blood`. Inside a file, `namespace a.b` names everything up to the next `namespace` line or the end of the file.

Blood has no imports, so you reach any public definition by its full dotted path, such as `std.text.join` or `http.Client`. A few common standard library names are marked `@prelude` and work bare: the types `Vec`, `Option`, `Result`, `Map`, `Set`, `Box`, `Ordering`, `NotFound`, `Malformed`, `Shared`, `Mutex` and `Atomic`, the traits `Eq`, `Ord`, `Hash`, `Show`, `Default`, `Copy`, `Clone`, `Discard`, `Portable`, `Shareable` and `Storable`, and the `Arena` service.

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

Only `//` and `///` comments exist, and `/* */` is a syntax error. A statement ends at the end of its line, and although `;` is accepted, you only need it to put two statements on one line. An empty block is `{}`.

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

Parameters, on the other hand, are [read-only borrows](ownership) unless the signature says `mut` or `move`.

## Constants

```blood
const MAX_LINES: u64 = 100
const KEY: [u8; 3] = b":id"

test "constants" {
    assert MAX_LINES > 0 && KEY.len() == 3
}
```

A `const` is computed at compile time, by [running Blood code](comptime) if it has to.

## Numbers

| Type | Holds |
|---|---|
| `u8 u16 u32 u64` | Unsigned integers. There's no `usize`. Lengths and indexes are `u64`. |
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

Integers can be hex (`0x`), octal (`0o`) or binary (`0b`). Every integer suffix from `u8` to `i64` works, and floats take `f32` or `f64`. A literal too big for its type, such as `256u8`, is a compile error.

Character literals such as `'\n'`, `','` and `'a'` are integers that take their slot's type, so you can compare a `u8` with `','` directly. Since 0.0.21 a character literal can be any Unicode scalar, but one outside ASCII needs a `u32` slot: `let c: u32 = 'é'` is 233, and the same literal in a `u8` is refused with `literal_out_of_range`. There's no `b'x'`.

### Arithmetic is checked

`+`, `-`, `*` and unary `-` trap on overflow in every build mode, including release builds. Division by zero and a shift past the type's width trap too.

```blood
test "checked and wrapping arithmetic" {
    let big: u8 = 250
    assert (big.checked_add(10) ?? 0) == 0
    assert big.wrapping_add(10) == 4
}
```

When you want wrapping, call `wrapping_add` or another `wrapping_` method for a single operation, or put `@overflow(wrap)` on a whole function. `checked_add` fails with `std.Overflow` instead of trapping, and `saturating_add` stops at the limit. Because `??` binds loosely, put the `??` expression in parentheses before you compare it, as the test does. `/` truncates toward zero and `%` takes the sign of the left operand.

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

Integer conversions keep the low bits and never trap, so check a value that might not fit before you convert it. Float to integer conversions truncate toward zero and saturate, and NaN becomes 0.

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

A `str` of up to 23 bytes is stored inline and never allocates. [Text and bytes](text-bytes) covers the rest of the string API.

## Visibility

Mark what other packages may use with `pub`, and what stays inside with `priv`.

```blood show
pub struct Account {
    pub id: u64
    priv balance: i64    // other packages can't build an Account or touch this field
}

priv fn helper() {}      // only this package sees it
```

Bare items are public today, but that will change, so mark new items `pub` or `priv` explicitly. A `priv` field stops other packages from constructing the struct, updating it, or reading or writing the field (reading has been refused since 0.0.22). Files in the same package and namespace can call each other's `priv` functions by their short name.

## Names

Types, variants, traits and services are `UpperCamelCase`. Everything else is `snake_case`.

These words are reserved, so you can't use them as names: `_`, `break`, `const`, `continue`, `else`, `ensures`, `enum`, `false`, `fn`, `for`, `if`, `let`, `loop`, `match`, `move`, `mut`, `namespace`, `priv`, `provide`, `recur`, `region`, `requires`, `return`, `self`, `Self`, `struct`, `test`, `true`, `try` and `while`. `recur` and `region` belong to old syntax but are still reserved. Other keywords, such as `needs`, `fails`, `catch`, `is`, `in`, `defer`, `scope`, `race` and `view`, only count where the grammar expects them, so they also work as ordinary names.

A reserved word used as a name is written `r#name`, such as `std.r#test` or `let r#region: u64 = 1`. The [style page](style) has the naming conventions Blood's own code follows.
