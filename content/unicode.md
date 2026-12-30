---
title: Unicode
description: A str always holds valid UTF-8, and every offset into one counts bytes.
---

Every `str` in Blood holds valid UTF-8, and every number that points into one counts bytes. That covers `s.len()`, `s.byte(i)`, the ends of `s[a..b]` and the offsets `find` returns. ASCII text has one byte per character, and the difference only shows once a string holds `é`, `日` or an emoji. Counting graphemes, comparing without case and converting to UTF-16 take functions from [std/text](std-text), [std/unicode](std-unicode) and [std/utf16](std-utf16).

## Bytes, scalars and graphemes

One character on screen can take several bytes, and several code points too:

| Text | Bytes | Scalars | Graphemes | Terminal cells |
|---|---|---|---|---|
| `naïve` | 6 | 5 | 5 | 5 |
| é, as `e` + U+0301 | 3 | 2 | 1 | 1 |
| `日本語` | 9 | 3 | 3 | 6 |
| 👨‍👩‍👧, three people joined by U+200D | 18 | 5 | 1 | 2 |

The four columns come from `s.len()`, `std.text.char_count(s)`, `std.text.grapheme_count(s)` and `std.text.str_width(s)`. A scalar is one Unicode code point, U+0000 to U+10FFFF without the surrogates U+D800 to U+DFFF. Blood's type for it is `std.text.Char`, a `u32` that the compiler only lets hold those values. A grapheme cluster is what a reader calls one character: a letter with its accents, or an emoji sequence. `std.text` finds clusters with the rules of Unicode's UAX #29, from Unicode 18.0.0's tables.

```blood
test "four ways to measure text" {
    let family = "\u{1F468}\u{200D}\u{1F469}\u{200D}\u{1F467}"
    assert family.len() == 18
    assert std.text.char_count(family) == 5
    assert std.text.grapheme_count(family) == 1
    assert std.text.str_width(family) == 2

    let e = "e\u{301}"
    assert e.len() == 3 && std.text.grapheme_count(e) == 1
    assert std.text.str_width("日本語") == 6
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     for s in ["naïve", "e\u{301}", "日本語", "\u{1F468}\u{200D}\u{1F469}\u{200D}\u{1F467}"] {
#>         std.sys.Stdio.write_out("$s  bytes ${s.len()}  scalars ${std.text.char_count(s)}  graphemes ${std.text.grapheme_count(s)}  cells ${std.text.str_width(s)}\n")?
#>     }
#> }
```

## Length

| Job | Use |
|---|---|
| A size limit on disk, in a protocol or a database column | `s.len()` |
| A limit people see, such as a 280-character post | `std.text.grapheme_count(s)` |
| Lining up columns in a terminal | `std.text.str_width(s)` |
| Counting code points, as another system defines them | `std.text.char_count(s)` |

`len()` is free. The other three walk the whole string. None of them allocates.

## Indexing

A `str` has no `s[i]`. The compiler refuses it, because a byte offset can land in the middle of `é`:

```blood refused=type_mismatch
pub fn first(s: str) -> u8 { s[0] }
```

The error says what to use instead: "`str` does not support `[]` indexing; `s.byte(i)` is the byte at `i`, `s[a..b]` the text between two byte offsets, and `s.chars()` walks the characters". `s.byte(i)` returns a `u8`, which is the right tool when you're parsing ASCII syntax such as JSON or a CSV header. To read the scalar that starts at a byte offset, call `std.text.decode_char(s, at)`. It returns the scalar and how many bytes it took:

```blood
test "bytes and scalars at an offset" {
    let s = "naïve"
    assert s.byte(0) == 'n'
    assert s.byte(2) == 0xC3        // the first of ï's two bytes
    let d = std.text.decode_char(s, 2)
    assert d.c == 'ï' && d.len == 2
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     let s = "naïve"
#>     for i in 0..s.len() { std.sys.Stdio.write_out("byte $i = ${s.byte(i)}\n")? }
#>     let d = std.text.decode_char(s, 2)
#>     std.sys.Stdio.write_out("decode_char(s, 2) = ${std.text.from_scalar(d.c)}, ${d.len} bytes\n")?
#> }
```

