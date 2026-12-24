---
title: regex
description: Regular expressions. 236 public items.
---

```sh
blood pkg add regex
```

This page has the README from [pkg/regex](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/regex) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

A pure Blood regular expression engine. It needs no capabilities or FFI. A splitter is
compiled once into a `Scanner` (a pattern it can't compile fails `regex.Refused`) and then
scanned without allocating:

```blood show
fn word_scanner() -> regex.Scanner fails { regex.Refused } {
    let word = regex.pattern("\\s+|\\p{L}+|[\\s\\S]", regex.ascii())?
    regex.scanner(word)
}
```

## Engines

- `pattern(text, unicode)` / `pattern_unicode(text) -> Compiled` builds a **splitter**.
  `end(scanner, bytes, start)` returns the exclusive end of the chosen piece at `start`.
  A split pattern must cover every byte, so it ends with a catch-all. `end_open` reports
  `Cut.Pending` until a byte decides the piece or completes a partial UTF-8 scalar.
- `Matcher.compile(pattern, options)`, `Matcher.compile_with_unicode(pattern, tables, options)`, and
  `Matcher.from_parsed(parsed, options) -> Matcher` (configured via `CompileOptions`, or trailing
  labeled args such as `word: true`, `ucp: true`, `unicode: false`, `budget: .Runtime`,
  `longest: true`, `dialect: .PosixEre`) support **whole-input** `matches`, **presence** `is_match` / `is_match_bytes`,
  **spans** `find`, `find_at`, `find_bytes`, `find_all`, `find_all_bytes`, and **captures**
  `captures`, `captures_at`, `captures_all`, `capture_names`, `capture_index`. Pass
  `CompileOptions {}` for defaults (builtin UCD 16.0.0, ASCII POSIX classes, const-bounded DFA).
- `pike(text, unicode)` / `pike_unicode(text)` / `pike_from_parsed(parsed) -> Pike` runs
  **ordered** search with reusable `PikeWork`, submatch `Captures` and replacement templates
  (`expand_template`, `expand_template_into`, `template_needs_captures`, `validate_template`).
- `compile_pcre(pattern)` / `compile_pcre_with(pattern, opts) -> PcreMatcher` (`pcre.blood`, with `PcreOptions` and reusable `PcreScratch`) runs the separate backtracking PCRE engine for patterns that need backreferences, lookaround, or possessive quantifiers. All `PcreMatcher` searches enforce the same per-attempt and search-wide budgets: `is_match`, `find`, and `captures_at` return `false` / `.None` on exhaustion (setting `PcreScratch.budget_exceeded` on `*_scratch` calls), while the fallible `try_*` variants surface `MatchLimitExceeded`.

Spans are half-open byte offsets. DFA searches prefer the longest match at the earliest start:
`find` on `a|ab` in `ab` returns `0..2`. Pike searches and captures prefer the first successful
alternative (`0..1`). Lazy, multiline-anchor, mixed-anchor, wide literal alternation and runtime
Pike fallback searches also use first priority. `matches` asks whether the entire input belongs
to the language, regardless of which prefix would win a search. Iterators suppress an empty
match at the end of the previous match and advance after an empty by one scalar, or one byte in
byte mode and the `_raw` iterators. Ill-formed UTF-8 breaks a scalar match; later valid text is
still searchable. Raw byte atoms can match invalid bytes. Likewise, in strict Unicode mode a
non-empty negative lookahead `(?!X)` intentionally evaluates over scalars and rejects an
ill-formed UTF-8 byte (e.g. `a(?!b)` returns `false` on `b"a\xff"`); byte mode
(`unicode: false` / `(?-u)`), raw-byte/lossy patterns, and the separate byte-oriented
`compile_pcre` engine inspect raw bytes and return `true`.

## How a search runs

`parse_unicode` / `parse_runtime` produce a `Parsed` tree. `Parsed.info()` exposes its
`PatternInfo`, including `has_lookaround` for callers that reject lookaround. The default
engine never backtracks.

- For positive runs such as `a{1000}`, `[a-z]{200}` or `(ab){100}`, `engine/run.blood` can
  store one counted transition instead of a state per copy. A nonmember at the last required
  byte rules out a window of starts. Unicode runs count decoded scalars; periodic literal
  runs compare bytes one period apart. Greedy sequences over a single byte class can reserve
  their mandatory suffix and compute capture positions from the surplus. Assertions, ambiguous
  units, and unsupported capture shapes use the general engines.
- `prefilter.blood` derives required bytes and fixed-gap pairs from the tree. These
  filters can reject a region but a candidate still needs verification. `teddy.blood`
  handles 2–8 literals with SlimTeddy and 9–64 with FatTeddy; a complete literal set can
  answer directly. Wider literal alternatives can use Aho–Corasick.
- General patterns use eager forward and unanchored DFAs. `has_flat_dfa()` includes counted
  transitions. If only the forward table fits, the scanner can try a candidate and then
  carry the earliest live start per state. Otherwise runtime compilation can fall back to
  the ordered Pike VM. Once an earlier start has reached the entry instruction at this
  byte, a lower-priority fresh start adds no new paths. Pike keeps one winning thread per
  instruction per input position, with additional work for capture slots. The built-in
  runtime dialect can also lower more than 63 scalar classes to UTF-8 byte instructions
  while retaining scalar search boundaries.

## Language and limits

Literals, `.`, `\n \r \t \f \v \0`, hex escapes, `\p{Lu}` / `\P{...}` / `\p{^...}` properties,
POSIX classes, `\d`, `\w`, `\s` and their complements, class ranges, negation and set operations,
`^` / `$`, `\A` / `\z`, `\b` / `\B`, numbered and named groups (`(?P<name>...)`, `(?<name>...)`),
`(?:...)`, `|`, greedy and lazy `? * + {m} {m,} {m,n}`, and `(?!X)` over one class or scalar.
Use `${name}` for Unicode names and names containing `.`, `[` or `]` in templates.

Inline flags `i`, `m`, `R`, `s`, `u`, `x`, `U` are scoped `(?flags:...)` or group-wide
`(?flags)` with `-` negation. `R` excludes CR and LF from dot unless `s` is set, and `mR`
never splits a CRLF pair. Runtime `x` ignores whitespace and `#` comments inside classes too;
const-bounded patterns keep those class characters literal. A trailing `+` can make a single
symbol's quantifier possessive in const-bounded patterns; runtime syntax permits stacked repeats.

Setting `CompileOptions.dialect` to `Dialect.PosixBre` or `Dialect.PosixEre` switches
`Matcher.compile` and `Matcher.compile_with_unicode` to the linear-time subset of POSIX.1-2017
BRE (§9.3) or ERE (§9.4): `\` is literal and leading `]` is literal inside `[...]`, bracket set
operators and nesting are disabled, stacked quantifiers are rejected in both dialects (`PosixEre`
also rejects inline `(?...)` groups and lazy/possessive suffixes, whereas in `PosixBre` unescaped
`(`, `)`, `?`, `+`, `{`, `}`, and `|` match literally), Perl escapes (`\d`, `\w`, `\s`, `\b`, `\x`,
`\u`) match literally rather than as classes, and GNU BRE extensions (`\+`, `\?`, `\|`) stay literal
in `PosixBre`. In `PosixEre`, an unmatched `)` and bare `}` outside a bound match literally per
POSIX.1-2017 §9.4.3. Backreferences (`\1`–`\9`), collating symbols (`[[.ch.]]`), equivalence classes
(`[[=a=]]`), and negated `[:^...:]` classes are refused. Pair with `longest: true` for POSIX
leftmost-longest spans on PikeVM paths, and pair `unicode: false` with `budget: BudgetMode.Runtime`
for raw-byte `.` / negated-class matching (matching `Dialect.Default`); `.` excludes newline and
`^`/`$` match start/end of input.

`Refused { from, to, why }` reports unsupported syntax (including backreferences, lookbehind
and positive lookahead) and budget failures. The separate PCRE engine (`compile_pcre_with`) shares the runtime parser's 1,048,576-byte length and 16,384 distinct-atom caps while keeping its own limits (16,384 AST nodes, 32,768 bytecode instructions, 249 nested groups/lookarounds, and 256-scalar lookbehind width).
Const-bounded parsing allows 4,096 pattern bytes, 64 captures, 512 distinct atoms and 16,384
estimated nodes. Runtime parsing allows 1,048,576 bytes, 16,384 captures, 16,384 distinct atoms
and 2,097,152 estimated nodes; the runtime Pike program also has a 2,097,152 instruction cap.
The parser bounds group and class depth (32 frames) and repeat depth (250 per path).
Determinization has independent work and table budgets; a compact run still obeys parse limits.

Builtin pinned **UCD 16.0.0** tables live in `ucd/ucd.blood` and `ucd/scripts.blood` (used by `Matcher.compile`,
`*_unicode`, and `analyze`). Scripts, binary properties and `\p{Age=}`/`\p{scx=}` live only
there, so they resolve even when a caller pins `regex.ascii()`: `\p{Greek}`, `\p{Han}` and
`\p{Alphabetic}` compile against any `Unicode` value. `ucd/scripts.blood` also pins `ScriptExtensions-16.0.0.txt`, so
`lookup_script_ext_chars` answers PCRE2's bare-script sets while `lookup_script_chars` stays the
plain `Script` property. `regex.Unicode { general, properties, folding }` lets callers supply
custom UCD rows; `regex.ascii()` pins the ASCII subset.

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/regex/aho.blood](#pkg-regex-aho-blood) | 9 |
| [pkg/regex/fast_lit.blood](#pkg-regex-fast-lit-blood) | 19 |
| [pkg/regex/find/forward.blood](#pkg-regex-find-forward-blood) | 0 |
| [pkg/regex/match.blood](#pkg-regex-match-blood) | 12 |
| [pkg/regex/match/find.blood](#pkg-regex-match-find-blood) | 26 |
| [pkg/regex/match/scan.blood](#pkg-regex-match-scan-blood) | 1 |
| [pkg/regex/parse.blood](#pkg-regex-parse-blood) | 16 |
| [pkg/regex/parse/sets.blood](#pkg-regex-parse-sets-blood) | 4 |
| [pkg/regex/pattern.blood](#pkg-regex-pattern-blood) | 4 |
| [pkg/regex/pcre.blood](#pkg-regex-pcre-blood) | 30 |
| [pkg/regex/pcre/prefilter.blood](#pkg-regex-pcre-prefilter-blood) | 7 |
| [pkg/regex/pcre/scan.blood](#pkg-regex-pcre-scan-blood) | 5 |
| [pkg/regex/pike.blood](#pkg-regex-pike-blood) | 23 |
| [pkg/regex/pike/template.blood](#pkg-regex-pike-template-blood) | 4 |
| [pkg/regex/prefilter.blood](#pkg-regex-prefilter-blood) | 5 |
| [pkg/regex/regex.blood](#pkg-regex-regex-blood) | 15 |
| [pkg/regex/teddy.blood](#pkg-regex-teddy-blood) | 19 |
| [pkg/regex/ucd/scripts.blood](#pkg-regex-ucd-scripts-blood) | 19 |
| [pkg/regex/ucd/ucd.blood](#pkg-regex-ucd-ucd-blood) | 18 |

## pkg/regex/aho.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-AhoCorasick"><a class="ref-name" href="#regex-AhoCorasick">regex.AhoCorasick</a></div>

```blood sig
pub struct AhoCorasick
```

A compiled Aho–Corasick automaton over non-empty exact byte literals, with a dense root row and
a first-byte `mask64` skip for blocks that cannot start any literal (`first_n == 0` disables it).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-aho_build"><a class="ref-name" href="#regex-aho_build">regex.aho_build</a></div>

```blood sig
pub fn regex.aho_build(needles: Vec<str>) -> Option<AhoCorasick>
```

Build an automaton over `needles` in alternation order, or `None` for a degenerate set (fewer
than two arms, an empty arm, or more trie nodes than `u32` ids can name).

<div class="ref-item" id="regex-aho_build_fold"><a class="ref-name" href="#regex-aho_build_fold">regex.aho_build_fold</a></div>

```blood sig
pub fn regex.aho_build_fold(needles: Vec<str>, fold: bool) -> Option<AhoCorasick>
```

Build an automaton over `needles` in alternation order, ASCII-lowercasing both sides when
`fold` is set (simple ASCII case folding, exactly `bgrep`'s literal fold).

<div class="ref-item" id="regex-AhoCorasick-find_at"><a class="ref-name" href="#regex-AhoCorasick-find_at">regex.AhoCorasick.find_at</a></div>

```blood sig
pub fn AhoCorasick.find_at(a: AhoCorasick, m: Matcher, d: [u8], from: u64) -> Option<Span>
```

Leftmost-first match at or after byte `from`: the smallest start where any arm matches, and
among the arms matching there the lowest arm index (alternation order), like the PikeVM.

A `-w` matcher checks every arm's `(?<!\w)…(?!\w)` edges **before** the arm can become the
best hit, so an arm the boundary rejects never hides another arm at the same start (`a|ab` on
`"ab "` reports `ab`, `a b|a` on `"a bc"` reports `a`).

<div class="ref-item" id="regex-AhoCorasick-find_at_mode"><a class="ref-name" href="#regex-AhoCorasick-find_at_mode">regex.AhoCorasick.find_at_mode</a></div>

```blood sig
pub fn AhoCorasick.find_at_mode(a: AhoCorasick, m: Matcher, d: [u8], from: u64, longest: bool) -> Option<Span>
```

<div class="ref-item" id="regex-AhoCorasick-find_bytes_at"><a class="ref-name" href="#regex-AhoCorasick-find_bytes_at">regex.AhoCorasick.find_bytes_at</a></div>

```blood sig
pub fn AhoCorasick.find_bytes_at(a: AhoCorasick, d: [u8], from: u64) -> Option<Span>
```

<div class="ref-item" id="regex-AhoCorasick-find_candidate_at"><a class="ref-name" href="#regex-AhoCorasick-find_candidate_at">regex.AhoCorasick.find_candidate_at</a></div>

```blood sig
pub fn AhoCorasick.find_candidate_at(a: AhoCorasick, m: Matcher, d: [u8], from: u64) -> u64
```

Earliest byte offset `>= from` where a match starts, or `d.len` when none does. A `-w` answer
is a real match start, never a start whose boundary an arm already failed.

<div class="ref-item" id="regex-AhoCorasick-len"><a class="ref-name" href="#regex-AhoCorasick-len">regex.AhoCorasick.len</a></div>

```blood sig
pub fn AhoCorasick.len(a: AhoCorasick) -> u64
```

Number of literals the automaton holds.

<div class="ref-item" id="regex-AhoCorasick-min_len"><a class="ref-name" href="#regex-AhoCorasick-min_len">regex.AhoCorasick.min_len</a></div>

```blood sig
pub fn AhoCorasick.min_len(a: AhoCorasick) -> u64
```

Shortest literal byte length (`>= 1`).


## pkg/regex/fast_lit.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-FastIcasePair"><a class="ref-name" href="#regex-FastIcasePair">regex.FastIcasePair</a></div>

```blood sig
pub struct FastIcasePair { k1: u64, k2: u64, q0: u64, q1: u64, fm0: u64, fm1: u64, m: u64, k3: u8, tail: u8, c1: u8, m1: u8, c2: u8, m2: u8, c3: u8, m3: u8 }
```

Precomputed two-byte SIMD filter metadata for ASCII case-insensitive literal search (64 bytes).
Non-ASCII bytes and non-letter ASCII bytes keep fold mask `0` and compare exactly.

- `k1: u64`: Offset of the primary filter byte inside the needle.
- `k2: u64`: Offset of the secondary filter byte inside the needle.
- `q0: u64`: First overlapped folded word (`u32` LE zero-extended for `4..=8`, `u64` LE for `9..=16`).
- `q1: u64`: Trailing overlapped folded word at `tail`.
- `fm0: u64`: Per-byte ASCII fold mask (`0x20` for letters, `0x00` otherwise) aligned with `q0`.
- `fm1: u64`: Per-byte ASCII fold mask aligned with `q1`.
- `m: u64`: Needle byte length.
- `k3: u8`: Remaining third-byte offset when `m == 3` (`3` if `(k1, k2)` is invalid).
- `tail: u8`: Byte offset of `q1` (`m - 4` for `4..=8`, `m - 8` for `9..=16`).
- `c1: u8`: Folded byte at `k1` (or byte 0 when `m == 1`).
- `m1: u8`: Fold mask (`0x20` or `0x00`) at `k1`.
- `c2: u8`: Folded byte at `k2`.
- `m2: u8`: Fold mask (`0x20` or `0x00`) at `k2`.
- `c3: u8`: Folded byte at `k3` when `m == 3`.
- `m3: u8`: Fold mask (`0x20` or `0x00`) at `k3`.

<div class="ref-item" id="regex-FastLitPair"><a class="ref-name" href="#regex-FastLitPair">regex.FastLitPair</a></div>

```blood sig
pub struct FastLitPair { k1: u64, k2: u64, q0: u64, q1: u64, m: u64, k3: u8, tail: u8, c1: u8, c2: u8, c3: u8 }
```

Precomputed two-byte SIMD filter metadata for an exact literal needle (48 bytes).

- `k1: u64`: Offset of the primary (rarest) filter byte inside the needle.
- `k2: u64`: Offset of the secondary filter byte inside the needle.
- `q0: u64`: First overlapped word (`u32` LE zero-extended for `4..=8`, `u64` LE for `9..=16`).
- `q1: u64`: Trailing overlapped word at `tail` (`u32` LE zero-extended for `4..=8`, `u64` LE for `9..=16`).
- `m: u64`: Needle byte length.
- `k3: u8`: Remaining third-byte offset when `m == 3` (`3` if `(k1, k2)` is invalid).
- `tail: u8`: Byte offset of `q1` (`m - 4` for `4..=8`, `m - 8` for `9..=16`).
- `c1: u8`: Needle byte at `k1` (or byte 0 when `m == 1`).
- `c2: u8`: Needle byte at `k2`.
- `c3: u8`: Needle byte at `k3` when `m == 3`.

<div class="ref-item" id="regex-FastLitRepl"><a class="ref-name" href="#regex-FastLitRepl">regex.FastLitRepl</a></div>

```blood sig
pub struct FastLitRepl { rq0: u64, rq1: u64, tail: u64, r01: u16, r2: u8 }
```

Pre-loaded replacement bytes for equal-length in-place writes (`m >= 2`, 32 bytes).

- `rq0: u64`: First overlapped word (`u32` LE zero-extended for `4..=8`, `u64` LE for `9..=16`).
- `rq1: u64`: Trailing overlapped word at `tail` (`u32` LE zero-extended for `4..=8`, `u64` LE for `9..=16`).
- `tail: u64`: Byte offset of `rq1` (`m - 4` for `4..=8`, `m - 8` for `9..=16`).
- `r01: u16`: First two bytes LE for `m == 2` and `m == 3`.
- `r2: u8`: Third byte for `m == 3`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="regex-FAST_SPARE_LIMIT"><a class="ref-name" href="#regex-FAST_SPARE_LIMIT">regex.FAST_SPARE_LIMIT</a></div>

```blood sig
pub const FAST_SPARE_LIMIT: u64
```

Upper bound on a single output spare-buffer reservation so pathological expansion stays on
incremental growth instead of over-reserving.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-fast_icase_find_from"><a class="ref-name" href="#regex-fast_icase_find_from">regex.fast_icase_find_from</a></div>

```blood sig
pub fn fast_icase_find_from(src: [u8], from: u64, starts: u64, needle: [u8], ip: FastIcasePair) -> u64
```

Finds the first ASCII case-insensitive occurrence of `needle` starting in `from..starts` inside
`src` using precomputed `ip`. Returns `starts` when absent or when inputs are out of range.

<div class="ref-item" id="regex-fast_icase_pair_from"><a class="ref-name" href="#regex-fast_icase_pair_from">regex.fast_icase_pair_from</a></div>

```blood sig
pub fn fast_icase_pair_from(needle: [u8], k1: u64, k2: u64, c1: u8, m1: u8, c2: u8, m2: u8) -> FastIcasePair
```

Builds a `FastIcasePair` from preselected filter offsets `(k1, k2)`, folded bytes `(c1, c2)`,
and ASCII fold masks `(m1, m2)`. Accepts both lowercase and mixed-case `needle` bytes.

<div class="ref-item" id="regex-fast_icase_pair_new"><a class="ref-name" href="#regex-fast_icase_pair_new">regex.fast_icase_pair_new</a></div>

```blood sig
pub fn fast_icase_pair_new(needle: [u8]) -> FastIcasePair
```

Builds a `FastIcasePair` by choosing rare filter offsets over `needle` (lowercased up to 64B).

<div class="ref-item" id="regex-fast_icase_verify"><a class="ref-name" href="#regex-fast_icase_verify">regex.fast_icase_verify</a></div>

```blood sig
pub fn fast_icase_verify(src: [u8], cand: u64, needle: [u8], ip: FastIcasePair) -> bool
```

Verifies a full ASCII case-insensitive `needle` match at `cand` after the filtered pair bytes
`(ip.c1, ip.c2)` already matched at `(ip.k1, ip.k2)`.

<div class="ref-item" id="regex-fast_lit_find_from"><a class="ref-name" href="#regex-fast_lit_find_from">regex.fast_lit_find_from</a></div>

```blood sig
pub fn fast_lit_find_from(src: [u8], from: u64, starts: u64, needle: [u8], lp: FastLitPair) -> u64
```

Finds the first exact occurrence of `needle` starting in `from..starts` inside `src` using
precomputed `lp` (with rarest-byte-first 128B scan and 256B skip loop). Returns `starts` when
absent or when `needle` is empty / `starts` exceeds valid start positions.

<div class="ref-item" id="regex-fast_lit_pair_from"><a class="ref-name" href="#regex-fast_lit_pair_from">regex.fast_lit_pair_from</a></div>

```blood sig
pub fn fast_lit_pair_from(needle: [u8], k1: u64, k2: u64, c1: u8, c2: u8) -> FastLitPair
```

Builds a `FastLitPair` from preselected filter offsets `(k1, k2)` and bytes `(c1, c2)`.

<div class="ref-item" id="regex-fast_lit_pair_new"><a class="ref-name" href="#regex-fast_lit_pair_new">regex.fast_lit_pair_new</a></div>

```blood sig
pub fn fast_lit_pair_new(needle: [u8]) -> FastLitPair
```

Builds a `FastLitPair` by choosing rare filter offsets via `std.bytes.find_pair_offsets`.

<div class="ref-item" id="regex-fast_lit_repl_from"><a class="ref-name" href="#regex-fast_lit_repl_from">regex.fast_lit_repl_from</a></div>

```blood sig
pub fn fast_lit_repl_from(repl: [u8], m: u64) -> FastLitRepl requires repl.len >= m
```

Pre-loads the first and trailing overlapped words of `repl` for in-place writes.
Traps with `requires_violation` when `repl.len < m`.

<div class="ref-item" id="regex-fast_lit_replace_inplace"><a class="ref-name" href="#regex-fast_lit_replace_inplace">regex.fast_lit_replace_inplace</a></div>

```blood sig
pub fn fast_lit_replace_inplace(mut dst: [u8], starts: u64, hit: u64, needle: [u8], repl: [u8], lp: FastLitPair) -> (u64, u64)
```

Equal-length non-overlapping literal replacement in place for matches starting before `starts`
(`m >= 2`, `repl.len == m`, first match already located at `hit`). Returns `(count, last_end)`,
or `(0, 0)` without mutating `dst` when preconditions fail.

<div class="ref-item" id="regex-fast_lit_spare_cap_lim"><a class="ref-name" href="#regex-fast_lit_spare_cap_lim">regex.fast_lit_spare_cap_lim</a></div>

```blood sig
pub fn fast_lit_spare_cap_lim(n: u64) -> u64
```

Adaptive output spare-buffer cap for an `n`-byte input: `8 * n + 65536` bytes, clamped at
`FAST_SPARE_LIMIT` (4 MiB), without overflowing for any `n`.

<div class="ref-item" id="regex-fast_lit_spare_max"><a class="ref-name" href="#regex-fast_lit_spare_max">regex.fast_lit_spare_max</a></div>

```blood sig
pub fn fast_lit_spare_max(n: u64, starts: u64, hit: u64, m: u64, repl_len: u64) -> Option<u64>
```

Safe upper bound on output bytes for replacing non-overlapping `m`-byte matches starting in
`hit..starts` with `repl_len`-byte text in an `n`-byte buffer, capped at `FAST_SPARE_LIMIT`.

<div class="ref-item" id="regex-fast_lit_store_repl"><a class="ref-name" href="#regex-fast_lit_store_repl">regex.fast_lit_store_repl</a></div>

```blood sig
pub fn fast_lit_store_repl(mut dst: [u8], cand: u64, repl: [u8], m: u64, lr: FastLitRepl)
```

Overwrites `dst[cand..cand + m]` with `repl` (`m >= 2`, `repl.len >= m`, `cand + m <= dst.len`).

<div class="ref-item" id="regex-fast_lit_verify"><a class="ref-name" href="#regex-fast_lit_verify">regex.fast_lit_verify</a></div>

```blood sig
pub fn fast_lit_verify(src: [u8], cand: u64, needle: [u8], lp: FastLitPair) -> bool
```

Verifies a full `needle` match at `cand` after `lp.c1`/`lp.c2` already matched at `lp.k1`/`lp.k2`.
Callers must pass a `lp` constructed for `needle` (with distinct `k1, k2 < m` for `m >= 2`).

<div class="ref-item" id="regex-fast_pair_mask128"><a class="ref-name" href="#regex-fast_pair_mask128">regex.fast_pair_mask128</a></div>

```blood sig
pub fn fast_pair_mask128(a: [u8], b: [u8], at: u64, v1: simd<u8, 32>, v2: simd<u8, 32>) -> (bool, u64, u64)
```

Exact-byte specialization of `fast_pair_mask128_m` (`vm1 = vm2 = 0`).

<div class="ref-item" id="regex-fast_pair_mask128_m"><a class="ref-name" href="#regex-fast_pair_mask128_m">regex.fast_pair_mask128_m</a></div>

```blood sig
pub fn fast_pair_mask128_m(a: [u8], b: [u8], at: u64, v1: simd<u8, 32>, vm1: simd<u8, 32>, v2: simd<u8, 32>, vm2: simd<u8, 32>) -> (bool, u64, u64)
```

Rarest-byte-first 4x `u8x32` masked pair check over `a[at..at + 128]` and `b[at..at + 128]`.
Loads `b` only when `v1` hits and extracts bitmasks only when the AND hits; passing
`vm1 = vm2 = 0` folds away to exact comparison. Returns `(any_hit, lo64, hi64)`.


## pkg/regex/find/forward.blood

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="regex-Eq_for_FwdStep">Eq for regex.FwdStep</code></p>


## pkg/regex/match.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-CompileOptions"><a class="ref-name" href="#regex-CompileOptions">regex.CompileOptions</a></div>

```blood sig
pub struct CompileOptions { unicode: bool, ucp: bool, word: bool, budget: BudgetMode, longest: bool, dialect: Dialect }
```

Options controlling how `Matcher.compile`, `Matcher.compile_with_unicode`, and
`Matcher.from_parsed` parse and compile a pattern.

- `unicode: bool`: Start parsing in Unicode mode (`true`) or byte mode (`false`, `rg --no-unicode`) until an inline `(?u)` or `(?-u)` switches it. Ignored by `Matcher.from_parsed`.
- `ucp: bool`: Read POSIX bracket classes (such as `[[:alpha:]]`) as Unicode properties instead of ASCII subsets (the Oniguruma/jq reading). Ignored by `Matcher.from_parsed`.
- `word: bool`: Wrap the pattern in whole-word boundaries `(?<!\w)(?:...)(?!\w)` (`rg -w`).
- `budget: BudgetMode`: Parse and DFA compilation budget (`ConstBounded` vs `Runtime` PikeVM fallback).
- `longest: bool`: Return POSIX leftmost-longest whole-match spans across every backend (DFA, PikeVM, Teddy, and Aho-Corasick). Intended for patterns without submatch captures; `captures` keeps ordered-alternative semantics when `prog.captures >= 1` (with zero groups it stays leftmost-longest).
- `dialect: Dialect`: Pattern syntax grammar (`Default`, `PosixEre`, or `PosixBre`). Ignored by `Matcher.from_parsed`.

<div class="ref-item" id="regex-Matcher"><a class="ref-name" href="#regex-Matcher">regex.Matcher</a></div>

```blood sig
pub struct Matcher
```

A DFA over a pattern's classes. State 0 is dead and 1 the start: `next[state * stride + class]`
is the state after one scalar of `class`, and bit `k` of `accepts[state]` says a match can end
there when the next symbol is class `k`, or end of input for the bit `one << stride`. Keeping
the whole mask, not one bit, is what makes `$` and `(?!X)` mean what they say: end of input and
the scalar outside `X` are different questions, and a search asks one of them per position.
`alphabet` maps a scalar to its class, as for `reader`.

`fwd` and `un` restate that table for scanning raw bytes: one `u32` per state and class, with
the next state already shifted into its row, so a step is one array load. `fwd` starts where
the pattern does and `un` may start a match at any symbol. A positive run can encode these
transitions with one counter in `prog.run`. `fast` means one class covers all wide scalars.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="regex-Dialect"><a class="ref-name" href="#regex-Dialect">regex.Dialect</a></div>

```blood sig
pub enum Dialect { Default, PosixEre, PosixBre }
```

Pattern syntax grammar accepted by `Matcher.compile` and `Matcher.compile_with_unicode`.

`PosixBre` and `PosixEre` parse the linear-time subset of POSIX.1-2017 BRE (§9.3) and
ERE (§9.4), without GNU BRE extensions (`\+`, `\?`, `\|`) or Perl escapes (`\d`, `\w`,
`\s`). Backreferences (`\1`–`\9`), collating symbols (``.ch.``), equivalence classes
(`[[=a=]]`), and negated `[:^...:]` classes fail with `Refused`. In `PosixEre`, an unmatched
`)` and a bare `}` outside a bound match literally per POSIX.1-2017 §9.4.3. Set
`CompileOptions.longest = true` to request POSIX leftmost-longest spans on PikeVM paths;
`.` excludes newline and `^`/`$` match start/end of input, matching `Matcher`'s defaults.

- `Default`: Default `pkg/regex` syntax.
- `PosixEre`: POSIX.1-2017 Extended Regular Expressions (ERE, §9.4).
- `PosixBre`: POSIX.1-2017 Basic Regular Expressions (BRE, §9.3).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-ascii"><a class="ref-name" href="#regex-ascii">regex.ascii</a></div>

```blood sig
pub fn ascii() -> Unicode
```

Pinned rows for ASCII alone: `A-Z` is `Lu`, `a-z` is `Ll`, `0-9` is `Nd`, tab to carriage
return and space are `White_Space`, and `A-Z` fold to `a-z`. So `\s`, `\d`, `\p{L}` and `(?i:)`
work over ASCII and match no other scalar; pin the UCD files for the rest.

<div class="ref-item" id="regex-is_word_scalar"><a class="ref-name" href="#regex-is_word_scalar">regex.is_word_scalar</a></div>

```blood sig
pub fn is_word_scalar(c: u32) -> bool
```

Whether `c` is a Unicode 16.0.0 Perl word scalar (`\w` in default Unicode mode).

<div class="ref-item" id="regex-Matcher-compile"><a class="ref-name" href="#regex-Matcher-compile">regex.Matcher.compile</a></div>

```blood sig
pub fn Matcher.compile(pattern: str, options: CompileOptions) -> Matcher fails { Refused }
```

Parse `pattern` against the builtin pinned UCD 16.0.0 tables and compile it to a `Matcher`.
Supports inline `(?-u)` / `(?u)` / `(?s)` flags under `Dialect.Default`, or POSIX.1-2017
BRE/ERE under `Dialect.PosixBre` / `Dialect.PosixEre`; refuses unsupported syntax, unknown
properties, or patterns exceeding the selected `options.budget`.

<div class="ref-item" id="regex-Matcher-compile_with_unicode"><a class="ref-name" href="#regex-Matcher-compile_with_unicode">regex.Matcher.compile_with_unicode</a></div>

```blood sig
pub fn Matcher.compile_with_unicode(pattern: str, tables: Unicode, options: CompileOptions) -> Matcher fails { Refused }
```

Parse `pattern` against caller-pinned `tables` (such as `regex.ascii()`) and compile it to a
`Matcher`.

<div class="ref-item" id="regex-Matcher-from_parsed"><a class="ref-name" href="#regex-Matcher-from_parsed">regex.Matcher.from_parsed</a></div>

```blood sig
pub fn Matcher.from_parsed(parsed: Parsed, options: CompileOptions) -> Matcher fails { Refused }
```

Compile an already-parsed `Parsed` tree to a `Matcher` without re-parsing.
Applies `options.word`, `options.budget`, and `options.longest`; `options.unicode`,
`options.ucp`, and `options.dialect` are parse-time options and do not alter `parsed`. Whole-word compilation
(`word: true`) of a tree parsed against custom pinned `Unicode` tables in Unicode mode requires
`Matcher.compile_with_unicode`.

<div class="ref-item" id="regex-Matcher-has_flat_dfa"><a class="ref-name" href="#regex-Matcher-has_flat_dfa">regex.Matcher.has_flat_dfa</a></div>

```blood sig
pub fn Matcher.has_flat_dfa(m: Matcher) -> bool
```

Whether `is_match`/`find` can search a whole buffer with flat transitions or a counted edge.

<div class="ref-item" id="regex-Matcher-has_teddy"><a class="ref-name" href="#regex-Matcher-has_teddy">regex.Matcher.has_teddy</a></div>

```blood sig
pub fn Matcher.has_teddy(m: Matcher) -> bool
```

Whether `m` compiled a portable SIMD `Teddy` multi-literal prefilter (`2..=64` literals).

<div class="ref-item" id="regex-Matcher-teddy_is_full"><a class="ref-name" href="#regex-Matcher-teddy_is_full">regex.Matcher.teddy_is_full</a></div>

```blood sig
pub fn Matcher.teddy_is_full(m: Matcher) -> bool
```

Whether `m` is a pure multi-literal alternation served directly by `Teddy`.

<div class="ref-item" id="regex-Matcher-uses_pike"><a class="ref-name" href="#regex-Matcher-uses_pike">regex.Matcher.uses_pike</a></div>

```blood sig
pub fn Matcher.uses_pike(m: Matcher) -> bool
```

Whether `m` routes matching through the general Pike engine instead of a deterministic scan.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="regex-Eq_for_Dialect">Eq for regex.Dialect</code> <code id="regex-Show_for_Dialect">Show for regex.Dialect</code></p>


## pkg/regex/match/find.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-Scratch"><a class="ref-name" href="#regex-Scratch">regex.Scratch</a></div>

```blood sig
pub struct Scratch
```

Reusable search scratch for `Matcher` paths that invoke the PikeVM (lazy, multiline,
mixed-anchor, runtime-fallback matchers, and Unicode `\B` on non-ASCII bytes). Flat-DFA,
counted-run, Teddy, and Aho-Corasick matchers allocate nothing internally and can call
`Matcher.find_all_bytes_into` directly.

<div class="ref-item" id="regex-Span"><a class="ref-name" href="#regex-Span">regex.Span</a></div>

```blood sig
pub struct Span { lo: u64, hi: u64 }
```

A half-open byte span: the text from `lo` up to `hi`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-find"><a class="ref-name" href="#regex-find">regex.find</a></div>

```blood sig
pub fn find(m: Matcher, s: str) -> Option<Span>
```

First match of `m` inside `s` using the same tie break as `find_all`. A whole-input
`^` pins the start to byte 0.

<div class="ref-item" id="regex-find_all"><a class="ref-name" href="#regex-find_all">regex.find_all</a></div>

```blood sig
pub fn find_all(m: Matcher, s: str) -> buf<Span>
```

Every non-overlapping leftmost-longest match of `m` in `s`, in order (leftmost-first when
lazy, multiline, or routed through PikeVM or a wide literal alternation). An empty match
immediately adjacent to the end of the previous non-empty match is suppressed (matching
`ripgrep` / Rust `regex`), and an empty match advances one scalar so the scan always ends.

<div class="ref-item" id="regex-find_all_bytes"><a class="ref-name" href="#regex-find_all_bytes">regex.find_all_bytes</a></div>

```blood sig
pub fn find_all_bytes(m: Matcher, d: [u8]) -> buf<Span>
```

Every non-overlapping match of `m` inside raw bytes `d`, in the same order as `find_all`,
suppressing empty matches immediately
adjacent to the end of the previous non-empty match and stepping past UTF-8 scalars (or single
bytes under `--no-unicode` / `byte_mode`), preserving UTF-8 boundaries for replacement callers.

<div class="ref-item" id="regex-find_all_bytes_raw"><a class="ref-name" href="#regex-find_all_bytes_raw">regex.find_all_bytes_raw</a></div>

```blood sig
pub fn find_all_bytes_raw(m: Matcher, d: [u8]) -> buf<Span>
```

Raw-byte twin of `find_all_bytes` for `rg`-compatible searchers: an empty match always steps
one byte and never snaps to a scalar boundary, matching `rg`'s bytes-mode span offsets.

<div class="ref-item" id="regex-find_at"><a class="ref-name" href="#regex-find_at">regex.find_at</a></div>

```blood sig
pub fn find_at(m: Matcher, s: str, from: u64) -> Option<Span>
```

The leftmost match of `m` inside `s` starting at or after byte `from`.

<div class="ref-item" id="regex-find_bytes"><a class="ref-name" href="#regex-find_bytes">regex.find_bytes</a></div>

```blood sig
pub fn find_bytes(m: Matcher, d: [u8]) -> Option<Span>
```

Leftmost-longest valid UTF-8 match of `m` inside raw bytes `d`, skipping ill-formed UTF-8
bytes without rejecting unrelated valid spans elsewhere in `d`. `^` stays pinned to byte 0 and
`$` stays pinned to `d.len`.

<div class="ref-item" id="regex-is_match"><a class="ref-name" href="#regex-is_match">regex.is_match</a></div>

```blood sig
pub fn is_match(m: Matcher, s: str) -> bool
```

Whether `m`'s pattern matches anywhere in `s`.

<div class="ref-item" id="regex-is_match_bytes"><a class="ref-name" href="#regex-is_match_bytes">regex.is_match_bytes</a></div>

```blood sig
pub fn is_match_bytes(m: Matcher, d: [u8]) -> bool
```

Whether `m`'s pattern matches any valid UTF-8 span inside the raw bytes `d`. Ill-formed UTF-8
bytes never match any scalar class (`.`, `\w`, `\s`, `\S`, `[^a]`) and break in-flight matches
(resetting an unanchored scan to start state / non-word context, or stopping an anchored scan),
while valid UTF-8 spans elsewhere in `d` still match (like `ripgrep`).

<div class="ref-item" id="regex-Matcher-capture_index"><a class="ref-name" href="#regex-Matcher-capture_index">regex.Matcher.capture_index</a></div>

```blood sig
pub fn Matcher.capture_index(m: Matcher, name: str) -> Option<u64>
```

1-based capture group index for `name`, or `None` if no group has that name.

<div class="ref-item" id="regex-Matcher-capture_names"><a class="ref-name" href="#regex-Matcher-capture_names">regex.Matcher.capture_names</a></div>

```blood sig
pub fn Matcher.capture_names(m: Matcher) -> [str]
```

Capture group names in 1-based open-paren order (`""` if unnamed; slot `i` is group `i + 1`).

<div class="ref-item" id="regex-Matcher-captures"><a class="ref-name" href="#regex-Matcher-captures">regex.Matcher.captures</a></div>

```blood sig
pub fn Matcher.captures(m: Matcher, hay: str) -> Option<Captures>
```

First leftmost-first match of `m` in `hay` with all capture group spans.

<div class="ref-item" id="regex-Matcher-captures_all"><a class="ref-name" href="#regex-Matcher-captures_all">regex.Matcher.captures_all</a></div>

```blood sig
pub fn Matcher.captures_all(m: Matcher, hay: str) -> Vec<Captures>
```

Eagerly collects every non-overlapping leftmost-first match of `m` in `hay` (with capture
group spans) into `Vec<Captures>`, suppressing empty matches immediately adjacent to the end
of the previous non-empty match.

<div class="ref-item" id="regex-Matcher-captures_at"><a class="ref-name" href="#regex-Matcher-captures_at">regex.Matcher.captures_at</a></div>

```blood sig
pub fn Matcher.captures_at(m: Matcher, hay: str, from: u64) -> Option<Captures>
```

First leftmost-first match of `m` in `hay` at or after byte `from`, with capture group spans.

<div class="ref-item" id="regex-Matcher-find_all_bytes_into"><a class="ref-name" href="#regex-Matcher-find_all_bytes_into">regex.Matcher.find_all_bytes_into</a></div>

```blood sig
pub fn Matcher.find_all_bytes_into(m: Matcher, hay: [u8], mut out: buf<Span>)
```

Appends every non-overlapping match of `m` inside raw bytes `hay` to `out`, in the same order
and with the same empty-match rules as `find_all_bytes`. Call `out.clear()` beforehand to
reuse `out`'s backing buffer across lines or chunks; flat-DFA, counted-run, Teddy, and
Aho-Corasick matchers allocate nothing once `out` has capacity.

<div class="ref-item" id="regex-Matcher-find_all_bytes_into_scratch"><a class="ref-name" href="#regex-Matcher-find_all_bytes_into_scratch">regex.Matcher.find_all_bytes_into_scratch</a></div>

```blood sig
pub fn Matcher.find_all_bytes_into_scratch(m: Matcher, hay: [u8], mut scratch: Scratch, mut out: buf<Span>)
```

Like `Matcher.find_all_bytes_into`, reusing `scratch` when `m` executes via the PikeVM
(lazy, multiline, mixed-anchor, runtime fallback, or Unicode `\B` on non-ASCII bytes).

<div class="ref-item" id="regex-Matcher-find_bytes_at"><a class="ref-name" href="#regex-Matcher-find_bytes_at">regex.Matcher.find_bytes_at</a></div>

```blood sig
pub fn Matcher.find_bytes_at(m: Matcher, hay: [u8], from: u64) -> Option<Span>
```

Leftmost-longest valid UTF-8 match of `m` inside raw bytes `hay` starting at or after byte
`from`, preserving full anchor and word-boundary context before `from` (`^` stays pinned to
byte 0, `$` to `hay.len`, and `\b`/`\B` inspect bytes preceding `from`). Returns `None` when
`from > hay.len`; `from == hay.len` still matches empty anchors such as `$` or `\b`. In Unicode
mode, a `from` inside a valid multi-byte UTF-8 scalar advances to the next scalar boundary.

<div class="ref-item" id="regex-Matcher-find_bytes_at_scratch"><a class="ref-name" href="#regex-Matcher-find_bytes_at_scratch">regex.Matcher.find_bytes_at_scratch</a></div>

```blood sig
pub fn Matcher.find_bytes_at_scratch(m: Matcher, hay: [u8], from: u64, mut scratch: Scratch) -> Option<Span>
```

Like `Matcher.find_bytes_at`, reusing `scratch` when `m` executes via the PikeVM.

<div class="ref-item" id="regex-Matcher-is_match_bytes_at"><a class="ref-name" href="#regex-Matcher-is_match_bytes_at">regex.Matcher.is_match_bytes_at</a></div>

```blood sig
pub fn Matcher.is_match_bytes_at(m: Matcher, hay: [u8], from: u64) -> bool
```

Whether `m`'s pattern matches any valid UTF-8 span inside the raw bytes `hay` starting at or
after byte `from`, preserving full anchor and word-boundary context before `from` (`^` stays
pinned to byte 0, `$` to `hay.len`, and `\b`/`\B` inspect bytes preceding `from`). Returns
`false` when `from > hay.len`.

<div class="ref-item" id="regex-Matcher-is_match_bytes_at_scratch"><a class="ref-name" href="#regex-Matcher-is_match_bytes_at_scratch">regex.Matcher.is_match_bytes_at_scratch</a></div>

```blood sig
pub fn Matcher.is_match_bytes_at_scratch(m: Matcher, hay: [u8], from: u64, mut scratch: Scratch) -> bool
```

Like `Matcher.is_match_bytes_at`, reusing `scratch` and stopping at the first match
without recording capture slots (including on leftmost-longest PikeVM matchers).

<div class="ref-item" id="regex-Matcher-matches"><a class="ref-name" href="#regex-Matcher-matches">regex.Matcher.matches</a></div>

```blood sig
pub fn Matcher.matches(m: Matcher, s: str) -> bool
```

Whether all of `s` spells `m`'s pattern. Delegates to `matches_bytes`.

<div class="ref-item" id="regex-Matcher-scratch"><a class="ref-name" href="#regex-Matcher-scratch">regex.Matcher.scratch</a></div>

```blood sig
pub fn Matcher.scratch(m: Matcher) -> Scratch
```

Reusable search scratch sized for `m` (empty when `m` does not route through the PikeVM).

<div class="ref-item" id="regex-matches_bytes"><a class="ref-name" href="#regex-matches_bytes">regex.matches_bytes</a></div>

```blood sig
pub fn matches_bytes(m: Matcher, d: [u8]) -> bool
```

Whether all of raw byte slice `d` spells `m`'s pattern. Byte-mode matchers match raw bytes;
Unicode matchers step one validated UTF-8 scalar at a time and reject ill-formed UTF-8.

<div class="ref-item" id="regex-matches_empty_at"><a class="ref-name" href="#regex-matches_empty_at">regex.matches_empty_at</a></div>

```blood sig
pub fn matches_empty_at(m: Matcher, d: [u8], at: u64) -> bool
```

Whether `m` matches the empty string anchored strictly at byte `at` in `d`, in O(1) without
scanning forward. Returns `false` immediately whenever `m` cannot match zero bytes.

<div class="ref-item" id="regex-Scratch-new"><a class="ref-name" href="#regex-Scratch-new">regex.Scratch.new</a></div>

```blood sig
pub fn Scratch.new() -> Scratch
```

Empty reusable search scratch (zero heap allocations; grows lazily on the first PikeVM search).


## pkg/regex/match/scan.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-Matcher-next_candidate"><a class="ref-name" href="#regex-Matcher-next_candidate">regex.Matcher.next_candidate</a></div>

```blood sig
pub fn Matcher.next_candidate(m: Matcher, data: [u8], from: u64, to: u64) -> u64 requires from <= to && to <= data.len
```

Earliest byte offset in `from..to` that can belong to a match, using the same sound Teddy
and AST prefilters as the DFA. Any match starting inside `from..to` whose required byte sits
at or past `to` spans `to - 1`, so required-byte prefilters scan to `data.len` and report
`hit` when inside `from..to` or `to - 1` when at or past `to`; every match starting inside
`from..to` is answered below `to`, at or before one of its own bytes. The answer may be a false positive,
never a false negative. Line-oriented callers can verify only the records owning these candidates.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="regex-Eq_for_UnStep">Eq for regex.UnStep</code> <code id="regex-Eq_for_UnWideStep">Eq for regex.UnWideStep</code></p>


## pkg/regex/parse.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-Parsed"><a class="ref-name" href="#regex-Parsed">regex.Parsed</a></div>

```blood sig
pub struct Parsed
```

A pattern in the compiler's form: the tree `pat_tree` read, and the sets its atoms named.

<div class="ref-item" id="regex-PatternInfo"><a class="ref-name" href="#regex-PatternInfo">regex.PatternInfo</a></div>

```blood sig
pub struct PatternInfo { has_upper_literal: bool, allows_ascii_fast: bool, can_match_newline: bool, lead_literals: std.Vec<str>, required_literals: std.Vec<RequiredLiteral>, anchored_start: bool, literal_newline_at: std.Option<u64>, literal_cr_at: std.Option<u64>, literal_nul_at: std.Option<u64>, literal_alts: std.Vec<str>, required_non_ascii_atom: bool, has_lookaround: bool }
```

AST properties of a parsed pattern, computed once from `Parsed` without re-lexing raw text.
The two `literal_*_at` offsets are the byte where the pattern spells that literal, so a caller
can refuse the same span `Refused` names; `literal_alts` is a choice of plain runs; and
`required_non_ascii_atom` is one mandatory atom holding no ASCII scalar at all. The facts come
from the tree's own flags, so a caller that case-folds the pattern asks `analyze_options`.

<div class="ref-item" id="regex-RequiredLiteral"><a class="ref-name" href="#regex-RequiredLiteral">regex.RequiredLiteral</a></div>

```blood sig
pub struct RequiredLiteral { text: str, fold: bool }
```

One sound required ASCII literal (exact or ASCII-folded) guaranteed to appear inside every
match of a pattern. Extracted strictly from `Parsed` (after escapes and inline `(?i)` flags
have been lowered into scalar sets), so Unicode fold orbits (`s`/`S`/`ſ`, `k`/`K`/`K`) are
never treated as ASCII-folded pairs.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-analyze"><a class="ref-name" href="#regex-analyze">regex.analyze</a></div>

```blood sig
pub fn analyze(pattern: str) -> PatternInfo fails { Refused }
```

Parse `pattern` against builtin UCD 16.0.0 and return its structural `PatternInfo`.

<div class="ref-item" id="regex-analyze_options"><a class="ref-name" href="#regex-analyze_options">regex.analyze_options</a></div>

```blood sig
pub fn analyze_options(pattern: str, fold: bool) -> PatternInfo fails { Refused }
```

Parse `pattern` with runtime budgets and derive `PatternInfo` from the folded tree when
`fold` is on. Folding is a parse-time rewrite (`ſ` closes over `s`/`S`, `K` over
`k`/`K`), so a structural fact read from the unfolded tree would disagree with the matcher.
The fold starts as the parser's own flag rather than a `"(?i)"` prefix, so every reported
offset (`literal_newline_at`, a refusal's `from`/`to`) still indexes `pattern` and the
byte budget counts the caller's own bytes.

<div class="ref-item" id="regex-analyze_runtime"><a class="ref-name" href="#regex-analyze_runtime">regex.analyze_runtime</a></div>

```blood sig
pub fn analyze_runtime(pattern: str) -> PatternInfo fails { Refused }
```

Parse `pattern` with runtime search budgets and return its structural `PatternInfo`.

<div class="ref-item" id="regex-parse"><a class="ref-name" href="#regex-parse">regex.parse</a></div>

```blood sig
pub fn parse(text: str, u: Unicode) -> Parsed fails { Refused }
```

Read `text` against the pinned `u`, or refuse it with the bytes that made it impossible.
**What compiles.** Literals, `.` (any scalar but a line feed unless `(?s)`), `\n \r \t \f \v \0`,
`\x7F`, `\x{10FFFF}`, `\` before any ASCII punctuation, `\p{Lu}` / `\P{...}` / `\p{^...}` general
categories, Unicode scripts and binary properties (the builtin UCD 16.0.0 tables, which also
answer when the caller pinned its own rows: `\p{Greek}` works under `regex.ascii()`),
POSIX bracket classes (`[[:digit:]]`, etc.), `\s` (`White_Space`), `\d` (`Nd`), `\w` (letters,
numbers and `_`), their complements `\S \D \W`, classes `[a-z]` and `[^...]` (a negated class
folds its members and then complements them, so `(?i:[^a])` refuses both `a` and `A`), `^` / `$`
(whole-input anchors, or line anchors under `(?m)`), `\A` / `\z` (whole-input start/end anchors),
mixed-anchor alternatives such as `^a|b` (routed to PikeVM in `Matcher`; refused by `pattern`),
captures `(...)` and named captures `(?P<name>...)` (up to 64 groups), non-capturing `(?:...)`,
inline flags `i`, `m`, `s`, `u`, `x`, `U` (scoped `(?flags:...)` or group-wide `(?flags)` with
`-` negation; simple folding so `s` also matches `ſ`), `|`, `?`, `*`, `+`, `{m}`, `{m,}`, `{m,n}`,
lazy quantifiers (`*?`, `+?`, `??`, `{m,n}?`, or via `(?U)`; routed to PikeVM in `Matcher`),
possessive single-symbol quantifiers (`\p{N}{1,3}+`), `\b`/`\B` word boundaries (in `Matcher` /
`Pike`, respecting `(?u)`/`(?-u)`), and `(?!X)` where `X` is one class or scalar.

**What is refused,** naming the bytes that spelled it: lookbehind, backreferences, `(?=...)`,
`(?!...)` longer than one symbol, possessive groups, `\Z \y \Y`, unknown flags/properties/escapes,
patterns over 4096 bytes, over 64 captures, over 512 distinct atoms, or over 16384 nodes.

<div class="ref-item" id="regex-parse_runtime"><a class="ref-name" href="#regex-parse_runtime">regex.parse_runtime</a></div>

```blood sig
pub fn parse_runtime(text: str) -> Parsed fails { Refused }
```

Parse `text` with runtime search budgets (no 4096-byte / 512-atom / 64-capture ceiling),
enforcing the exact default-dialect syntax (rejecting backreferences and multi-char lookarounds).

<div class="ref-item" id="regex-parse_runtime_bytes"><a class="ref-name" href="#regex-parse_runtime_bytes">regex.parse_runtime_bytes</a></div>

```blood sig
pub fn parse_runtime_bytes(text: str) -> Parsed fails { Refused }
```

Parse with runtime search budgets in byte mode: every atom starts outside Unicode, so dot and
negated classes step single bytes and a non-ASCII escape names a raw byte, until an inline
(?u) re-enables Unicode. This is the default engine's rg --no-unicode dialect.

<div class="ref-item" id="regex-parse_runtime_lossy"><a class="ref-name" href="#regex-parse_runtime_lossy">regex.parse_runtime_lossy</a></div>

```blood sig
pub fn parse_runtime_lossy(text: str) -> Parsed fails { Refused }
```

Parse with runtime search budgets in Unicode mode while mapping ill-formed UTF-8 bytes
`0x80..=0xFF` onto width-1 surrogate-escaped codes `0xDC80..=0xDCFF` (and admitting those
escapes in the pattern), as POSIX/One True AWK UTF-8 regex matching requires.

<div class="ref-item" id="regex-parse_runtime_with_unicode"><a class="ref-name" href="#regex-parse_runtime_with_unicode">regex.parse_runtime_with_unicode</a></div>

```blood sig
pub fn parse_runtime_with_unicode(text: str, u: Unicode) -> Parsed fails { Refused }
```

Parse `text` against caller-pinned `u` tables (such as `regex.ascii()`) with runtime search
budgets and default-dialect semantics (matching `Matcher.compile_with_unicode(..., budget: .Runtime)`).

<div class="ref-item" id="regex-parse_unicode"><a class="ref-name" href="#regex-parse_unicode">regex.parse_unicode</a></div>

```blood sig
pub fn parse_unicode(text: str) -> Parsed fails { Refused }
```

Read `text` against the builtin pinned UCD 16.0.0 tables (`\w` Perl word, `\d` `Nd`,
`\s` `White_Space`, all general categories `\p{...}`, and simple `C`/`S` case folding).
`(?-u)` / `(?-u:...)` switches any region to ASCII semantics; `(?u)` restores Unicode.

<div class="ref-item" id="regex-parse_unicode_ucp"><a class="ref-name" href="#regex-parse_unicode_ucp">regex.parse_unicode_ucp</a></div>

```blood sig
pub fn parse_unicode_ucp(text: str) -> Parsed fails { Refused }
```

Parse `text` as Unicode with POSIX bracket classes read as Unicode properties too: the
Oniguruma dialect jq's `test`/`match`/`gsub` use, where `[[:alpha:]]` matches `é` and
`[[:^alpha:]]` is its complement.

<div class="ref-item" id="regex-Parsed-clear_lazy"><a class="ref-name" href="#regex-Parsed-clear_lazy">regex.Parsed.clear_lazy</a></div>

```blood sig
pub fn Parsed.clear_lazy(mut parsed: Parsed)
```

Clear `has_lazy` so `Matcher.from_parsed` may build a flat DFA for presence checks
(`is_match` / `matches`) instead of forcing PikeVM routing. The underlying `Part.Repeat` nodes
keep their `lazy` flag so `prog` preserves lazy spans in `pike_find_all_bytes_raw` and
`captures`; callers that rely on lazy `find` spans should leave `has_lazy` set.

<div class="ref-item" id="regex-Parsed-info"><a class="ref-name" href="#regex-Parsed-info">regex.Parsed.info</a></div>

```blood sig
pub fn Parsed.info(parsed: Parsed) -> PatternInfo
```

Structural properties derived directly from an already-parsed `Parsed` tree.

<div class="ref-item" id="regex-Parsed-required_literal_sets"><a class="ref-name" href="#regex-Parsed-required_literal_sets">regex.Parsed.required_literal_sets</a></div>

```blood sig
pub fn Parsed.required_literal_sets(parsed: Parsed) -> Vec<Vec<str>>
```

Maximal mandatory contiguous exact-ASCII literal disjunctions (2..=8 unique non-empty arms,
each at least 3 bytes and up to `LITERAL_LIMIT` bytes, containing no newline, capped at 64 sets)
extracted directly from the parsed AST. Every match contains at least one arm from each
returned set; inline `(?i)` and character classes come from resolved scalar sets, so Unicode
fold orbits (`s`/`S`/`ſ`, `k`/`K`/`K`) and non-ASCII/raw-high-byte classes are excluded.


## pkg/regex/parse/sets.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-Chars"><a class="ref-name" href="#regex-Chars">regex.Chars</a></div>

```blood sig
pub struct Chars { lo: u64, hi: u64 }
```

A scalar range, `lo` up to but not including `hi`.

<div class="ref-item" id="regex-Refused"><a class="ref-name" href="#regex-Refused">regex.Refused</a></div>

```blood sig
pub struct Refused { from: u64, to: u64, why: str }
```

A pattern the subset cannot compile: the bytes of its text, and why. `pattern` fails with
this, so the `const` that reads it with `?` reports it under the text those bytes spell.

<div class="ref-item" id="regex-Unicode"><a class="ref-name" href="#regex-Unicode">regex.Unicode</a></div>

```blood sig
pub struct Unicode { general: buf<u8>, properties: buf<u8>, folding: buf<u8> }
```

The pinned Unicode files a pattern's atoms resolve against: `DerivedGeneralCategory.txt` for
`\p{..}`, `PropList.txt` for `\s`, and `CaseFolding.txt` for `(?i:)`. The caller pins the
version, so the same text against the same files is the same scanner everywhere.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="regex-BudgetMode"><a class="ref-name" href="#regex-BudgetMode">regex.BudgetMode</a></div>

```blood sig
pub enum BudgetMode { ConstBounded, Runtime }
```

Whether parsing and DFA compilation enforce `const`-refinement ceilings or runtime search caps.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="regex-Eq_for_Refused">std.Eq for regex.Refused</code> <code id="regex-Show_for_Refused">std.Show for regex.Refused</code></p>


## pkg/regex/pattern.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-Compiled"><a class="ref-name" href="#regex-Compiled">regex.Compiled</a></div>

```blood sig
pub struct Compiled
```

A compiled pattern: the minimized table, and the class map its atoms named for `reader`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-pattern"><a class="ref-name" href="#regex-pattern">regex.pattern</a></div>

```blood sig
pub fn pattern(text: str, u: Unicode) -> Compiled fails { Refused }
```

Parse `text` against the pinned `u` and compile it, or refuse it with the bytes that made it
impossible. Most of the work is reading the pinned UCD files.

The classes are the coarsest alphabet the pattern's own atoms name, so nobody numbers a class
by hand: `[^\s\p{L}\p{N}]`, `'`, `/` and `\p{N}` each become one mask. A `^` is
refused by name: a splitter reads pieces, so it has no line for one to anchor to.

