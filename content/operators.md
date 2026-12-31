---
title: Operators
description: Blood's arithmetic traps on overflow in every build, and its operators bind in nearly the same order as Rust's.
---

Blood's operators work on built-in numbers, `bool`s and a few standard types. You can't overload them. Your own types get `==` once they have `Eq` and `<` once they have `Ord`. For anything else, write a method.

```blood
test "operators at work" {
    let price: u64 = 1200
    let qty: u64 = 3
    let total = price * qty + 50
    assert total == 3650
    assert total % 1000 == 650
    assert total >> 1 == 1825
    let discount: Option<u64> = .None
    assert (discount ?? 0) == 0
    assert total > 3000 && !(discount is .Some(_))
}
```

The tables cover every operator token in the 0.0.28 lexer, in [`kinds.blood`](https://github.com/anomalyco/blood/blob/v0.0.28/compiler/syntax/parse/token/kinds.blood), and the binding levels in [`grammar.blood`](https://github.com/anomalyco/blood/blob/v0.0.28/compiler/syntax/parse/expr/grammar.blood). Each operator links to the page that covers it. Words that act like operators, such as `is` and `move`, are here too, and [Keywords](keywords) lists the rest of the reserved words.

## Arithmetic

| Operator | What it does |
|---|---|
| [`a + b`](basics#arithmetic-is-checked) | Adds. Traps with `integer_overflow` if the result doesn't fit the type |
| [`a - b`](basics#arithmetic-is-checked) | Subtracts. `1u64 - 2` traps too, because it can't go below zero |
| [`a * b`](basics#arithmetic-is-checked) | Multiplies, and traps on overflow |
| [`a / b`](basics#arithmetic-is-checked) | Divides. Integer division truncates toward zero, so `-7 / 2` is `-3`. Dividing by zero traps with `division_by_zero` |
| [`a % b`](basics#arithmetic-is-checked) | The remainder, with the sign of `a`: `-7 % 2` is `-1`. It works on floats too, so `7.5 % 2.0` is `1.5` |
| [`-a`](basics#arithmetic-is-checked) | Negates a signed integer or a float. On an unsigned type it's refused with `invalid_operator` |

A trap stops the program and prints the reason and the line, in debug and release builds alike. Both sides of an operator have to be the same type. `a + b` with `a: u32` and `b: u64` is refused with `type_mismatch`, and the error tells you to convert one side with `.to_u32()` or `.to_u64()`.

`+` doesn't join text. Write `"${a}${b}"`, or `push` onto an owned copy ([Strings](basics#strings)).

## Wrapping and checked arithmetic

Blood has no wrapping operators like Zig's `+%`. The compiler refuses them and names the method to call instead. Pick the behavior you want with a method, or mark a whole function:

| Write | When the result doesn't fit |
|---|---|
| `a + b` | Traps with `integer_overflow` |
| [`a.wrapping_add(b)`](std-num#std-u64-wrapping_add) | Wraps around: `250u8.wrapping_add(10)` is `4` |
| [`a.checked_add(b)`](std-num#std-u64-checked_add) | Fails with `std.Overflow`, which you handle with `?` or `??` |
| [`a.saturating_add(b)`](std-num#std-u64-saturating_add) | Stops at the type's largest or smallest value |
| [`a + b` inside `@overflow(wrap)`](function-attributes#wrapping-arithmetic) | Wraps, for every `+`, `-`, `*` and unary `-` in that function |

The wrapping methods come in `_add`, `_sub`, `_mul` and `_neg`. The checked ones add `_div` and `_rem`. `saturating_sub` exists only on the 32-bit and 64-bit types.

```blood
test "pick what overflow does" {
    let level: u8 = 250
    assert level.wrapping_add(10) == 4
    assert (level.checked_add(10) ?? 255) == 255
    assert level.saturating_add(10) == 255
    let stock: u64 = 3
    assert stock.saturating_sub(5) == 0
}
```

## Comparison

| Operator | What it does |
|---|---|
| [`a == b`](generics-traits#traits) | Equal. Needs `Eq`, which numbers, `bool`, `str` and most std types have. Add `@derive(Eq)` to your own type |
| [`a != b`](generics-traits#traits) | Not equal |
| [`a < b`](generics-traits#traits) | Less than. Needs `Ord`. Text compares byte by byte, so `"ab" < "b"` |
| [`a <= b`](generics-traits#traits) | Less than or equal |
| [`a > b`](generics-traits#traits) | Greater than |
| [`a >= b`](generics-traits#traits) | Greater than or equal |

- Comparing two unsigned integers of different widths works without a conversion: `i < n` with `i: u32` and `n: u64` widens `i`.
- A signed and an unsigned integer can't be compared until you convert one.
- Comparing a struct that has no `Eq` is refused with `trait_impl`. The hint names the `@derive` to add.
- A float NaN isn't equal to anything, itself included. Test for one with `x.is_nan()`.

## Logical

| Operator | What it does |
|---|---|
| [`a && b`](if) | True when both are. Skips `b` when `a` is false |
| [`a \|\| b`](if) | True when either is. Skips `b` when `a` is true |
| [`!a`](if) | Not. Takes a `bool` only. For the bits of an integer, use `~` |

`and`, `or` and `not` aren't words in Blood, and the compiler suggests the symbol when you write one. `&`, `|` and `^` don't take `bool`s either.

## Bitwise and shifts

| Operator | What it does |
|---|---|
| [`a & b`](basics#bit-operations) | Bitwise and |
| [`a \| b`](basics#bit-operations) | Bitwise or |
| [`a ^ b`](basics#bit-operations) | Bitwise exclusive or |
| [`~a`](basics#bit-operations) | Flips every bit: `~5u8` is `250` |
| [`a << n`](basics#bit-operations) | Shifts left. Bits pushed off the top are dropped, so `200u8 << 1` is `144` |
| [`a >> n`](basics#bit-operations) | Shifts right. Signed integers keep their sign (`-7 >> 1` is `-4`), and unsigned ones fill with zeros |

The shift count can be any integer type, as in `x << s` with `x: u64` and `s: u8`. A count as large as the type's width or larger traps with `shift_out_of_bounds`. Inside an `@overflow(wrap)` function the count is masked instead, so `x << 9` on a `u8` shifts by 1. Popcount, rotation and the rest are methods ([Bit operations](basics#bit-operations)).

## Assignment

| Operator | What it does |
|---|---|
| [`x = e`](basics#variables) | Stores `e` in `x`, a field such as `p.x` or an element such as `v[i]` |
| [`x += e`](basics#variables) | `x = x + e`, with the same overflow trap |
| `x -= e` `x *= e` `x /= e` `x %= e` | The same for `-`, `*`, `/` and `%` |
| `x &= e` `x \|= e` `x ^= e` `x <<= e` `x >>= e` | The same for the bitwise operators and shifts |

An assignment's value is `()`, so `a = b = 0` is refused with `type_mismatch`. The left side of `+=` has to be a place: a variable, a field (`c.n += 1`) or an element (`v[i] += 1`), and not a call's result. There's no `++` or `--`. Write `n += 1`.

```blood
pub struct Counter { hits: u64, flags: u8 }

test "compound assignment" {
    let c = Counter { hits: 0, flags: 0 }
    c.hits += 2
    c.hits *= 10
    c.flags |= 0b0100
    c.flags ^= 0b0110
    let v: Vec<u64> = [5, 6]
    v[1] -= 1
    assert c.hits == 20 && c.flags == 0b0010 && v[1] == 5
}
```

## Ranges and slices

| Operator | What it does |
|---|---|
| [`a..b`](for) | The numbers from `a` up to `b`, without `b` |
| [`a..=b`](for) | The numbers from `a` to `b`, with `b` |
| [`xs[a..b]`](types#arrays-slices-and-vec) | Borrows part of a slice, `Vec` or `str` without copying it. `xs[a..=b]` includes `b` |
| [`xs[a..]`](text-bytes#slicing-text) | From `a` to the end |
| [`xs[..b]`](text-bytes#slicing-text) | From the start up to `b` |

A range is a value you can store, as in `let r = 0..n`, and `for i in r` walks it. Ranges don't chain: `0..3..4` is refused and asks you to add parentheses. A slice traps if it runs past the end, or if it cuts a `str` inside a multi-byte character. Ranges don't work as patterns, so `1..=5 =>` is refused. Use a guard, `n if n >= 1 && n <= 5 =>`.

## Errors and missing values

| Operator | What it does |
|---|---|
| [`f()?`](errors#passing-failures-up-with) | Passes a failure from `f` up to your caller. On a `Result` it returns the `.Err` early, and on an `Option` it returns `.None` |
| [`a ?? b`](errors#fallbacks-with) | `a`'s value, or `b` when `a` fails or is `.None`. Groups to the right, so `a ?? b ?? c` tries each in turn |
| [`f() catch { ... }`](errors#catch-after-one-call) | Handles `f`'s failures with an arm for each error. It has to start on the line `f()` ends on |

`?` goes right after the call or value it unwraps. `catch` and `??` bind more loosely than every other operator except ranges and `=`. So `a ?? 0 == 2` means `a ?? (0 == 2)`, and the compiler refuses it with a hint to add parentheses. Write `(a ?? 0) == 2`.

## Borrowing and moving

Blood has no `&` and no `*`. Passing `x` lends it for reading, and a word in front of the argument asks for more. Writing `&x` is refused with "Blood has no `&`".

| Write | What it does |
|---|---|
| [`f(x)`](ownership#three-ways-to-pass-a-value) | Lends `x` to `f` to read. You keep it |
| [`f(mut x)`](ownership#three-ways-to-pass-a-value) | Lends `x` to `f`, which can change it |
| [`f(move x)`](ownership#three-ways-to-pass-a-value) | Gives `x` to `f`. You can't use `x` afterwards |
| [`let y = move x`](ownership#owners-and-borrows) | Moves `x` into `y`. `move` covers the whole path after it, as in `move self.fd` |
| [`view T`](ownership#views) | The type of a read-only borrow, such as a function's `-> view str` result |
| [`x.clone()`](ownership#copies-are-explicit) | A copy. Blood never copies a value that owns memory without it |

The function's parameter has to say the same thing: `mut x: T` or `move x: T` ([Parameter modes](parameters#parameter-modes)).

## Access and calls

| Operator | What it does |
|---|---|
| [`p.x`](types#structs) | A field. On a tuple, `t.0` and `t.1` |
| [`p.len()`](methods) | Calls a method. `Point.len(p)` calls the same function |
| [`std.text.join`](basics#files-and-namespaces) | A path. Blood uses dots where Rust uses `::`, which the compiler refuses |
| [`.Some(x)`](patterns#variants) | A variant of the type the context expects. `Option.Some(x)` works too |
| [`f(a, b)`](functions) | Calls a function |
| [`f(a, retries: 5)`](parameters#default-arguments-and-options-structs) | A labeled argument, which fills a field of an options struct |
| [`xs[i]`](types#arrays-slices-and-vec) | An element. Traps with `bounds_check` when `i` is past the end. `xs.get_view(i)` returns an `Option` instead |
| [`f(x) { a => ... }`](closures) | A closure as the last argument, written after the call |

## Patterns

| Operator | What it does |
|---|---|
| [`x is .Some(n)`](patterns#is) | True when `x` fits the pattern. `n` exists where the test is known to be true |
| [`a \| b`](patterns#alternatives) | In a pattern, either one |
| [`_`](patterns#wildcards-and-names) | Matches anything and binds nothing |
| [`{ w, .. }`](patterns#struct-and-variant-fields) | Skips the fields you don't name |
| [`pat => value`](patterns#match) | One arm of a `match` |
| [`pat if cond`](patterns#guards) | A guard: the arm runs only when `cond` is true too |

`is` binds more tightly than `&&` and `||`, which is why `x is .Some(n) && n > 2` can use `n`. It binds more loosely than `==` and the arithmetic operators, so `k + 1 is 4` tests `k + 1`. There's no `@` binding, as in Rust's `n @ 1..=5`.

## Other symbols

| Symbol | What it does |
|---|---|
| [`-> T`](functions) | The type a function or closure returns |
| [`x: T`](basics#variables) | Gives a variable, field or parameter its type |
| [`<T>`](generic-functions) | Type parameters, as in `Vec<u64>` and `fn first<T>(...)` |
| [`[T; N]`](types#arrays-slices-and-vec) | A fixed-size array type |
| [`{ x => x + 1 }`](closures) | A closure. `\|x\| x + 1` is the same closure |
| [`@derive(Eq)`](function-attributes) | An attribute on the item below it ([Attributes](comptime#attributes)) |
| [`"hi $name"`](basics#strings) | `$` puts a value in a string, and `${expr}` an expression. Inside `quote { ... }`, `$x` splices code ([Writing a deriver](derive#writing-a-deriver)) |
| [`?1: u64`](with-agents#typed-holes) | A typed hole. `blood check` refuses it and reports the type it needs |
| [`r#match`](keywords) | Uses a reserved word as a name |
| [`'a'`](basics#numbers) | A character literal, which is an integer |
| [`...mode: u32`](ffi#declaring-c-functions) | Marks where a C function's variable arguments start, in an `extern service` |
| [`;`](basics#a-file) | Separates two statements on one line. A line break does the same |
| [`//` and `///`](documenting) | A comment, and a doc comment for the item below it |

## Precedence

From tightest to loosest. Operators on the same row group left to right unless the row says otherwise.

| Level | Operators | Notes |
|---|---|---|
| 1 | `.` `()` `[]` `?` | Postfix, read left to right: `a.b(c)[0]?` |
| 2 | `-a` `!a` `~a` | `-x.abs()` is `-(x.abs())`. A `-` touching a number is part of the literal, though, so `-2i64.abs()` is `2` |
| 3 | `*` `/` `%` | |
| 4 | `+` `-` | |
| 5 | `<<` `>>` | `1 << 2 + 1` is `1 << 3` |
| 6 | `&` | Binds more tightly than `==`, unlike C |
| 7 | `^` | |
| 8 | `\|` | |
| 9 | `<` `<=` `>` `>=` | `a < b < c` is refused, because `a < b` is a `bool` |
| 10 | `==` `!=` | |
| 11 | `is` | |
| 12 | `&&` | |
| 13 | `\|\|` | |
| 14 | `catch` | `a + f() catch { ... }` handles a failure anywhere in the sum |
| 15 | `??` | Groups to the right |
| 16 | `..` `..=` | Can't chain |
| 17 | `=` `+=` and the other compound forms | Its value is `()`, so it can't chain |

`move x` covers the whole postfix chain after it, as in `move self.items`.

```blood
pub fn read_level(text: str) -> Option<u64> {
    let n = std.num.parse_u64(text) ?? return .None
    .Some(n)
}

test "precedence" {
    let flags: u64 = 6
    assert flags & 2 == 2
    assert 1u64 << 2 + 1 == 8
    let x: i64 = -5
    assert -x.abs() == -5
    assert -2i64.abs() == 2
    assert (read_level("7") ?? 0) + 1 == 8
    assert read_level("x") is .None && true
}
```

## Coming from Rust or C

These differ in behavior, not only in spelling:

| Rust or C | Blood |
|---|---|
| Rust wraps on overflow in release builds, and C's signed overflow is undefined | Overflow traps in every build. Use `wrapping_add` or `@overflow(wrap)` to wrap |
| C's `x & 1 == 0` means `x & (1 == 0)` | `&`, `^` and `\|` bind more tightly than `==`, as in Rust |
| Rust puts `<` and `==` on one level and refuses to chain them | `<` binds more tightly than `==`, as in C. `a < b == c < d` compares two `bool`s |
| Rust's `-2i64.abs()` is `-2` | It's `2`, because `-2i64` is one literal |
| `!x` flips an integer's bits in Rust and C | `!` takes a `bool`. Use `~x` |
| C's `-x` works on unsigned types | Refused. Negate a signed type, or use [`x.wrapping_neg()`](std-num#std-u8-wrapping_neg) |
| C promotes mixed integer types, and Rust refuses them | Arithmetic refuses them. A comparison widens the narrower of two unsigned types |
| C allows `a = b = 0` | `=` gives `()`, as in Rust |
| A shift past the width is undefined in C and masked in Rust's release builds | Traps with `shift_out_of_bounds` |

These don't exist, and each one gets a syntax error that names the replacement:

| You might write | Write instead |
|---|---|
| `&x`, `&mut x`, `*p` | `x`, `mut x`. There's no dereference |
| `x as u64` | `x.to_u64()` ([No casts](missing-features#no-casts)) |
| `c ? a : b` | `if c { a } else { b }` |
| `n++`, `n--` | `n += 1`, `n -= 1` |
| `a ** b` | [`std.f64.pow(a, b)`](std-math#std-f64-pow) for floats. Integers have no power function, so multiply in a loop |
| `a +% b`, `a +%= b` | `a.wrapping_add(b)` |
| `x \|> f` | `f(x)` |
| `std::num` | `std.num` |
| `a and b` | `a && b` |
| `"a" + "b"` | `"${a}${b}"` |
| `1..=5 =>` in a `match` | A guard: `n if n >= 1 && n <= 5 =>` |
| `n @ 1 =>` | A guard, or `1 =>` and use the matched value |
