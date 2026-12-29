---
title: Basics
description: Most of Blood's syntax fits in one table. Each row links to the page that explains it.
---

A Blood file holds functions, types and tests side by side, with no imports and no semicolons at the ends of lines.

## Syntax summary

<div class="glance">

| Idea | Looks like | What to know |
|---|---|---|
| [Variable](#variables) | `let n: u64 = 3` | You can always reassign it. There's no `let mut` |
| [Function](functions) | `fn twice(n: u64) -> u64 { n * 2 }` | The last expression is the result |
| [Text](#strings) | `"hi $name"` | `$name` puts a variable in the string |
| [Struct](types) | `struct Point { x: u64, y: u64 = 0 }` | Fields can have defaults |
| [Method](functions) | `fn Point.sum(p: Point) -> u64 { ... }` | Call it as `p.sum()` |
| [Enum](types#enums) | `enum Shape { Dot, Circle(u64) }` | Each variant can carry its own data |
| [Match](patterns) | `match s { .Dot => 0, .Circle(r) => r }` | The compiler refuses a match that misses a case |
| [Condition](control-flow) | `if n > 9 { "big" } else { "small" }` | It gives back a value |
| [Pattern test](patterns#is) | `if x is .Some(v) { v } else { 0 }` | Gives a `bool`, and `v` exists inside the branch |
| [Loop](control-flow#for) | `for x in xs { total += x }` | Borrows each item and leaves the list as it was |
| [Comprehension](control-flow#comprehensions) | `[x * 2 for x in xs if x > 1]` | Builds a new `Vec` from a loop and a filter |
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

Blood has only `//` and `///` comments; `/* */` is a syntax error. A statement ends at the end of its line. You can write `;`, but you only need it to put two statements on one line. An empty block is `{}`.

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

To fix it, annotate the binding (`let count: u64 = 3`) or put a suffix on the literal (`3u64`). Most of the time the surrounding code decides and you write neither, so `x + 1` and `v.push(4)` work as they are. Underscores group digits, as in `16_777_216`.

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

Integers can be hex (`0x`), octal (`0o`) or binary (`0b`). Any integer suffix from `u8` to `i64` works. Floats take `f32` or `f64`. A literal too big for its type, such as `256u8`, is a compile error.

A character literal such as `'\n'` or `','` is an integer that takes its type from where you use it, so you can compare a `u8` with `','` directly. Since 0.0.21 a character literal can be any Unicode scalar. One outside ASCII needs a `u32`, though: `let c: u32 = 'é'` gives 233, and the same literal in a `u8` is refused with `literal_out_of_range`. There's no `b'x'`.

### Arithmetic is checked

`+`, `-`, `*` and unary `-` trap on overflow in every build mode, release builds included. A trap stops the program and prints where it happened. Division by zero and a shift past the type's width trap too.

```blood
test "checked and wrapping arithmetic" {
    let big: u8 = 250
    assert (big.checked_add(10) ?? 0) == 0
    assert big.wrapping_add(10) == 4
}
```

To wrap a single operation, call `wrapping_add` or another `wrapping_` method. To make all arithmetic in a function wrap, put `@overflow(wrap)` on it. `checked_add` fails with `std.Overflow` instead of trapping, and `saturating_add` stops at the limit. `??` binds loosely, so put the `??` expression in parentheses before you compare it, as the test does. `/` truncates toward zero. `%` takes the sign of the left operand.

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

An integer conversion keeps the low bits and never traps. If a value might not fit, check it before you convert. Converting a float to an integer truncates toward zero and saturates at the type's limits (NaN becomes 0).

Comparing unsigned integers of different widths works without a conversion: `i < x` with `i: u32` and `x: u64` widens `i`. Arithmetic never widens implicitly.

### Bit operations

`popcount`, `leading_zeros`, `trailing_zeros`, `rotate_left`, `rotate_right`, `reverse_bits`, `swap_bytes`, `saturating_add`, `mul_wide` and similar are methods on the integer types. `>>` is arithmetic on signed integers and logical on unsigned ones.

### Fused multiply-add

The compiler never fuses `a * b + c` into one instruction, in any build mode. It rounds twice, so a float result is the same on every target. When you want a single rounding, or the hardware FMA instruction, call `std.f64.fma(a, b, c)` (or `std.f32.fma`):

```blood
test "fma rounds once" {
    let a: f64 = 0.1
    assert a * 10.0 - 1.0 == 0.0
    assert std.f64.fma(a, 10.0, -1.0) != 0.0
}
```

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

`==` and `!=` use the `Eq` trait, and the other comparisons use `Ord`. Implement those traits and your own types work with these operators. Arithmetic operators can't be overloaded.

## Expressions

Almost everything in Blood gives back a value. A block's value is its last expression. A function body is a block too, so a function returns its last line without `return`. You can put an `if`, `match`, `loop` or `try ... catch` on the right of `let`:

```blood
pub fn size(n: u64) -> str {
    let label = match n {
        0 => "none"
        1 | 2 => "few"
        _ => "many"
    }
    label
}

test "everything gives a value" {
    let area = {
        let w: u64 = 3
        let h: u64 = 4
        w * h
    }
    assert area == 12

    let parity = if area % 2 == 0 { "even" } else { "odd" }
    assert parity == "even" && size(2) == "few"

    let i: u64 = 0
    let first_square = loop {
        i += 1
        if i * i > 50 { break i }
    }
    assert first_square == 8

    let empty: Vec<u64> = []
    let top = try { empty.pop()? } catch { NotFound { .. } => 0 }
    assert top == 0
}
```

`break i` gives the loop its value. A bare `break` or `return`, an assignment and a `for` or `while` loop all give `()`. A `;` after the last expression doesn't change the value: `{ 5u64; }` is still a `u64`.

### Exits inside expressions

`return`, `fail`, `break` and `continue` can stand where a value goes, because they leave before anything needs the value:

```blood
pub fn double(o: Option<u64>) -> u64 {
    let n = o ?? return 0
    n * 2
}

pub fn first_word(text: str) -> str fails { NotFound } {
    let words = text.split(" ")
    let word = match words.get_cloned(0) {
        .Some(w) if w != "" => w
        _ => fail NotFound {}
    }
    word
}

test "exits inside expressions" {
    assert double(.None) == 0 && double(.Some(4)) == 8
    assert (first_word("hi there") ?? "") == "hi"
    assert (first_word("") ?? "none") == "none"
}
```

### Branches must agree

Every branch of an `if` or `match` has to give the same type. An `if` without `else` gives `()`, so it can't be the value of a function that returns a number. The compiler refuses this with `type_mismatch`:

```blood refused=type_mismatch
pub fn bonus(score: u64) -> u64 {
    if score > 90 { 10 }
}
```

[Control flow](control-flow) has the loops, and [Pattern matching](patterns) has `match` and `is`.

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

A `str` of up to 23 bytes is stored inline and never allocates. [Text and bytes](text-bytes) covers the rest of the string API.

### Tagged strings

A name right before the opening quote makes a tagged string: `tag"..."` or `tag"""..."""`. The tag decides what each `$value` becomes, so it can escape the value, check it, or keep it apart from the text. The text you write is passed through as trusted.

| Tag | Builds | Holes become | Fails with |
|---|---|---|---|
| `std.url"..."` | A URL `str` | Percent-encoded for their part of the URL | `std.Malformed` |
| `std.sys.ShBuilder"..."` | A `std.sys.Command`, run with no shell | One argument each, never split | `std.sys.ShError` |
| `sql"..."` | A query | Bound parameters, see [SQL](sql#parameters-in-sql-strings) | Never. Errors surface when the query runs |
| `html"..."` | `html.Html` | Escaped for where they appear | Never. `html.strict"..."` fails with `html.Error` |

`sql` and `html` come from packages. A plain `"https://.../$name"` doesn't encode `name`, so use `std.url` for URLs you pass to the [HTTP client](http#calling-other-apis).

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

A tag that can fail reports the error when the string is complete, so `?`, `??`, `try` and `catch` apply to the whole tagged string. Since 0.0.26, a postfix `catch` adds the `?` for you:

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

`$$` is still a literal dollar sign, and there's no raw form: `r"..."` takes no tag. To make a tag of your own, see [Writing your own tag](text-bytes#writing-your-own-tag).

## Visibility

Mark what other packages may use with `pub`, and what stays inside with `priv`.

```blood show
pub struct Account {
    pub id: u64
    priv balance: i64    // other packages can't build an Account or touch this field
}

priv fn helper() {}      // only this package sees it
```

An item with neither keyword is public today. That will change, so mark new items `pub` or `priv`. Other packages can't construct a struct that has a `priv` field or update it, and they can't read or write that field. (Reading has been refused since 0.0.22.) Files in the same package and namespace can call each other's `priv` functions by their short name.

## Names

Types, variants, traits and services are `UpperCamelCase`. Everything else is `snake_case`.

These words are reserved and can't be used as names: `_`, `break`, `const`, `continue`, `else`, `ensures`, `enum`, `false`, `fn`, `for`, `if`, `let`, `loop`, `match`, `move`, `mut`, `namespace`, `priv`, `provide`, `recur`, `region`, `requires`, `return`, `self`, `Self`, `struct`, `test`, `true`, `try` and `while`. `recur` and `region` belong to old syntax but are still reserved. Others, such as `needs`, `fails`, `catch`, `is`, `in`, `defer`, `scope`, `race` and `view`, are keywords only where the grammar expects them. Anywhere else you can use them as ordinary names.

A reserved word used as a name is written `r#name`, such as `std.r#test` or `let r#region: u64 = 1`. The [style page](style) has the naming conventions Blood's own code follows.