<div class="ref-item" id="regex-pattern_unicode"><a class="ref-name" href="#regex-pattern_unicode">regex.pattern_unicode</a></div>

```blood sig
pub fn pattern_unicode(text: str) -> Compiled fails { Refused }
```

Parse `text` against the builtin pinned UCD 16.0.0 tables and compile it into a Mealy scanner,
or refuse it with the bytes that made it impossible.

Supports inline `(?-u)` / `(?u)` flags; refuses `^`, empty-matching patterns, unsupported
syntax, or unknown properties.

<div class="ref-item" id="regex-scanner"><a class="ref-name" href="#regex-scanner">regex.scanner</a></div>

```blood sig
pub fn scanner(c: Compiled) -> Scanner
```

The scanner for a compiled pattern, ready for `end` and `end_open`: the table plus the class
map its atoms named. Bind it once outside the piece loop.


## pkg/regex/pcre.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-MatchLimitExceeded"><a class="ref-name" href="#regex-MatchLimitExceeded">regex.MatchLimitExceeded</a></div>

```blood sig
pub struct MatchLimitExceeded
```

Raised when one start offset of a backtracking `-P` match exceeds its step, instruction or
trail budget (`PCRE_STEP_BUDGET`, `PCRE_INSN_BUDGET`, `PCRE_MAX_TRAIL`).