A character literal such as `'ï'` is a `u32` holding the code point, so it compares directly with `d.c`.

## Slicing

`s[a..b]` borrows the bytes from `a` up to `b` without copying them. Both ends must fall between scalars. If either lands inside one, the program traps. It prints `blood trap: utf8_boundary` with the line and a backtrace, then exits with code 101. In a test, the trap fails that test. Nothing catches a trap, so check offsets that come from outside before you slice.

`s.is_char_boundary(i)` says whether `i` is a safe place to cut. `s.get_view(a, b)` returns `.None` instead of trapping. `s.floor_char_boundary(i)` moves `i` back to the nearest safe place, which is how you cut text to fit a byte limit:

```blood
/// The longest start of `s` that fits in `max` bytes, without cutting a scalar.
pub fn clip(s: str, max: u64) -> view str {
    s[0..s.floor_char_boundary(max)]
}

test "cut at a byte limit" {
    let s = "€100"                      // € is 3 bytes
    assert s.is_char_boundary(3) && !s.is_char_boundary(1)
    assert clip(s, 2) == ""
    assert clip(s, 4) == "€1"
    assert s.get_view(0, 2) is .None
    assert (s.get_view(0, 3) ?? "") == "€"
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     let s = "€100"
#>     for max in 0..6 { std.sys.Stdio.write_out("clip(\"$s\", $max) = \"${clip(s, max)}\"\n")? }
#> }
```

`floor_char_boundary` keeps the bytes valid, but it can still split a grapheme: clipping `e` plus a combining accent at 1 byte leaves a bare `e`. When people will read the result, cut at a grapheme boundary. `std.text.next_grapheme(s, at)` returns the byte offset where the next cluster starts. Step through the clusters until the next one would pass the limit:

```blood
/// The longest start of `s` that fits in `max` bytes, without cutting a grapheme.
pub fn clip_graphemes(s: str, max: u64) -> view str {
    if max >= s.len() { return s[0..s.len()] }
    let end = s.floor_char_boundary(max)
    let i: u64 = 0
    while i < end {
        let next = std.text.next_grapheme(s, i)
        if next > end { break }
        i = next
    }
    s[0..i]
}

test "cut between graphemes" {
    let s = "cafe\u{301}!"              // e + combining accent, 7 bytes
    assert clip_graphemes(s, 4) == "caf"
    assert clip_graphemes(s, 6) == "cafe\u{301}"
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     let s = "cafe\u{301}!"
#>     for max in 3..8 { std.sys.Stdio.write_out("max $max: \"${clip_graphemes(s, max)}\"\n")? }
#> }
```

## Iterating

`s.chars()` walks the scalars and `s.char_indices()` adds the byte offset where each one starts. Their items are `std.text.Char`. Write the loop as `for c: u32 in s.chars()` when you want plain numbers. To turn a scalar back into text, call `std.text.from_scalar(c)`:

```blood
test "scalars and their offsets" {
    let seen: Vec<u32> = []
    for c: u32 in "aé😀".chars() { seen.push(c) }
    let want: Vec<u32> = ['a', 'é', '😀']
    assert seen == want

    let starts: Vec<u64> = []
    for x in "aé😀".char_indices() { starts.push(x.0) }
    let at: Vec<u64> = [0, 1, 3]
    assert starts == at
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     for x in "aé😀".char_indices() {
#>         std.sys.Stdio.write_out("byte ${x.0}: ${std.text.from_scalar(x.1)} U+${std.text.fmt_hex_u64_upper(x.1.to_u64(), 4)}\n")?
#>     }
#> }
```

There's no iterator over graphemes. Step with `std.text.next_grapheme` instead:

