---
title: Strings
description: A str is owned UTF-8 text, and most of what you do with one is a method call such as s.trim() or s.split(",").
---

Blood's string type is `str`. It owns its bytes, which are always valid UTF-8. A `str` of up to 23 bytes lives inline and never allocates. Functions that only read text take a `str` parameter, and the caller's string is lent to them without a copy.

The methods on this page are the functions in [`std.text`](std-text). `s.trim()` is the same call as `std.text.trim(s)`.

```blood
test "a first look" {
    let s = "  Hello, Blood  "
    let t = s.trim()
    assert t == "Hello, Blood"
    assert t.len() == 12
    assert t.upper() == "HELLO, BLOOD"
    assert t.split(", ")[1] == "Blood"
}
```

`len()` counts bytes. `"héllo".len()` is 6, because `é` takes two bytes. [Unicode](unicode#length) shows how to count characters and what a reader sees as one.

## Writing strings

A string literal can hold `$name` or `${expr}`, and each value is printed through its [`Show`](common-traits#show). [Basics](basics#strings) lists every literal form: raw strings, block strings, escapes and byte strings.

```blood
test "interpolation" {
    let name = "Ada"
    let items: Vec<u64> = [3, 4]
    assert "$name has ${items.len()} items" == "Ada has 2 items"
    assert "price: $$5" == "price: $5"
}
```

`std.text.show(x)` gives you the same text as `"$x"` for one value.

## Building a string

There's no `+` on strings. Writing `a + b` is refused with `invalid_operator`. Interpolate the parts, or start with a string and `push` onto it:

```blood
test "push" {
    let s = "total:"
    s.push(" ")
    s.push_u64(1200)
    s.push_char(std.text.Char('!'))
    assert s == "total: 1200!"
}
```

`push_i64` and `push_bool` also append without making a string first. `push_char` takes a `std.text.Char`, a `u32` that has to be a valid Unicode scalar. A character literal such as `'!'` is a plain `u32`. Wrap it in `std.text.Char(...)`, which checks it.

To combine a list, use `std.text.join`. To repeat a string, use `repeat`:

```blood
test "join and repeat" {
    let parts: Vec<str> = ["red", "green", "blue"]
    assert std.text.join(parts, ", ") == "red, green, blue"
    assert "ab".repeat(3) == "ababab"
    assert "-".repeat(0) == ""
}
```

When you know roughly how long the result will be, `std.text.with_capacity(n)` starts with room for `n` bytes. For large output, a `std.bytes.Bytes` buffer is faster still. [Text and bytes](text-bytes#building-text-fast) shows it.

## Formatting numbers

Interpolation prints integers in decimal and floats as the shortest text that reads back as the same number. The `std.text` functions cover fixed decimals, padding and hex:

```blood
test "number formats" {
    let pi: f64 = 3.14159
    assert "$pi" == "3.14159"
    assert std.text.fmt_f64_fixed(pi, 2) == "3.14"
    assert std.text.fmt_hex_u64(255, 4) == "00ff"

    let row = ""
    row.push_pad_end("apples", 8, std.text.Char('.'))
    row.push_u64_pad_start(42, 5, std.text.Char(' '))
    assert row == "apples..   42"
}
```

The fill is a `std.text.Char`, like the argument to `push_char`.

`std.text.fmt_quoted(s)` wraps text in double quotes and escapes what's inside, which helps in error messages.

## Comparing

`==` compares the bytes. `<`, `>` and `cmp` order strings byte by byte, which for ASCII is alphabetical with every uppercase letter before every lowercase one:

```blood
test "compare" {
    assert "apple" < "banana"
    assert "Zebra" < "apple"
    assert "apple".cmp("apricot") == .Less
    assert "Blood".eq_ignore_ascii_case("BLOOD")
}
```

For case-insensitive order in other languages, or to compare `é` with `e` plus an accent, see [Unicode](unicode#comparing-and-sorting).

## Searching

```blood
test "search" {
    let s = "key = value = more"
    assert s.contains("value")
    assert s.starts_with("key") && s.ends_with("more")
    assert s.count(" = ") == 2
    assert s.find("=")? == 4
    assert s.rfind("=")? == 12
    assert (s.find("#") ?? s.len()) == 18
}
```

`find` and `rfind` return a byte offset. When the text isn't there, they fail with `std.NotFound` rather than returning a sentinel. Use `?` to pass that on, or `??` to choose a value for it, as the last line does. `find_from(needle, at)` starts searching at `at`.

For patterns, use the `regex` package, as [Text formats](text-formats#matching-with-regex) shows.

## Splitting

```blood
test "split" {
    assert "a,b,,c".split(",").len() == 4
    assert "a-b-c-d".splitn("-", 2)[1] == "b-c-d"
    assert "  one  two ".split_whitespace().len() == 2
    assert "first\r\nsecond\n".lines().len() == 2

    let kv = "port=8080=x".split_once("=")?
    assert kv.before == "port" && kv.after == "8080=x"
    assert "photo.tar.gz".rsplit_once(".")?.after == "gz"
}
```

`split` keeps empty pieces, so `"a,,b"` gives three. `split_once` and `rsplit_once` fail with `std.NotFound` when the separator is missing.

Each piece from `split` is a new `str`. If you only read the pieces and the original outlives them, `split_views` and `lines_views` return views into the original and copy nothing.

## Changing text

A `str` method that changes text returns a new string and leaves the original alone:

```blood
test "change" {
    let s = "xxHello, Bloodxx"
    assert s.trim_matches("x") == "Hello, Blood"
    assert s.replace("xx", "") == "Hello, Blood"
    assert "  pad ".trim_start() == "pad "
    assert "v1.2".strip_prefix("v")? == "1.2"
    assert "ÉCOLE".lower() == "école"
    assert "MiXeD.TXT".ascii_lower_str() == "mixed.txt"
}
```

`upper` and `lower` map each letter in any cased script, such as `É` to `é`. `ascii_upper_str` and `ascii_lower_str` change only `A` to `Z` and leave every other byte as it is. Use them for protocol names and file extensions. [Unicode](unicode#case) lists the cases where `upper` differs from full Unicode rules, such as `ß`. `strip_prefix` and `strip_suffix` fail with `std.NotFound` when the text doesn't start or end that way.

The `push` methods and `clear` change a string in place. Call them on a variable you own.

## Parsing numbers

```blood
test "parse" {
    assert std.text.parse_u64("8080")? == 8080
    assert std.text.parse_i64("-12")? == -12
    assert std.num.parse_f64("2.5")? == 2.5

    let port = std.text.parse_u64("80a") catch {
        std.Malformed { at } => 1000 + at,
        std.Overflow => 0,
    }
    assert port == 1002
    assert (std.text.parse_u64("99999999999999999999") ?? 0) == 0
}
```

`parse_u64` and `parse_i64` fail with `std.Malformed`, whose `at` is the byte offset of the first character that isn't a digit, or with `std.Overflow` when the number is too big for the type. They don't skip spaces: trim the text first. For other widths, parse into `u64` or `i64` and convert with `to_u32()` and the like, as in [Basics](basics#conversions).

## Characters and bytes

`s.chars()` walks the Unicode scalars in a string. `s.byte(i)` reads one byte, and a character literal such as `'a'` is that byte's number:

```blood
test "chars and bytes" {
    let s = "héllo"
    assert s.len() == 6
    assert s.char_count() == 5
    assert s.byte(0) == 'h'

    let vowels: u64 = 0
    for c in s.chars() {
        if c == 'e' || c == 'o' || c == 'é' { vowels += 1 }
    }
    assert vowels == 2
}
```

You can't write `s[i]` for one character. `s[a..b]` takes a slice of bytes, and it stops the program if `a` or `b` lands inside a character. [Text and bytes](text-bytes#slicing-text) covers slices, and [Unicode](unicode#iterating) covers graphemes, which are what a reader sees as one character.

## Owned copies

Reading a `str` never copies it. To keep a second, separate string, call `.clone()`:

```blood
test "clone" {
    let word = "hi"
    let loud = word.clone()
    loud.push("!")
    assert word == "hi"
    assert loud == "hi!"
}
```

A slice such as `s[1..3]` or a `view str` borrows from another string and can't outlive it. To store one in a struct field or a `Vec<str>`, make an owned copy first. [Text and bytes](text-bytes#slicing-text) shows when to call `.clone()` and when `.to_owned()`.

## Compared with Rust

Rust has two string types: `String` owns its text, and `&str` borrows it. Blood's `str` is the owned one, like `String`, and `view str` is the borrowed one, like `&str`. You rarely write `view str`, because a plain `str` parameter already borrows. The caller's string is lent to the function, as a `&str` parameter would be.

| Rust | Blood |
|---|---|
| `String` | `str` |
| `&str` | `view str`, or a plain `str` parameter |
| `&mut String` | a `mut s: str` parameter |
| `String` passed by value | a `move s: str` parameter |
| `"hi"`, a `&'static str` | `"hi"`, an ordinary `str` |
| `&s[1..3]` | `s[1..3]`, a `view str` |
| `s.to_string()`, `String::from(s)`, `s.to_owned()` | `s.clone()` on a `str`, `s.to_owned()` on a `view str` |
| `format!("{a}-{b}")`, `a + &b` | `"$a-$b"` |
| `s.as_bytes()` | pass `s` where a `[u8]` is wanted |
| `String::from_utf8(v)` | `Vec.into_str(move v)?` |
| `s.chars().nth(i)`, no `s[i]` | `s.byte(i)` for a byte, `s.chars()` for characters, no `s[i]` |

A function that returns part of its argument returns a `view str`, as a Rust function returns `&str`. To keep the part after the original is gone, such as in a struct field, make an owned copy with `to_owned()`:

```blood
pub fn first_word(s: str) -> view str {
    let end = s.find(" ") ?? s.len()
    s[0..end]
}

pub struct Label { text: str }

pub fn exclaim(move s: str) -> str {
    s.push("!")
    s
}

test "borrowed and owned text" {
    let line = "hello world"
    let w = first_word(line)
    assert w == "hello"
    let label = Label { text: w.to_owned() }
    assert label.text == "hello"
    assert exclaim(label.text.clone()) == "hello!"
}
```

Putting `s[1..]` in a `str` field without the copy is refused with `view_escapes`. You don't write lifetimes as in Rust: the compiler works out which argument a returned view points into, as [References](references) explains.

A few things work differently:

- A `str` of up to 23 bytes is stored inline with no allocation. Rust's `String` always allocates once it holds any text.
- `+` doesn't join strings. Interpolate the parts, or `push` them onto a string you own.
- `s.to_string()` doesn't exist, because text comes from [`Show`](common-traits#show). `"$x"` or `std.text.show(x)` turns any value into a `str`.
- As in Rust, `s[i]` isn't allowed. Blood refuses it with `type_mismatch`. Use `s.byte(i)` or `s.chars()`.

[Conversions](conversions) covers the other conversions Rust does with `From`, `Into` and `FromStr`.

## Other text types

| Type | Use it for |
|---|---|
| `view str` | Borrowed text, such as a slice of another `str` |
| `std.text.Char` | One Unicode scalar |
| `std.text.Builder` | A buffer that is always valid UTF-8, for building long text |
| `std.bytes.Bytes` and `Vec<u8>` | Bytes that may not be UTF-8, such as file contents |

[Text and bytes](text-bytes) covers bytes, decoding UTF-8 and writing your own string tag.