<div class="ref-item" id="regex-PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher">regex.PcreMatcher</a></div>

```blood sig
pub struct PcreMatcher
```

Compiled bounded-backtracking PCRE matcher supporting lookarounds and backreferences.

<div class="ref-item" id="regex-PcreOptions"><a class="ref-name" href="#regex-PcreOptions">regex.PcreOptions</a></div>

```blood sig
pub struct PcreOptions { case_insensitive: bool, multi_line: bool, dot_all: bool, crlf: bool, need_captures: bool }
```

Compile-time flags for `compile_pcre_with`.

<div class="ref-item" id="regex-PcreScratch"><a class="ref-name" href="#regex-PcreScratch">regex.PcreScratch</a></div>

```blood sig
pub struct PcreScratch
```

Reusable VM scratch buffers for zero-allocation repeated `PcreMatcher` searches.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-compile_pcre"><a class="ref-name" href="#regex-compile_pcre">regex.compile_pcre</a></div>

```blood sig
pub fn compile_pcre(pattern: str) -> PcreMatcher fails { Refused }
```

Compile `pattern` with default flags (`case_insensitive = false`, `multi_line = false`, `dot_all = false`).
Runs the separate byte-oriented PCRE engine (e.g. `a(?!b)` accepts an ill-formed byte like
`b"a\xff"`, intentionally differing from strict Unicode-mode `Matcher` and `Pike`).