```blood
pub fn graphemes(s: str) -> Vec<str> {
    let out: Vec<str> = []
    let at: u64 = 0
    while at < s.len() {
        let next = std.text.next_grapheme(s, at)
        out.push(s[at..next].clone())
        at = next
    }
    out
}

test "split into graphemes" {
    let parts = graphemes("e\u{301}\u{1F1EF}\u{1F1F5}!")   // é, the flag of Japan, !
    assert parts.len() == 3
    assert parts[1] == "\u{1F1EF}\u{1F1F5}"
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     let parts = graphemes("e\u{301}\u{1F1EF}\u{1F1F5}!")
#>     for p in parts { std.sys.Stdio.write_out("[$p] bytes: ${p.len()}\n")? }
#> }
```

To walk backwards, use `std.text.prev_grapheme` for clusters and `std.text.char_start_before` for scalars. There's no reversed `chars()`.

## Comparing and sorting

`==` compares bytes. Unicode often has two ways to write the same text: `é` as the one scalar U+00E9, or as `e` followed by the combining accent U+0301. They look identical, and `==` returns false:

```blood
test "two spellings of café" {
    let one = "caf\u{E9}"
    let two = "cafe\u{301}"
    assert one != two
    assert one.len() == 5 && two.len() == 6
    assert std.text.grapheme_count(one) == std.text.grapheme_count(two)
    assert !two.contains("café")
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     let one = "caf\u{E9}"
#>     let two = "cafe\u{301}"
#>     std.sys.Stdio.write_out("$one == $two: ${one == two}\n")?
#>     std.sys.Stdio.write_out("bytes: ${one.len()} and ${two.len()}\n")?
#> }
```

Unicode's fix is normalization: convert both to one form, usually NFC, before comparing. Blood has no string normalization yet. Text that comes from different sources can fail to match even when it looks the same. If matching matters, normalize the text before it reaches Blood, such as in the client that sends it or the database that stores it.

`<`, `>`, `std.text.cmp` and `Vec.sort` order strings by their bytes, which for UTF-8 is code point order. Every uppercase ASCII letter sorts before every lowercase one, and accented letters sort after `z`. Blood has no locale-aware collation.

```blood
test "byte order" {
    assert "Zebra" < "apple"
    assert std.text.cmp("zoo", "école") is .Less
    let words: Vec<str> = ["école", "apple", "Zebra", "zoo"]
    words.sort()
    let want: Vec<str> = ["Zebra", "apple", "zoo", "école"]
    assert words == want
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     let words: Vec<str> = ["école", "apple", "Zebra", "zoo"]
#>     words.sort()
#>     for w in words { std.sys.Stdio.write_out("$w\n")? }
#> }
```

## Case

`std.text.lower(s)` and `std.text.upper(s)` map each scalar to one other scalar, from the simple mappings in UnicodeData.txt. That covers Latin, Greek, Cyrillic and the other cased scripts letter by letter. The result can be longer or shorter in bytes than `s`. Unicode's full mappings, which can turn one scalar into several or depend on the letters around it, aren't applied:

```blood
test "simple case mapping" {
    assert std.text.upper("äbc") == "ÄBC"
    assert std.text.lower("ÄBC") == "äbc"
    assert std.text.upper("straße") == "STRAßE"   // full mapping gives STRASSE
    assert std.text.lower("ΟΔΟΣ") == "οδοσ"       // full mapping ends with ς
    assert std.text.lower("İ") == "i"             // full mapping adds U+0307
    assert std.text.ascii_lower_str("ÄBC") == "Äbc"
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     for s in ["straße", "ΟΔΟΣ", "İstanbul", "ÄBC"] {
#>         std.sys.Stdio.write_out("$s  lower ${std.text.lower(s)}  upper ${std.text.upper(s)}\n")?
#>     }
#> }
```

