# blood-nfd

Unicode canonical decomposition (NFD) for [Blood](https://github.com/anomalyco/blood), and text folded for search:
lowercase, no accents, split into words, or found in the original text. Pure Blood, no dependencies.

`é` can be one code point (`U+00E9`) or two (`e` and `U+0301`). They look the same and compare as different.
NFD gives both the same form, and separates accents from letters, which is the first step of a search that ignores them.

This is an independent project. It is not part of Blood and is not made by the Blood team.

## Use

```sh
blood pkg add github:tedin7/blood-nfd@v0.3.0 --name nfd
```

```blood
namespace app

test "one word, two spellings" {
    assert "perch\u{E9}" != "perche\u{301}"
    assert nfd.normalize("perch\u{E9}") == nfd.normalize("perche\u{301}")
}

test "search ignores case and accents" {
    assert nfd.fold("PERCHÉ") == "perche"
    assert nfd.words("L'Été, 2024!") == ["l", "ete", "2024"]
}

test "the place in the original text" {
    let text = "Il Caffè, un caffe\u{300}"
    let places = nfd.find_all(text, "CAFFE")
    assert [text[m.start..m.end].clone() for m in places] == ["Caffè", "caffe\u{300}"]
}
```

| Function | What it does |
|---|---|
| `nfd.normalize(s) -> str` | `s` in Normalization Form D |
| `nfd.decompose_into(c, mut out)` | appends the full decomposition of one scalar, without reordering marks |
| `nfd.fold(s, drop) -> str` | `s` in lowercase and without marks, for comparing; not for showing |
| `nfd.find_all(text, what, max, drop) -> Vec<nfd.Match>` | where `what` occurs in `text` when both are folded: `start` and `end` are byte offsets in `text` |
| `nfd.find(text, what, drop) -> Option<nfd.Match>` | the first of those |
| `nfd.words(s) -> Vec<str>` | the runs of letters and numbers of `s`, folded |
| `nfd.is_mark(c) -> bool` | General_Category M |
| `nfd.combining_class(c) -> u8` | Canonical_Combining_Class, 0 for a base character |

`max` and `drop` can be left out. `drop` says which marks to ignore: `nfd.Marks.All`, the default, or `nfd.Marks.Nonspacing`,
which keeps the marks that take space, such as many vowel signs of Indic scripts.

A match is always whole characters, with the marks that follow them, so it can be highlighted or replaced as it is.
A character found in part counts whole: `하` is found in `한`. Matches do not overlap, and a `what` that is empty or only marks finds nothing.

## Limits

- NFD only. There is no NFC, NFKC or NFKD, and no streaming or "is it already normalized" check.
- `fold` works one character at a time: `ß` does not become `ss`, and a ligature such as `ﬁ` stays whole. Both `σ` and `ς` give `σ`.
- `fold` drops every mark, so scripts that write vowels as marks (Devanagari, Thai, ...) lose them; with `Nonspacing` they lose only some. Compare two folded texts; do not show them.
- `find_all` folds the whole text at every call: about 5 to 35 ms for 1 MB on one x86-64 server, depending on the script and on how many matches there are.
- `words` does not segment languages written without spaces: a run of Chinese characters is one word.
- Unicode 16.0.0; lowercase and "is a letter or a number" come from Blood's `std.text`, which may be newer. Characters added later are left as they are.
- Written and tested with Blood 0.0.19, which is pre-alpha: a newer compiler may need changes here.

## Checks

`blood test` runs the unit tests. The full check reads the official
[NormalizationTest.txt](https://www.unicode.org/Public/16.0.0/ucd/NormalizationTest.txt), which is not in this repository:

```sh
curl -O https://www.unicode.org/Public/16.0.0/ucd/NormalizationTest.txt
curl -O https://www.unicode.org/Public/16.0.0/ucd/UnicodeData.txt
blood build conformance.main --release -o conformance-check
./conformance-check NormalizationTest.txt UnicodeData.txt
```

It tests every NFD rule in the file, then that each code point the file does not list stays unchanged.
With `UnicodeData.txt` it also checks `is_mark`, `fold` and `find` on every character listed there.
Version 0.3.0 prints `1355244 checks, 0 wrong` with Blood 0.0.19 on Linux x86-64.

`table.blood` is generated from
[UnicodeData.txt](https://www.unicode.org/Public/16.0.0/ucd/UnicodeData.txt) by `tools/generate.py`.

## License

[MIT](LICENSE). The tables are derived from the Unicode Character Database, under the
[Unicode License V3](UNICODE-LICENSE.txt).

Written with the help of an AI assistant (Claude).