<div class="ref-item" id="regex-compile_pcre_with"><a class="ref-name" href="#regex-compile_pcre_with">regex.compile_pcre_with</a></div>

```blood sig
pub fn compile_pcre_with(pattern: str, opts: PcreOptions) -> PcreMatcher fails { Refused }
```

Compile `pattern` with explicit case-insensitivity, multiline `^`/`$`, dot-matches-newline, and CRLF flags.

<div class="ref-item" id="regex-Parsed-allows_line_mode"><a class="ref-name" href="#regex-Parsed-allows_line_mode">regex.Parsed.allows_line_mode</a></div>

```blood sig
pub fn Parsed.allows_line_mode(parsed: Parsed, crlf: bool) -> bool
```

Whether `parsed` contains no line/text anchors (`^`/`$`/`\A`/`\z`), negative lookahead
(`Part.Not`), or `\n` (and `\r` when `crlf` is set), so `-U` matches line-by-line search.

<div class="ref-item" id="regex-Parsed-allows_whole_buf"><a class="ref-name" href="#regex-Parsed-allows_whole_buf">regex.Parsed.allows_whole_buf</a></div>

```blood sig
pub fn Parsed.allows_whole_buf(parsed: Parsed) -> bool
```

Whether `parsed` contains no anchors (`^`/`$`/`\A`/`\z`), word boundaries (`\b`/`\B`),
or single-symbol negative lookahead (`Part.Not`, `(?!X)`), so scanning across raw newlines
in a whole buffer yields the exact same matching lines as line-by-line matching.