`std.text.ascii_lower_str` and `ascii_upper_str` change only `A` to `Z` and `a` to `z`. Use them for identifiers, HTTP headers and other ASCII syntax, where changing `İ` would be a bug. `lower_char` and `upper_char` map one `std.text.Char`.

To compare without case, use `std.text.eq_fold(a, b)`. It applies simple case folding, so `ß` and `SS` stay different. `std.text.eq_ignore_ascii_case` and `std.text.find_fold_from` fold ASCII letters only:

```blood
test "caseless comparison" {
    assert std.text.eq_fold("ΣΊΣΥΦΟΣ", "σίσυφος")
    assert !std.text.eq_fold("Straße", "STRASSE")
    assert !std.text.eq_ignore_ascii_case("Ärger", "äRGER")
    assert std.text.eq_ignore_ascii_case("Content-Type", "content-type")
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     std.sys.Stdio.write_out("eq_fold(ΣΊΣΥΦΟΣ, σίσυφος) = ${std.text.eq_fold("ΣΊΣΥΦΟΣ", "σίσυφος")}\n")?
#>     std.sys.Stdio.write_out("eq_fold(Straße, STRASSE) = ${std.text.eq_fold("Straße", "STRASSE")}\n")?
#>     std.sys.Stdio.write_out("eq_ignore_ascii_case(Ärger, äRGER) = ${std.text.eq_ignore_ascii_case("Ärger", "äRGER")}\n")?
#> }
```

## Whitespace and letters

`s.trim()`, `split_whitespace` and `words_views` treat only ASCII spaces, tabs and line breaks as whitespace. A no-break space U+00A0 or an ideographic space U+3000 stays. `std.text.is_whitespace(c)` knows the Unicode list, and `is_alphabetic` and `is_alphanumeric` test the matching Unicode properties. With them you can write a trim that knows Unicode:

```blood
/// `s` without leading or trailing Unicode whitespace.
pub fn trim_unicode(s: str) -> view str {
    let start = s.len()
    let end: u64 = 0
    for x in s.char_indices() {
        if !std.text.is_whitespace(x.1) {
            if start == s.len() { start = x.0 }
            end = x.0 + std.text.decode_char(s, x.0).len
        }
    }
    if start == s.len() { return s[0..0] }
    s[start..end]
}

test "Unicode whitespace" {
    let s = "\u{3000}東京\u{A0}"
    assert s.trim() == s
    assert trim_unicode(s) == "東京"
    assert std.text.is_alphabetic(std.text.Char('東'))
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     let s = "\u{3000}東京\u{A0}"
#>     std.sys.Stdio.write_out("trim:         [${s.trim()}] ${s.trim().len()} bytes\n")?
#>     std.sys.Stdio.write_out("trim_unicode: [${trim_unicode(s)}] ${trim_unicode(s).len()} bytes\n")?
#> }
```

A character literal is a plain `u32`, so a function that takes a `std.text.Char` needs `std.text.Char('東')`. That call checks the value is a scalar and traps if it isn't.

## Decoding bytes

Bytes from a file, a socket or C become a `str` only after a UTF-8 check. `std.text.from_utf8` fails with `std.Malformed` on bytes that aren't valid UTF-8, including encoded surrogates, overlong forms and a sequence cut off at the end. `std.text.from_utf8_lossy` replaces each bad sequence with U+FFFD instead. [Text](text-bytes#utf-8) has more on both, and on reading files.

```blood
pub fn check(bytes: Vec<u8>) -> str {
    try { std.text.from_utf8(bytes)? } catch { std.Malformed { .. } => "refused" }
}

test "what from_utf8 refuses" {
    assert check([0xE2, 0x82, 0xAC]) == "€"
    assert check([0xED, 0xA0, 0x80]) == "refused"   // the surrogate U+D800
    assert check([0xC0, 0xAF]) == "refused"         // '/' in two bytes
    assert check([0xE2, 0x82]) == "refused"         // cut off
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     std.sys.Stdio.write_out("E2 82 AC: ${check([0xE2, 0x82, 0xAC])}\n")?
#>     std.sys.Stdio.write_out("ED A0 80: ${check([0xED, 0xA0, 0x80])}\n")?
#>     std.sys.Stdio.write_out("C0 AF:    ${check([0xC0, 0xAF])}\n")?
#>     std.sys.Stdio.write_out("E2 82:    ${check([0xE2, 0x82])}\n")?
#> }
```