<div class="ref-item" id="regex-PcreMatcher-allows_line_mode"><a class="ref-name" href="#regex-PcreMatcher-allows_line_mode">regex.PcreMatcher.allows_line_mode</a></div>

```blood sig
pub fn PcreMatcher.allows_line_mode(m: PcreMatcher, crlf: bool) -> bool
```

Whether `m` uses no line/text anchors, lookarounds, or backreferences and cannot match `\n`
(nor `\r` when `crlf` is set), so `-U` matches standard line-by-line search.

<div class="ref-item" id="regex-PcreMatcher-capture_index"><a class="ref-name" href="#regex-PcreMatcher-capture_index">regex.PcreMatcher.capture_index</a></div>

```blood sig
pub fn PcreMatcher.capture_index(m: PcreMatcher, name: str) -> Option<u32>
```

1-based capture group index for `name`, or `None` if no capture group has that name.

<div class="ref-item" id="regex-PcreMatcher-capture_names"><a class="ref-name" href="#regex-PcreMatcher-capture_names">regex.PcreMatcher.capture_names</a></div>

```blood sig
pub fn PcreMatcher.capture_names(m: PcreMatcher) -> [str]
```

Capture group names in 1-based open-paren order (`""` if unnamed; index `i` is group `i + 1`).

<div class="ref-item" id="regex-PcreMatcher-captures_at"><a class="ref-name" href="#regex-PcreMatcher-captures_at">regex.PcreMatcher.captures_at</a></div>

```blood sig
pub fn PcreMatcher.captures_at(m: PcreMatcher, hay: [u8], at: u64) -> Option<Vec<Option<Span>>>
```

Leftmost-first match of `m` in `hay` at or after byte `at`, returning capture group spans
(`0` = full match, `1..=captures` = explicit groups).

<div class="ref-item" id="regex-PcreMatcher-captures_at_scratch"><a class="ref-name" href="#regex-PcreMatcher-captures_at_scratch">regex.PcreMatcher.captures_at_scratch</a></div>

```blood sig
pub fn PcreMatcher.captures_at_scratch(m: PcreMatcher, hay: [u8], at: u64, mut sc: PcreScratch) -> Option<Vec<Option<Span>>>
```

Leftmost-first match of `m` in `hay` at or after byte `at`, reusing `sc` and returning
capture group spans (`0` = full match, `1..=captures` = explicit groups).

<div class="ref-item" id="regex-PcreMatcher-count_all"><a class="ref-name" href="#regex-PcreMatcher-count_all">regex.PcreMatcher.count_all</a></div>

```blood sig
pub fn PcreMatcher.count_all(m: PcreMatcher, hay: [u8], drop_eof_after_nl: bool) -> u64
```

Count non-overlapping matches. An empty match touching the last nonempty match
is suppressed; empty matches step by one byte to match `rg -P --count-matches`.

<div class="ref-item" id="regex-PcreMatcher-find"><a class="ref-name" href="#regex-PcreMatcher-find">regex.PcreMatcher.find</a></div>

```blood sig
pub fn PcreMatcher.find(m: PcreMatcher, hay: [u8]) -> Option<Span>
```

Leftmost-first match of `m` in `hay`.

<div class="ref-item" id="regex-PcreMatcher-find_at"><a class="ref-name" href="#regex-PcreMatcher-find_at">regex.PcreMatcher.find_at</a></div>

```blood sig
pub fn PcreMatcher.find_at(m: PcreMatcher, hay: [u8], at: u64) -> Option<Span>
```

Leftmost-first match at or after byte `at`. An empty match can land at the
requested byte even inside a scalar. \G always tests the original `at`.

<div class="ref-item" id="regex-PcreMatcher-find_at_scratch"><a class="ref-name" href="#regex-PcreMatcher-find_at_scratch">regex.PcreMatcher.find_at_scratch</a></div>

```blood sig
pub fn PcreMatcher.find_at_scratch(m: PcreMatcher, hay: [u8], at: u64, mut sc: PcreScratch) -> Option<Span>
```

Leftmost-first match of `m` in `hay` starting at or after byte `at`, reusing `sc`.

<div class="ref-item" id="regex-PcreMatcher-has_multiline_match"><a class="ref-name" href="#regex-PcreMatcher-has_multiline_match">regex.PcreMatcher.has_multiline_match</a></div>

```blood sig
pub fn PcreMatcher.has_multiline_match(m: PcreMatcher, hay: [u8], drop_eof_after_nl: bool) -> bool
```

Whether `hay` contains at least one valid multiline match of `m` (ignoring a zero-width match
at `hay.len` when `drop_eof_after_nl` is set).

<div class="ref-item" id="regex-PcreMatcher-has_reset_start"><a class="ref-name" href="#regex-PcreMatcher-has_reset_start">regex.PcreMatcher.has_reset_start</a></div>

```blood sig
pub fn PcreMatcher.has_reset_start(m: PcreMatcher) -> bool
```

Whether `m` contains a `\K` (`ResetStart`) match-start reset operator.

<div class="ref-item" id="regex-PcreMatcher-is_match"><a class="ref-name" href="#regex-PcreMatcher-is_match">regex.PcreMatcher.is_match</a></div>

```blood sig
pub fn PcreMatcher.is_match(m: PcreMatcher, hay: [u8]) -> bool
```

Whether `hay` contains a match of `m`.

<div class="ref-item" id="regex-PcreMatcher-scratch"><a class="ref-name" href="#regex-PcreMatcher-scratch">regex.PcreMatcher.scratch</a></div>

```blood sig
pub fn PcreMatcher.scratch(m: PcreMatcher) -> PcreScratch
```

Allocate reusable VM scratch buffers sized for `m`. A later matcher can grow them.

<div class="ref-item" id="regex-PcreMatcher-try_captures_at"><a class="ref-name" href="#regex-PcreMatcher-try_captures_at">regex.PcreMatcher.try_captures_at</a></div>

```blood sig
pub fn PcreMatcher.try_captures_at(m: PcreMatcher, hay: [u8], at: u64) -> Option<Vec<Option<Span>>> fails { MatchLimitExceeded }
```

Leftmost-first match of `m` in `hay` at or after byte `at`, failing on `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_captures_at_scratch"><a class="ref-name" href="#regex-PcreMatcher-try_captures_at_scratch">regex.PcreMatcher.try_captures_at_scratch</a></div>

```blood sig
pub fn PcreMatcher.try_captures_at_scratch(m: PcreMatcher, hay: [u8], at: u64, mut sc: PcreScratch) -> Option<Vec<Option<Span>>> fails { MatchLimitExceeded }
```

Leftmost-first match of `m` in `hay` at or after byte `at`, reusing `sc` and failing on
`MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_count_all"><a class="ref-name" href="#regex-PcreMatcher-try_count_all">regex.PcreMatcher.try_count_all</a></div>

```blood sig
pub fn PcreMatcher.try_count_all(m: PcreMatcher, hay: [u8], drop_eof_after_nl: bool) -> u64 fails { MatchLimitExceeded }
```

Fallible `count_all` propagating `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_find"><a class="ref-name" href="#regex-PcreMatcher-try_find">regex.PcreMatcher.try_find</a></div>

```blood sig
pub fn PcreMatcher.try_find(m: PcreMatcher, hay: [u8]) -> Option<Span> fails { MatchLimitExceeded }
```

Leftmost-first match of `m` in `hay`, failing explicitly on `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_find_at"><a class="ref-name" href="#regex-PcreMatcher-try_find_at">regex.PcreMatcher.try_find_at</a></div>

```blood sig
pub fn PcreMatcher.try_find_at(m: PcreMatcher, hay: [u8], at: u64) -> Option<Span> fails { MatchLimitExceeded }
```

Leftmost-first match of `m` in `hay` starting at or after byte `at`, failing on `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_find_at_scratch"><a class="ref-name" href="#regex-PcreMatcher-try_find_at_scratch">regex.PcreMatcher.try_find_at_scratch</a></div>

```blood sig
pub fn PcreMatcher.try_find_at_scratch(m: PcreMatcher, hay: [u8], at: u64, mut sc: PcreScratch) -> Option<Span> fails { MatchLimitExceeded }
```

Leftmost-first match of `m` in `hay` starting at or after byte `at`, reusing `sc` and failing on `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_has_multiline_match"><a class="ref-name" href="#regex-PcreMatcher-try_has_multiline_match">regex.PcreMatcher.try_has_multiline_match</a></div>

```blood sig
pub fn PcreMatcher.try_has_multiline_match(m: PcreMatcher, hay: [u8], drop_eof_after_nl: bool) -> bool fails { MatchLimitExceeded }
```

Fallible `has_multiline_match` propagating `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_is_match"><a class="ref-name" href="#regex-PcreMatcher-try_is_match">regex.PcreMatcher.try_is_match</a></div>

```blood sig
pub fn PcreMatcher.try_is_match(m: PcreMatcher, hay: [u8]) -> bool fails { MatchLimitExceeded }
```

Whether `hay` contains a match of `m`, failing explicitly on `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreScratch-budget_exceeded"><a class="ref-name" href="#regex-PcreScratch-budget_exceeded">regex.PcreScratch.budget_exceeded</a></div>

```blood sig
pub fn PcreScratch.budget_exceeded(sc: PcreScratch) -> bool
```

Whether the most recent search using `sc` hit a work budget (`MatchLimitExceeded`): one start
offset's step, instruction or trail budget, or the search-wide ceiling across all of them.


## pkg/regex/pcre/prefilter.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-PcreMatcher-buf_candidate_is_start"><a class="ref-name" href="#regex-PcreMatcher-buf_candidate_is_start">regex.PcreMatcher.buf_candidate_is_start</a></div>

```blood sig
pub fn PcreMatcher.buf_candidate_is_start(m: PcreMatcher) -> bool
```

Whether offsets returned by `find_buf_candidate` are exact sound match-start floors on their line.

<div class="ref-item" id="regex-PcreMatcher-buf_prefilter_needs_scratch"><a class="ref-name" href="#regex-PcreMatcher-buf_prefilter_needs_scratch">regex.PcreMatcher.buf_prefilter_needs_scratch</a></div>

```blood sig
pub fn PcreMatcher.buf_prefilter_needs_scratch(m: PcreMatcher) -> bool
```

Whether the scanner uses scratch to try the last winning alternative first.

<div class="ref-item" id="regex-PcreMatcher-find_buf_candidate"><a class="ref-name" href="#regex-PcreMatcher-find_buf_candidate">regex.PcreMatcher.find_buf_candidate</a></div>

```blood sig
pub fn PcreMatcher.find_buf_candidate(m: PcreMatcher, data: [u8], from: u64, crlf: bool, mut sc: PcreScratch) -> u64
```

Earliest candidate byte offset `>= from` in `data` under `m`'s whole-buffer SIMD prefilter,
or `data.len` if no candidate exists.

<div class="ref-item" id="regex-PcreMatcher-find_buf_candidate_fast"><a class="ref-name" href="#regex-PcreMatcher-find_buf_candidate_fast">regex.PcreMatcher.find_buf_candidate_fast</a></div>