## UTF-16

Windows APIs, Java and JavaScript count text in 16-bit units, where a scalar above U+FFFF takes two units called a surrogate pair. [std/utf16](std-utf16) converts between the two encodings:

```blood
test "UTF-16 round trip" {
    let units = std.utf16.utf8_to_utf16("a😀")
    let want: Vec<u16> = [0x61, 0xD83D, 0xDE00]
    assert units == want
    assert std.utf16.utf16_to_utf8_strict(units)? == "a😀"

    let lone: Vec<u16> = [0xD83D, 0x61]                 // half a pair
    assert std.utf16.utf16_to_utf8_lossy(lone) == "\u{FFFD}a"
    let r = try { std.utf16.utf16_to_utf8_strict(lone)? } catch { std.Malformed { .. } => "refused" }
    assert r == "refused"
}
#>
#> pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
#>     let units = std.utf16.utf8_to_utf16("a😀")
#>     std.sys.Stdio.write_out("\"a😀\" is ${units.len()} UTF-16 units:")?
#>     for u in units { std.sys.Stdio.write_out(" ${std.text.fmt_hex_u64_upper(u.to_u64(), 4)}")? }
#>     std.sys.Stdio.write_out("\n")?
#> }
```

A JavaScript string's `length` is `utf8_to_utf16(s).len()`, so use that when you enforce a limit another system counts in UTF-16. Windows file names can hold a lone surrogate, which no `str` can. `std.utf16.utf16_to_wtf8` and `wtf8_to_utf16` carry such names through as bytes in WTF-8, the extension of UTF-8 that allows them.

## Compared with Rust, Go and JavaScript

Blood's rules are closest to Rust's. Go and JavaScript let a string hold text that isn't valid Unicode.

| | Blood | Rust | Go | JavaScript |
|---|---|---|---|---|
| A string holds | Valid UTF-8 | Valid UTF-8 | Any bytes | UTF-16 units |
| `s[i]` | Compile error | Compile error | A byte | A UTF-16 unit |
| Bad slice | Traps | Panics | Allowed | Allowed |
| Checked slice | `s.get_view(a, b)` | `s.get(a..b)` | None | None |
| Length counts | Bytes | Bytes | Bytes | UTF-16 units |
| A loop yields | Scalars | Scalars | Scalars | Code points |
| Graphemes | In std | A crate | A package | `Intl.Segmenter` |
| Normalization | None | A crate | A package | `normalize()` |
| `"ß"` uppercased | `ß` | `SS` | `ß` | `SS` |

In Go, a slice through the middle of a character gives bytes that aren't valid UTF-8, and `for range` turns each bad byte into U+FFFD. In JavaScript, `s[i]` and `slice` can return half of a surrogate pair, and `"a😀".length` is 3.

## What's missing

As of Blood 0.0.27, these aren't in std:

- Normalization to NFC, NFD, NFKC or NFKD. Blood 0.0.27 adds `std.text.decompose`, `compose` and `combining_class` for single scalars, which a whole-string normalizer can be built on, but no function that normalizes a `str`.
- Full case mapping and full case folding, so `ß` doesn't become `SS` and a final `Σ` lowercases to `σ` instead of `ς`. There are no locale rules either, such as Turkish dotted and dotless `i`.
- Collation. Sorting follows code points, not any language's alphabet.
- Word and sentence boundaries (the rest of UAX #29) and line-break opportunities (UAX #14).
- A grapheme iterator, a reversed `chars()`, and `trim`, `split_whitespace` and `find_fold_from` that know Unicode whitespace and case.