```blood sig
pub fn PcreMatcher.find_buf_candidate_fast(m: PcreMatcher, data: [u8], from: u64, crlf: bool) -> u64
```

Scratch-free whole-buffer candidate scanner for `Lit1`, `Lit2`, and `StartSkip` prefilters
(avoids allocating `PcreScratch` on chunks containing zero prefilter hits).

<div class="ref-item" id="regex-PcreMatcher-has_buf_prefilter"><a class="ref-name" href="#regex-PcreMatcher-has_buf_prefilter">regex.PcreMatcher.has_buf_prefilter</a></div>

```blood sig
pub fn PcreMatcher.has_buf_prefilter(m: PcreMatcher, crlf: bool) -> bool
```

Whether `m` has a sound whole-buffer SIMD prefilter valid under `crlf` mode.

<div class="ref-item" id="regex-PcreMatcher-line_passes_prefilter"><a class="ref-name" href="#regex-PcreMatcher-line_passes_prefilter">regex.PcreMatcher.line_passes_prefilter</a></div>

```blood sig
pub fn PcreMatcher.line_passes_prefilter(m: PcreMatcher, line: [u8]) -> bool
```

Fast candidate-line check (minimum byte length + secondary required literal) before invoking VM.

<div class="ref-item" id="regex-PcreMatcher-min_line_bytes"><a class="ref-name" href="#regex-PcreMatcher-min_line_bytes">regex.PcreMatcher.min_line_bytes</a></div>

```blood sig
pub fn PcreMatcher.min_line_bytes(m: PcreMatcher) -> u64
```

Minimum line byte length required for `m` to match any single line.


## pkg/regex/pcre/scan.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-PcreBreaks"><a class="ref-name" href="#regex-PcreBreaks">regex.PcreBreaks</a></div>

```blood sig
pub struct PcreBreaks { nl: std.Option<u64>, cr: std.Option<u64> }
```

The first literal `\n` (10) and `\r` (13) a PCRE pattern spells outside negated classes and
`(?x)` whitespace/comments. `\Q...\E` is quoted text, `[...]` nests with set operators, and a
class range (`[\x0b-\x0f]`) names every scalar between its ends. `apps/bgrep` asks this for the
PCRE-only syntax `pkg/regex` refuses to parse, instead of re-reading pattern text itself.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-needs_pcre"><a class="ref-name" href="#regex-needs_pcre">regex.needs_pcre</a></div>

```blood sig
pub fn needs_pcre(pattern: str) -> bool
```

Whether `pattern` uses PCRE-only syntax: lookahead (`(?=...)`, `(?!...)`), lookbehind
(`(?<=...)`, `(?<!...)`), atomic groups (`(?>...)`), backreferences (`\1`..`\99`, `\g<10>`,
`\g{-1}`, `\g{name}`, `\k<name>`, `\k'name'`, `\k{name}`, `(?P=name)`), `\K`, `\Z`, or group possessive
quantifiers (`(?:ab)++`), ignoring escapes, nested `[...]` character classes, `(?#...)`
comments, and `(?x)` `#` comments.

<div class="ref-item" id="regex-pcre_literal_cr_at"><a class="ref-name" href="#regex-pcre_literal_cr_at">regex.pcre_literal_cr_at</a></div>

```blood sig
pub fn pcre_literal_cr_at(pattern: str) -> Option<u64>
```

The first literal `\r` in a PCRE-only `pattern`: `--crlf` refuses one.

<div class="ref-item" id="regex-pcre_literal_nl_at"><a class="ref-name" href="#regex-pcre_literal_nl_at">regex.pcre_literal_nl_at</a></div>

```blood sig
pub fn pcre_literal_nl_at(pattern: str) -> Option<u64>
```

The first literal `\n` in a PCRE-only `pattern`: the line searcher refuses one.

<div class="ref-item" id="regex-pcre_only_semantics"><a class="ref-name" href="#regex-pcre_only_semantics">regex.pcre_only_semantics</a></div>

```blood sig
pub fn pcre_only_semantics(pattern: str) -> bool
```

Whether `pattern` requires `PcreMatcher` when `-P` is explicitly active (either because Rust
`regex-syntax` refuses it or because PCRE2 assigns different semantics, e.g. UCP `[[:...:]]`,
`\v`/`\V`, `\<`/`\>`, `\p{...}`, or `[...]` set operators).


## pkg/regex/pike.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-Captures"><a class="ref-name" href="#regex-Captures">regex.Captures</a></div>

```blood sig
pub struct Captures
```

Captured byte spans of one match (`0` = full match, `1..=captures` = explicit groups).
Patterns with up to 7 explicit groups store slots inline with zero heap allocation per match.

<div class="ref-item" id="regex-Pike"><a class="ref-name" href="#regex-Pike">regex.Pike</a></div>

```blood sig
pub struct Pike
```

Standalone linear-time `O(m * n)` PikeVM engine bundled with its scalar `Alphabet`.

<div class="ref-item" id="regex-PikeWork"><a class="ref-name" href="#regex-PikeWork">regex.PikeWork</a></div>

```blood sig
pub struct PikeWork
```

Reusable scratch buffers for zero-allocation warm PikeVM execution.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-captures"><a class="ref-name" href="#regex-captures">regex.captures</a></div>

```blood sig
pub fn captures(p: Pike, mut w: PikeWork, s: str) -> Option<Captures>
```

First leftmost-first match of `p` in `s`, returning all capture group spans.

<div class="ref-item" id="regex-captures_all_bytes"><a class="ref-name" href="#regex-captures_all_bytes">regex.captures_all_bytes</a></div>

```blood sig
pub fn captures_all_bytes(p: Pike, mut w: PikeWork, d: [u8]) -> buf<Captures>
```

Every non-overlapping leftmost-first match of `p` in raw bytes `d`, returning captures.

<div class="ref-item" id="regex-captures_bytes"><a class="ref-name" href="#regex-captures_bytes">regex.captures_bytes</a></div>

```blood sig
pub fn captures_bytes(p: Pike, mut w: PikeWork, d: [u8], from: u64) -> Option<Captures>
```

First leftmost-first match of `p` in raw bytes `d` at or after `from`, returning captures.

<div class="ref-item" id="regex-Captures-get"><a class="ref-name" href="#regex-Captures-get">regex.Captures.get</a></div>

```blood sig
pub fn Captures.get(c: Captures, idx: u64) -> Option<Span>
```

Half-open byte `Span` of capture group `idx` (`0` = full match), or `None` if unmatched.

<div class="ref-item" id="regex-Captures-group"><a class="ref-name" href="#regex-Captures-group">regex.Captures.group</a></div>

```blood sig
pub fn Captures.group(c: Captures, idx: u64) -> Option<(u64, u64)>
```

Half-open `(lo, hi)` byte bounds of capture group `idx`, or `None` if unmatched.

<div class="ref-item" id="regex-Captures-len"><a class="ref-name" href="#regex-Captures-len">regex.Captures.len</a></div>

```blood sig
pub fn Captures.len(c: Captures) -> u64
```

Number of capture slots including group 0 (the entire match): `1 + explicit_captures`.

<div class="ref-item" id="regex-Captures-name"><a class="ref-name" href="#regex-Captures-name">regex.Captures.name</a></div>

```blood sig
pub fn Captures.name(c: Captures, name: str) -> Option<Span>
```

Half-open byte `Span` of named capture group `name`, or `None` if unknown or unmatched.

<div class="ref-item" id="regex-Captures-named"><a class="ref-name" href="#regex-Captures-named">regex.Captures.named</a></div>

```blood sig
pub fn Captures.named(c: Captures, name: str) -> Option<(u64, u64)>
```

Half-open `(lo, hi)` byte bounds of named capture group `name`, or `None` if unknown or unmatched.

<div class="ref-item" id="regex-Captures-span"><a class="ref-name" href="#regex-Captures-span">regex.Captures.span</a></div>

```blood sig
pub fn Captures.span(lo: u64, hi: u64) -> Captures
```

Single-span `Captures` binding group `0` (`$0`, `${0}`, `$00`, `${00}`) to `lo..hi` without heap allocation.

<div class="ref-item" id="regex-Captures-text"><a class="ref-name" href="#regex-Captures-text">regex.Captures.text</a></div>

```blood sig
pub fn Captures.text(c: Captures, hay: str, idx: u64) -> Option<str>
```

Substring of `hay` matched by capture group `idx`, or `None` if unmatched or out of bounds.

<div class="ref-item" id="regex-find_all_first_bytes"><a class="ref-name" href="#regex-find_all_first_bytes">regex.find_all_first_bytes</a></div>

```blood sig
pub fn find_all_first_bytes(p: Pike, mut w: PikeWork, d: [u8]) -> buf<Span>
```

Every non-overlapping leftmost-first match `Span` of `p` in raw bytes `d`.

<div class="ref-item" id="regex-find_first_bytes"><a class="ref-name" href="#regex-find_first_bytes">regex.find_first_bytes</a></div>

```blood sig
pub fn find_first_bytes(p: Pike, mut w: PikeWork, d: [u8], from: u64) -> Option<Span>
```

First leftmost-first match `Span` of `p` in raw bytes `d` at or after `from`.

<div class="ref-item" id="regex-pike"><a class="ref-name" href="#regex-pike">regex.pike</a></div>

```blood sig
pub fn pike(text: str, u: Unicode) -> Pike fails { Refused }
```

Parse `text` against pinned `u` and compile a standalone linear-time `Pike` engine.

<div class="ref-item" id="regex-pike_captures_all_bytes"><a class="ref-name" href="#regex-pike_captures_all_bytes">regex.pike_captures_all_bytes</a></div>

```blood sig
pub fn pike_captures_all_bytes(m: Matcher, d: [u8]) -> buf<Captures>
```

Every non-overlapping leftmost-first `Captures` of `m` in raw bytes `d`, suppressing empty
matches adjacent to the end of the previous non-empty match and stepping past UTF-8 scalars.

<div class="ref-item" id="regex-pike_captures_all_bytes_raw"><a class="ref-name" href="#regex-pike_captures_all_bytes_raw">regex.pike_captures_all_bytes_raw</a></div>

```blood sig
pub fn pike_captures_all_bytes_raw(m: Matcher, d: [u8]) -> buf<Captures>
```

Raw-byte twin of `pike_captures_all_bytes` for `rg`-compatible searchers: empty matches step
one byte and never snap to a scalar boundary.

<div class="ref-item" id="regex-pike_find_all_bytes"><a class="ref-name" href="#regex-pike_find_all_bytes">regex.pike_find_all_bytes</a></div>

```blood sig
pub fn pike_find_all_bytes(m: Matcher, d: [u8]) -> buf<Span>
```

Every non-overlapping leftmost-first match `Span` of `m` in raw bytes `d`, suppressing empty
matches adjacent to the end of the previous non-empty match and stepping past UTF-8 scalars.

<div class="ref-item" id="regex-pike_find_all_bytes_raw"><a class="ref-name" href="#regex-pike_find_all_bytes_raw">regex.pike_find_all_bytes_raw</a></div>

```blood sig
pub fn pike_find_all_bytes_raw(m: Matcher, d: [u8]) -> buf<Span>
```

Raw-byte twin of `pike_find_all_bytes` for `rg`-compatible searchers: empty matches step one
byte and never snap to a scalar boundary.

<div class="ref-item" id="regex-pike_from_parsed"><a class="ref-name" href="#regex-pike_from_parsed">regex.pike_from_parsed</a></div>

```blood sig
pub fn pike_from_parsed(parsed: Parsed) -> Pike fails { Refused }
```

Compile an already-parsed `Parsed` tree into a standalone linear-time `Pike` engine.

<div class="ref-item" id="regex-pike_unicode"><a class="ref-name" href="#regex-pike_unicode">regex.pike_unicode</a></div>

```blood sig
pub fn pike_unicode(text: str) -> Pike fails { Refused }
```

Parse `text` against builtin UCD 16.0.0 tables and compile a standalone linear-time `Pike` engine.

<div class="ref-item" id="regex-Pike-work"><a class="ref-name" href="#regex-Pike-work">regex.Pike.work</a></div>

```blood sig
pub fn Pike.work(p: Pike) -> PikeWork
```

Allocate reusable `PikeWork` scratch space for `p` (zero allocations on warm reuse).


## pkg/regex/pike/template.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-expand_template"><a class="ref-name" href="#regex-expand_template">regex.expand_template</a></div>

```blood sig
pub fn expand_template(tpl: str, hay: [u8], caps: Captures) -> std.bytes.Bytes
```

Expand replacement template `tpl` into a fresh `Bytes` (`$$`, `$0`, `$1`, `$name`, `${...}`).
Leaves unclosed `${` literal and expands unmatched or unknown groups to empty string.

<div class="ref-item" id="regex-expand_template_into"><a class="ref-name" href="#regex-expand_template_into">regex.expand_template_into</a></div>

```blood sig
pub fn expand_template_into(tpl: str, hay: [u8], caps: Captures, mut out: std.bytes.Bytes)
```

Append expanded replacement template `tpl` to `out` (`$$`, `$0`, `$1`, `$name`, `${...}`).

<div class="ref-item" id="regex-template_needs_captures"><a class="ref-name" href="#regex-template_needs_captures">regex.template_needs_captures</a></div>

```blood sig
pub fn template_needs_captures(tpl: str) -> bool
```

Whether `tpl` references any numbered or named capture group beyond group `0` (`$0`, `$00`, `${0}`, `${00}`).

<div class="ref-item" id="regex-validate_template"><a class="ref-name" href="#regex-validate_template">regex.validate_template</a></div>

```blood sig
pub fn validate_template(tpl: str, names: [str], captures: u64) fails { Refused }
```

Validate replacement template `tpl` against `names` (1-based slice) and explicit `captures`
count, refusing unclosed `${`, empty `${}`, out-of-range group indices, and unknown names.


## pkg/regex/prefilter.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-ByteMask"><a class="ref-name" href="#regex-ByteMask">regex.ByteMask</a></div>

```blood sig
pub struct ByteMask
```

An ASCII byte-membership mask: bits `0..63` in `lo`, `64..127` in `hi`, and `wide` when any
UTF-8 byte `>= 128` is permitted.

<div class="ref-item" id="regex-ReqByte"><a class="ref-name" href="#regex-ReqByte">regex.ReqByte</a></div>

```blood sig
pub struct ReqByte { b: u8, fold: bool, min_before: u64, min_after: u64, prev: ByteMask, next: ByteMask }
```

One ASCII byte required inside every match. When `fold` is true, `b` is lowercase `'a'..'z'`
and `(x | 32u8) == b` matches exactly `{b, b - 32u8}` across all 256 byte values. `prev` and
`next` over-approximate the adjacent bytes when `min_before > 0` and `min_after > 0`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="regex-Prefilter"><a class="ref-name" href="#regex-Prefilter">regex.Prefilter</a></div>

```blood sig
pub enum Prefilter { None, Byte { anchor: ReqByte, has_after: bool, after_b: u8, after_fold: bool, after_gap: u64 }, Pair { first: ReqByte, b2: u8, fold2: bool, gap: u64, min_after2: u64, prev2: ByteMask, next2: ByteMask } }
```

A sound required-byte prefilter for an unanchored or anchored line search.

- `Byte { anchor: ReqByte, has_after: bool, after_b: u8, after_fold: bool, after_gap: u64 }`: One required byte, plus an optional second required byte guaranteed to sit at least `after_gap` bytes later in the same match.
- `Pair { first: ReqByte, b2: u8, fold2: bool, gap: u64, min_after2: u64, prev2: ByteMask, next2: ByteMask }`: Two required bytes separated by an exact fixed distance `gap` (`1..=64`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="regex-BYTE_FREQ"><a class="ref-name" href="#regex-BYTE_FREQ">regex.BYTE_FREQ</a></div>

```blood sig
pub const BYTE_FREQ: [u16; 256]
```

How common each byte is in ordinary text, in one part in 10,000: measured over English prose,
source code, and JSON logs, clamped so rare bytes stay distinguishable. Shared with callers
such as `bgrep` so byte frequency lives in one place.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-ByteMask-allows"><a class="ref-name" href="#regex-ByteMask-allows">regex.ByteMask.allows</a></div>

```blood sig
pub fn ByteMask.allows(m: ByteMask, b: u8) -> bool
```

Whether `b` is allowed by `m`.


## pkg/regex/regex.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-Alphabet"><a class="ref-name" href="#regex-Alphabet">regex.Alphabet</a></div>

```blood sig
pub struct Alphabet { ascii: [u8; 128], pages: buf<u16>, cells: buf<u8>, raw_ill: bool }
```

Read one piece of valid UTF-8. ASCII uses an inline table; wide scalars use
a deduplicated two-stage map (256 scalars per page). Both maps hold class IDs. An empty `pages`
means the pattern split nothing beyond ASCII, so every wide scalar is the one class `cells[0]`.

<div class="ref-item" id="regex-Edge"><a class="ref-name" href="#regex-Edge">regex.Edge</a></div>

```blood sig
pub struct Edge { raw: u16 }
```

A scanner edge: the next row (shifted up 8, 0 to stop), whether taking it saves the cut,
and whether it loops its row over the row's ASCII run.

<div class="ref-item" id="regex-Run"><a class="ref-name" href="#regex-Run">regex.Run</a></div>

```blood sig
pub struct Run { lo: u64, hi: u64 }
```

<div class="ref-item" id="regex-Scanner"><a class="ref-name" href="#regex-Scanner">regex.Scanner</a></div>

```blood sig
pub struct Scanner
```

<div class="ref-item" id="regex-Table"><a class="ref-name" href="#regex-Table">regex.Table</a></div>

```blood sig
pub struct Table { states: u64, stride: u64, columns: buf<u8>, edges: buf<u16> }
```

Mealy scanner. State 0 is dead, 1 starts a piece. `columns` maps input classes
(including EOF) to compressed columns. An edge is `next * 2 + save_end_before_symbol`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="regex-Cut"><a class="ref-name" href="#regex-Cut">regex.Cut</a></div>

```blood sig
pub enum Cut { At { end: u64 }, Pending }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-Edge-next"><a class="ref-name" href="#regex-Edge-next">regex.Edge.next</a></div>

```blood sig
pub fn Edge.next(e: Edge) -> u64
```

<div class="ref-item" id="regex-Edge-runs"><a class="ref-name" href="#regex-Edge-runs">regex.Edge.runs</a></div>

```blood sig
pub fn Edge.runs(e: Edge) -> bool
```

<div class="ref-item" id="regex-Edge-saves"><a class="ref-name" href="#regex-Edge-saves">regex.Edge.saves</a></div>

```blood sig
pub fn Edge.saves(e: Edge) -> bool
```

<div class="ref-item" id="regex-end"><a class="ref-name" href="#regex-end">regex.end</a></div>

```blood sig
pub fn end(s: Scanner, d: [u8], i: u64) -> u64
```

`i` past the buffer is no position in it: the piece ends at `d.len`.

<div class="ref-item" id="regex-end_open"><a class="ref-name" href="#regex-end_open">regex.end_open</a></div>

```blood sig
pub fn end_open(s: Scanner, d: [u8], i: u64) -> Cut
```

A definitively known piece end, or `Pending` if the decision requires unseen
input (including the tail of a partially received UTF-8 scalar). A complete but ill-formed
scalar is no such case, and neither is an incomplete one no later byte could repair: both end
the piece, as `end` does, instead of waiting for bytes that could never arrive.

<div class="ref-item" id="regex-reader"><a class="ref-name" href="#regex-reader">regex.reader</a></div>

```blood sig
pub fn reader(t: Table, alphabet: Alphabet) -> Scanner
```

Map raw classes to compact columns once. For each state, record its longest
contiguous ASCII interval that loops with the same save bit. Mark only edges
with that action. Other self-loops still use the ordinary table walk.

<div class="ref-item" id="regex-reader_tables_valid"><a class="ref-name" href="#regex-reader_tables_valid">regex.reader_tables_valid</a></div>

```blood sig
pub fn reader_tables_valid(t: Table, alphabet: Alphabet) -> bool
```

Whether `t` and `alphabet` agree well enough for `reader` to build a scanner: exactly one
column name per input class (the last is EOF), one nonempty `stride`-wide edge row per state
(two to 256 states, so a row index fits an `Edge`), and a class map naming only columns the
table holds. Reading the map before checking it is what would trap on a malformed table, so
`reader` asserts this first and a decoder can refuse a hostile table without building one.
A minimized table may merge every class into one column, so `stride` counts from one.

<div class="ref-item" id="regex-Scanner-empty"><a class="ref-name" href="#regex-Scanner-empty">regex.Scanner.empty</a></div>

```blood sig
pub fn Scanner.empty() -> Scanner
```

A valid inert `Scanner` with two states and no accepting transitions. `end` stops at the
starting offset for ASCII, EOF, and valid wide scalars (or `d.len` on invalid UTF-8);
`end_open` returns `Cut.Pending` only at EOF or an incomplete valid UTF-8 prefix.

<div class="ref-item" id="regex-Scanner-from_tables"><a class="ref-name" href="#regex-Scanner-from_tables">regex.Scanner.from_tables</a></div>

```blood sig
pub fn Scanner.from_tables(first: [u16; 128], eof: u64, move edges: buf<Edge>, move pages: buf<u16>, move cells: buf<u8>, move runs: buf<Run>) -> Option<Scanner>
```

Construct a `Scanner` from serialized tables after validating every cross-table index, row
alignment, class bound, and SWAR run invariant needed so `end` and `end_open` never trap.


## pkg/regex/teddy.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-MultiMatch"><a class="ref-name" href="#regex-MultiMatch">regex.MultiMatch</a></div>

```blood sig
pub struct MultiMatch { pattern: u64, lo: u64, hi: u64 }
```

One multi-literal match: 0-based `pattern` index plus half-open byte span `[lo, hi)`.

<div class="ref-item" id="regex-Teddy"><a class="ref-name" href="#regex-Teddy">regex.Teddy</a></div>

```blood sig
pub struct Teddy
```

Compiled portable SIMD multi-literal matcher (`2..=64` non-empty byte literals).
Uses 8-bucket Slim tables for `2..=8` literals and 16-bucket dual-bank Fat tables for `9..=64`
literals, backed by a flat byte slab and first-byte CSR verification table.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="regex-MatchKind"><a class="ref-name" href="#regex-MatchKind">regex.MatchKind</a></div>

```blood sig
pub enum MatchKind { LeftmostFirst, LeftmostLongest }
```

Tie-breaking semantics when multiple literals match at the same earliest start offset.

- `LeftmostFirst`: Return the matching pattern with the smallest 0-based index (standard NFA / `bgrep` / `Pike`).
- `LeftmostLongest`: Return the longest matching pattern, breaking ties by smallest 0-based index (`Matcher`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-Teddy-find"><a class="ref-name" href="#regex-Teddy-find">regex.Teddy.find</a></div>

```blood sig
pub fn Teddy.find(t: Teddy, haystack: [u8]) -> Option<MultiMatch>
```

Earliest leftmost-first match in `haystack`.

<div class="ref-item" id="regex-Teddy-find_all"><a class="ref-name" href="#regex-Teddy-find_all">regex.Teddy.find_all</a></div>

```blood sig
pub fn Teddy.find_all(t: Teddy, haystack: [u8]) -> Vec<MultiMatch>
```

Every non-overlapping leftmost-first match of `t` in `haystack`, in order.

<div class="ref-item" id="regex-Teddy-find_all_longest"><a class="ref-name" href="#regex-Teddy-find_all_longest">regex.Teddy.find_all_longest</a></div>

```blood sig
pub fn Teddy.find_all_longest(t: Teddy, haystack: [u8]) -> Vec<MultiMatch>
```

Every non-overlapping leftmost-longest match of `t` in `haystack`, in order.

<div class="ref-item" id="regex-Teddy-find_at"><a class="ref-name" href="#regex-Teddy-find_at">regex.Teddy.find_at</a></div>

```blood sig
pub fn Teddy.find_at(t: Teddy, haystack: [u8], from: u64) -> Option<MultiMatch>
```

Earliest leftmost-first match in `haystack` starting at or after byte `from`.

<div class="ref-item" id="regex-Teddy-find_candidate_at"><a class="ref-name" href="#regex-Teddy-find_candidate_at">regex.Teddy.find_candidate_at</a></div>

```blood sig
pub fn Teddy.find_candidate_at(t: Teddy, haystack: [u8], from: u64) -> u64
```

Earliest byte offset `>= from` in `haystack` where any literal in `t` starts, or `haystack.len`.

<div class="ref-item" id="regex-Teddy-find_longest_at"><a class="ref-name" href="#regex-Teddy-find_longest_at">regex.Teddy.find_longest_at</a></div>

```blood sig
pub fn Teddy.find_longest_at(t: Teddy, haystack: [u8], from: u64) -> Option<MultiMatch>
```

Earliest leftmost-longest match in `haystack` starting at or after byte `from`.

<div class="ref-item" id="regex-Teddy-find_with_kind"><a class="ref-name" href="#regex-Teddy-find_with_kind">regex.Teddy.find_with_kind</a></div>

```blood sig
pub fn Teddy.find_with_kind(t: Teddy, haystack: [u8], from: u64, kind: MatchKind) -> Option<MultiMatch>
```

Earliest match in `haystack` starting at or after byte `from` using `kind` tie-breaking.

<div class="ref-item" id="regex-Teddy-from_bytes"><a class="ref-name" href="#regex-Teddy-from_bytes">regex.Teddy.from_bytes</a></div>

```blood sig
pub fn Teddy.from_bytes(needles: [std.bytes.Bytes], ascii_case_insensitive: bool) -> Option<Teddy>
```

Build a `Teddy` multi-literal matcher from `2..=64` non-empty raw byte buffers (`0x00..0xFF`).

<div class="ref-item" id="regex-Teddy-from_strs"><a class="ref-name" href="#regex-Teddy-from_strs">regex.Teddy.from_strs</a></div>

```blood sig
pub fn Teddy.from_strs(needles: [str], ascii_case_insensitive: bool) -> Option<Teddy>
```

Build a `Teddy` multi-literal matcher from `2..=64` non-empty UTF-8 strings.
Returns `None` if `needles.len` is outside `2..=64`, any needle is empty, or total bytes exceed `u32.MAX`.

<div class="ref-item" id="regex-Teddy-from_vecs"><a class="ref-name" href="#regex-Teddy-from_vecs">regex.Teddy.from_vecs</a></div>

```blood sig
pub fn Teddy.from_vecs(needles: Vec<Vec<u8>>, ascii_case_insensitive: bool) -> Option<Teddy>
```

Build a `Teddy` multi-literal matcher from `2..=64` non-empty byte vectors (matches `bgrep`).

<div class="ref-item" id="regex-Teddy-is_fat"><a class="ref-name" href="#regex-Teddy-is_fat">regex.Teddy.is_fat</a></div>

```blood sig
pub fn Teddy.is_fat(t: Teddy) -> bool
```

Whether `t` uses 16-bucket dual-bank `FatTeddy` (`true` for `9..=64` literals) vs `SlimTeddy`.

<div class="ref-item" id="regex-Teddy-is_folded"><a class="ref-name" href="#regex-Teddy-is_folded">regex.Teddy.is_folded</a></div>

```blood sig
pub fn Teddy.is_folded(t: Teddy) -> bool
```

Whether `t` matches ASCII letters case-insensitively.

<div class="ref-item" id="regex-Teddy-is_match"><a class="ref-name" href="#regex-Teddy-is_match">regex.Teddy.is_match</a></div>

```blood sig
pub fn Teddy.is_match(t: Teddy, haystack: [u8]) -> bool
```

Whether any literal in `t` appears anywhere in `haystack`.

<div class="ref-item" id="regex-Teddy-len"><a class="ref-name" href="#regex-Teddy-len">regex.Teddy.len</a></div>

```blood sig
pub fn Teddy.len(t: Teddy) -> u64
```

Number of literals stored in `t` (`2..=64`).

<div class="ref-item" id="regex-Teddy-matches_whole"><a class="ref-name" href="#regex-Teddy-matches_whole">regex.Teddy.matches_whole</a></div>

```blood sig
pub fn Teddy.matches_whole(t: Teddy, haystack: [u8]) -> bool
```

Whether any literal in `t` equals the entire `haystack`.

<div class="ref-item" id="regex-Teddy-min_len"><a class="ref-name" href="#regex-Teddy-min_len">regex.Teddy.min_len</a></div>

```blood sig
pub fn Teddy.min_len(t: Teddy) -> u64
```

Minimum literal byte length (`>= 1`).


## pkg/regex/ucd/scripts.blood

<p class="ref-kind">Constants</p>

<div class="ref-item" id="regex-ucd-SCRIPT_NAMES"><a class="ref-name" href="#regex-ucd-SCRIPT_NAMES">regex.ucd.SCRIPT_NAMES</a></div>

```blood sig
pub const regex.ucd.SCRIPT_NAMES: [str; 237]
```

Canonical UAX #44 names of all 170 Unicode 16.0.0 scripts followed by the 67 binary
properties this package pins.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-ucd-gcb_kind"><a class="ref-name" href="#regex-ucd-gcb_kind">regex.ucd.gcb_kind</a></div>

```blood sig
pub fn regex.ucd.gcb_kind(c: u32) -> u8
```

UAX #29 `Grapheme_Cluster_Break` classification (`0`=Other, `1`=CR, `2`=LF, `3`=Control,
`4`=ZWJ, `5`=RI, `6`=Extend, `7`=SpacingMark, `8`=Prepend, `9`=L, `10`=V, `11`=T,
`12`=LV, `13`=LVT, `14`=ExtPict).

<div class="ref-item" id="regex-ucd-has_script"><a class="ref-name" href="#regex-ucd-has_script">regex.ucd.has_script</a></div>

```blood sig
pub fn regex.ucd.has_script(raw_name: str) -> bool
```

Whether `raw_name` names a built-in script or binary property (handles `sc=` / `Script=`).
Pure and zero-allocation.

<div class="ref-item" id="regex-ucd-has_script_ext"><a class="ref-name" href="#regex-ucd-has_script_ext">regex.ucd.has_script_ext</a></div>

```blood sig
pub fn regex.ucd.has_script_ext(raw_name: str) -> bool
```

Whether `raw_name` names a script with a `Script_Extensions` set. Pure and zero-allocation.

<div class="ref-item" id="regex-ucd-hex_digit_ranges"><a class="ref-name" href="#regex-ucd-hex_digit_ranges">regex.ucd.hex_digit_ranges</a></div>

```blood sig
pub fn regex.ucd.hex_digit_ranges() -> buf<regex.Chars>
```

Half-open sorted ranges for UCD `Hex_Digit` (used by PCRE2 UCP `[[:xdigit:]]`).

<div class="ref-item" id="regex-ucd-in_script"><a class="ref-name" href="#regex-ucd-in_script">regex.ucd.in_script</a></div>

```blood sig
pub fn regex.ucd.in_script(raw_name: str, c: u32) -> bool
```

Whether Unicode scalar `c` belongs to the script or binary property `raw_name` (`false` when
`raw_name` is unknown or `c` is a surrogate / past `0x10FFFF`). Pure and zero-allocation.

<div class="ref-item" id="regex-ucd-incb_kind"><a class="ref-name" href="#regex-ucd-incb_kind">regex.ucd.incb_kind</a></div>

```blood sig
pub fn regex.ucd.incb_kind(c: u32) -> u8
```

UAX #29 `Indic_Conjunct_Break` classification (`0`=None, `1`=Consonant, `2`=Linker,
`3`=Extend). Rule GB9c keeps `Consonant [Extend|Linker]* Linker [Extend|Linker]* Consonant`
in one grapheme cluster, so `\u{0915}\u{094D}\u{0937}` is a single `\X` even though it is
three scalars.

<div class="ref-item" id="regex-ucd-is_prefix_len"><a class="ref-name" href="#regex-ucd-is_prefix_len">regex.ucd.is_prefix_len</a></div>

```blood sig
pub fn regex.ucd.is_prefix_len(raw: str) -> u64
```

Raw byte offset just past a loose UAX #44 `Is` property-name prefix (`\p{IsGreek}`,
`\p{IsLatin}`, `\p{IsAlphabetic}`), or `0` when `raw` has none: `Is` must be the first two
significant bytes and at least one significant byte must follow, so `\p{Is}` stays unknown.
A `key=` / `key:` query never carries the prefix.

<div class="ref-item" id="regex-ucd-lookup_age_chars"><a class="ref-name" href="#regex-ucd-lookup_age_chars">regex.ucd.lookup_age_chars</a></div>

```blood sig
pub fn regex.ucd.lookup_age_chars(raw_name: str) -> Option<buf<regex.Chars>>
```

Half-open `[lo, hi)` ranges of every scalar assigned in `\p{Age=raw_name}`'s version or an
earlier one, or `None` when `raw_name` is not an `age=` query naming a pinned version.

<div class="ref-item" id="regex-ucd-lookup_prefixed_script_ext_chars"><a class="ref-name" href="#regex-ucd-lookup_prefixed_script_ext_chars">regex.ucd.lookup_prefixed_script_ext_chars</a></div>

```blood sig
pub fn regex.ucd.lookup_prefixed_script_ext_chars(raw_name: str) -> Option<buf<regex.Chars>>
```

Half-open `[lo, hi)` `regex.Chars` ranges for a *prefixed* `Script_Extensions` name only
(`scx=` / `Script_Extensions=`). The default engine keeps a bare `\p{Greek}` meaning
`Script` (like Rust's `regex`), so it resolves bare names through
`lookup_script_chars` and reaches this for the explicit prefix.

<div class="ref-item" id="regex-ucd-lookup_script"><a class="ref-name" href="#regex-ucd-lookup_script">regex.ucd.lookup_script</a></div>

```blood sig
pub fn regex.ucd.lookup_script(raw_name: str) -> Option<buf<u32>>
```

Flat packed inclusive `[lo0, hi0, ...]` `u32` ranges for a raw property name (case, `_`, `-`,
and space insensitive), stripping an optional `sc=` / `Script=` (or `sc:` / `Script:`) prefix.
Prefixed queries resolve only `Script` values (e.g. `sc=ASCII` returns `None`).

<div class="ref-item" id="regex-ucd-lookup_script_chars"><a class="ref-name" href="#regex-ucd-lookup_script_chars">regex.ucd.lookup_script_chars</a></div>

```blood sig
pub fn regex.ucd.lookup_script_chars(raw_name: str) -> Option<buf<regex.Chars>>
```

Half-open `[lo, hi)` `regex.Chars` ranges for a raw property name (with optional `sc=` /
`Script=` prefix), ready for `regex_parse` character-set wiring.

<div class="ref-item" id="regex-ucd-lookup_script_ext_chars"><a class="ref-name" href="#regex-ucd-lookup_script_ext_chars">regex.ucd.lookup_script_ext_chars</a></div>

```blood sig
pub fn regex.ucd.lookup_script_ext_chars(raw_name: str) -> Option<buf<regex.Chars>>
```

Half-open `[lo, hi)` `regex.Chars` ranges for a raw `Script_Extensions` name (bare script or
`scx=` / `Script_Extensions=`), ready for `regex_parse`'s PCRE2 script handling.

<div class="ref-item" id="regex-ucd-normalize_prop_name"><a class="ref-name" href="#regex-ucd-normalize_prop_name">regex.ucd.normalize_prop_name</a></div>

```blood sig
pub fn regex.ucd.normalize_prop_name(raw: str) -> str
```

Normalize a Unicode property name per UAX #44 LM3: fold ASCII uppercase to lowercase and drop
`_`, `-`, and ASCII space (` `). Non-ASCII UTF-8 scalars are preserved verbatim.

<div class="ref-item" id="regex-ucd-pcre_graph_ranges"><a class="ref-name" href="#regex-ucd-pcre_graph_ranges">regex.ucd.pcre_graph_ranges</a></div>

```blood sig
pub fn regex.ucd.pcre_graph_ranges() -> buf<regex.Chars>
```

Half-open sorted ranges for PCRE2 UCP `[[:graph:]]`.

<div class="ref-item" id="regex-ucd-pcre_print_ranges"><a class="ref-name" href="#regex-ucd-pcre_print_ranges">regex.ucd.pcre_print_ranges</a></div>

```blood sig
pub fn regex.ucd.pcre_print_ranges() -> buf<regex.Chars>
```

Half-open sorted ranges for PCRE2 UCP `[[:print:]]`.

<div class="ref-item" id="regex-ucd-script_chars"><a class="ref-name" href="#regex-ucd-script_chars">regex.ucd.script_chars</a></div>

```blood sig
pub fn regex.ucd.script_chars(norm_name: str) -> Option<buf<regex.Chars>>
```

Half-open `[lo, hi)` `regex.Chars` ranges for an already-normalized script or binary property
name/alias, matching `general_ranges`/`word_ranges`/`digit_ranges`/`space_ranges`.

<div class="ref-item" id="regex-ucd-script_ranges"><a class="ref-name" href="#regex-ucd-script_ranges">regex.ucd.script_ranges</a></div>

```blood sig
pub fn regex.ucd.script_ranges(norm_name: str) -> Option<buf<u32>>
```

Flat packed inclusive `[lo0, hi0, lo1, hi1, ...]` Unicode 16.0.0 scalar ranges for an
already-normalized script or binary property name/alias, or `None` when unknown.

Returns owned `buf<u32>` because the ranges are decoded at runtime into a fresh buffer;
call `script_table` or `in_script` for zero-allocation lookup.

<div class="ref-item" id="regex-ucd-script_table"><a class="ref-name" href="#regex-ucd-script_table">regex.ucd.script_table</a></div>

```blood sig
pub fn regex.ucd.script_table(norm_name: str) -> Option<str>
```

Zero-allocation lookup of the 5-bit varint `const str` table for an already-normalized script
or binary property name/alias (see `normalize_prop_name`). `const`/BIR-VM compatible.


## pkg/regex/ucd/ucd.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="regex-ucd-Fold"><a class="ref-name" href="#regex-ucd-Fold">regex.ucd.Fold</a></div>

```blood sig
pub struct regex.ucd.Fold { plain: u64, folded: u64 }
```

One `CaseFolding.txt` simple mapping: `plain` and `folded` are one letter in either case, and
`folded` is the lowercase form both fold to.

<div class="ref-item" id="regex-ucd-Range"><a class="ref-name" href="#regex-ucd-Range">regex.ucd.Range</a></div>

```blood sig
pub struct regex.ucd.Range { lo: u64, hi: u64, property: str }
```

<p class="ref-kind">Constants</p>

<div class="ref-item" id="regex-ucd-GC_CS"><a class="ref-name" href="#regex-ucd-GC_CS">regex.ucd.GC_CS</a></div>

```blood sig
pub const regex.ucd.GC_CS: u64
```

<div class="ref-item" id="regex-ucd-GC_LT"><a class="ref-name" href="#regex-ucd-GC_LT">regex.ucd.GC_LT</a></div>

```blood sig
pub const regex.ucd.GC_LT: u64
```

<div class="ref-item" id="regex-ucd-GC_LU"><a class="ref-name" href="#regex-ucd-GC_LU">regex.ucd.GC_LU</a></div>

```blood sig
pub const regex.ucd.GC_LU: u64
```

General-category bit masks for codes named directly outside `ucd`: uppercase and titlecase
letters (smart case) and UTF-16 surrogates (`Cs`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="regex-ucd-decode_gc"><a class="ref-name" href="#regex-ucd-decode_gc">regex.ucd.decode_gc</a></div>

```blood sig
pub fn regex.ucd.decode_gc() -> buf<u64>
```

Decode all 3,368 non-`Cn` ranges of `UCD_GC` once into packed `lo | (hi << 21) | (cid << 42)`
words (`0 <= lo < hi <= 0x110000 < 2^21`, `0 <= cid < 29 < 2^5`).

<div class="ref-item" id="regex-ucd-digit_ranges"><a class="ref-name" href="#regex-ucd-digit_ranges">regex.ucd.digit_ranges</a></div>

```blood sig
pub fn regex.ucd.digit_ranges() -> buf<regex.Chars>
```

Half-open sorted ranges for UCD 16.0.0 Unicode `\d` (`Nd`).

<div class="ref-item" id="regex-ucd-folds"><a class="ref-name" href="#regex-ucd-folds">regex.ucd.folds</a></div>

```blood sig
pub fn regex.ucd.folds(s: [u8]) -> Vec<regex.ucd.Fold> fails { std.Malformed }
```

Parse the `C` and `S` records of `CaseFolding.txt`, the simple foldings that map one scalar to
one scalar. `F` (a full mapping, like `ß` to `ss`, or a second scalar like `0069 0307`) and `T`
(Turkic) are not simple foldings and are skipped, so `ß` folds to itself.

<div class="ref-item" id="regex-ucd-gc_mask"><a class="ref-name" href="#regex-ucd-gc_mask">regex.ucd.gc_mask</a></div>

```blood sig
pub fn regex.ucd.gc_mask(name: str) -> u64
```

Bitmask over the 29 non-`Cn` categories in `UCD_GC`, plus bit 29 for `Cn` (unassigned),
or `0` when `name` is not a Unicode general category.

<div class="ref-item" id="regex-ucd-gc_mask_fold"><a class="ref-name" href="#regex-ucd-gc_mask_fold">regex.ucd.gc_mask_fold</a></div>

```blood sig
pub fn regex.ucd.gc_mask_fold(raw: str) -> u64
```

PCRE2's case-loose general-category codes (UAX #44 LM3): `raw` is normalized first (case
folded, `_`/`-`/space dropped), so one or two remaining letters resolve while `gc=Lu`,
`Is_Lu` and `Uppercase_Letter` do not. PCRE2 accepts exactly this spelling and no long name.

<div class="ref-item" id="regex-ucd-gc_mask_long"><a class="ref-name" href="#regex-ucd-gc_mask_long">regex.ucd.gc_mask_long</a></div>

```blood sig
pub fn regex.ucd.gc_mask_long(raw: str) -> u64
```

Resolve UAX #44 long or `gc=`/`General_Category=` General_Category names (used by default engine).

<div class="ref-item" id="regex-ucd-general_ranges"><a class="ref-name" href="#regex-ucd-general_ranges">regex.ucd.general_ranges</a></div>

```blood sig
pub fn regex.ucd.general_ranges(name: str) -> buf<regex.Chars>
```

Half-open sorted ranges for Unicode 16.0.0 general category `name` (`L`, `Lu`, `Nd`, `Cn`, …),
or empty when `name` is not a general category (scripts and derived properties are refused).

<div class="ref-item" id="regex-ucd-general_ranges_from"><a class="ref-name" href="#regex-ucd-general_ranges_from">regex.ucd.general_ranges_from</a></div>

```blood sig
pub fn regex.ucd.general_ranges_from(table: [u64], mask: u64) -> buf<regex.Chars>
```

Extract half-open sorted merged ranges matching `mask` from a table produced by `decode_gc`.

<div class="ref-item" id="regex-ucd-is_word"><a class="ref-name" href="#regex-ucd-is_word">regex.ucd.is_word</a></div>

```blood sig
pub fn regex.ucd.is_word(c: u32) -> bool
```

Whether `c` is a Unicode Perl word scalar (`\w` in default Unicode mode, matching `ripgrep`).
Pure, zero-allocation: inline check for ASCII, 16-way checkpointed scan of `UCD_WORD` above 127.

<div class="ref-item" id="regex-ucd-ranges"><a class="ref-name" href="#regex-ucd-ranges">regex.ucd.ranges</a></div>

```blood sig
pub fn regex.ucd.ranges(s: [u8]) -> Vec<regex.ucd.Range> fails { std.Malformed }
```

Parse `HEX[..HEX] ; property` records from a UCD range file, skipping blank lines and
`#` comments. Reject reversed ranges, missing fields and extra columns at their byte offset.

<div class="ref-item" id="regex-ucd-simple_folds"><a class="ref-name" href="#regex-ucd-simple_folds">regex.ucd.simple_folds</a></div>

```blood sig
pub fn regex.ucd.simple_folds() -> buf<regex.ucd.Fold>
```

All UCD 16.0.0 simple (`C`/`S`) case-folding pairs.

<div class="ref-item" id="regex-ucd-space_ranges"><a class="ref-name" href="#regex-ucd-space_ranges">regex.ucd.space_ranges</a></div>

```blood sig
pub fn regex.ucd.space_ranges() -> buf<regex.Chars>
```

Half-open sorted ranges for UCD 16.0.0 Unicode `\s` (`White_Space`).

<div class="ref-item" id="regex-ucd-word_ranges"><a class="ref-name" href="#regex-ucd-word_ranges">regex.ucd.word_ranges</a></div>

```blood sig
pub fn regex.ucd.word_ranges() -> buf<regex.Chars>
```

Half-open sorted ranges for UCD 16.0.0 Unicode `\w`.

