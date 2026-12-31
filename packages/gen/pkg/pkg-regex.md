---
title: regex
description: Regular expressions. 247 public items.
---

```sh
blood pkg add regex
```

This page has the README from [pkg/regex](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/regex) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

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
  `longest: true`, `dialect: .PosixEre`, `max_ops: .Some(n)`) support **whole-input** `matches`, **presence** `is_match` / `is_match_bytes`,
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
`PatternInfo`, including `has_lookaround` for callers that reject lookaround. In the default engine
(`Matcher`), whole-input, presence, and span searches never backtrack; capture extraction may use
a bounded, memoized `O(m * n)` bit-state DFS with capture-slot undo before falling back to the
Pike VM.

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
A pattern that parses can still be refused by those `Matcher` DFA limits under the default
`ConstBounded` budget; pass `CompileOptions { budget: .Runtime }` to fall back to PikeVM.

Builtin pinned **UCD 16.0.0** tables live in `ucd/ucd.blood` and `ucd/scripts.blood` (used by `Matcher.compile`,
`*_unicode`, and `analyze`). Scripts, binary properties and `\p{Age=}`/`\p{scx=}` live only
there, so they resolve even when a caller pins `regex.ascii()`: `\p{Greek}`, `\p{Han}` and
`\p{Alphabetic}` compile against any `Unicode` value. `ucd/scripts.blood` also pins `ScriptExtensions-16.0.0.txt`, so
`lookup_script_ext_chars` answers PCRE2's bare-script sets while `lookup_script_chars` stays the
plain `Script` property. `regex.Unicode { general, properties, folding }` lets callers supply
custom UCD rows; `regex.ascii()` pins the ASCII subset.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="regex-AhoCorasick"><a class="ref-name" href="#regex-AhoCorasick">regex.AhoCorasick</a><a class="ref-of" href="#of-regex-AhoCorasick">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/aho.blood#L38" target="_blank" rel="noopener" title="regex.AhoCorasick on GitHub">pkg/regex/aho.blood ↗</a></div>

```blood sig
pub struct regex.AhoCorasick
```

A compiled Aho–Corasick automaton over non-empty exact byte literals, with a dense root row and
a first-byte `mask64` skip for blocks that cannot start any literal (`first_n == 0` disables it).

<div class="ref-members" id="of-regex-AhoCorasick">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="regex-AhoCorasick-find_at" data-of="regex.AhoCorasick"><a class="ref-name" href="#regex-AhoCorasick-find_at">regex.AhoCorasick.find_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/aho.blood#L569" target="_blank" rel="noopener" title="regex.AhoCorasick.find_at on GitHub">pkg/regex/aho.blood ↗</a></div>

```blood sig
pub fn regex.AhoCorasick.find_at(a: AhoCorasick, m: Matcher, d: [u8], from: u64) -> Option<Span>
```

Leftmost-first match at or after byte `from`: the smallest start where any arm matches, and
among the arms matching there the lowest arm index (alternation order), like the PikeVM.

A `-w` matcher checks every arm's `(?<!\w)…(?!\w)` edges **before** the arm can become the
best hit, so an arm the boundary rejects never hides another arm at the same start (`a|ab` on
`"ab "` reports `ab`, `a b|a` on `"a bc"` reports `a`).

<div class="ref-item" id="regex-AhoCorasick-find_at_mode" data-of="regex.AhoCorasick"><a class="ref-name" href="#regex-AhoCorasick-find_at_mode">regex.AhoCorasick.find_at_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/aho.blood#L574" target="_blank" rel="noopener" title="regex.AhoCorasick.find_at_mode on GitHub">pkg/regex/aho.blood ↗</a></div>

```blood sig
pub fn regex.AhoCorasick.find_at_mode(a: AhoCorasick, m: Matcher, d: [u8], from: u64, longest: bool) -> Option<Span>
```

<div class="ref-item" id="regex-AhoCorasick-find_bytes_at" data-of="regex.AhoCorasick"><a class="ref-name" href="#regex-AhoCorasick-find_bytes_at">regex.AhoCorasick.find_bytes_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/aho.blood#L590" target="_blank" rel="noopener" title="regex.AhoCorasick.find_bytes_at on GitHub">pkg/regex/aho.blood ↗</a></div>

```blood sig
pub fn regex.AhoCorasick.find_bytes_at(a: AhoCorasick, d: [u8], from: u64) -> Option<Span>
```

Leftmost-first match at or after byte `from` over plain byte haystacks: the smallest start
where any arm matches, and among the arms matching there the lowest alternation index. No
`Matcher` and no word boundaries — `bgrep` applies its own Unicode `-w` edges and re-asks
other arms at the same start, exactly as it does after a Teddy hit.

<div class="ref-item" id="regex-AhoCorasick-find_candidate_at" data-of="regex.AhoCorasick"><a class="ref-name" href="#regex-AhoCorasick-find_candidate_at">regex.AhoCorasick.find_candidate_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/aho.blood#L601" target="_blank" rel="noopener" title="regex.AhoCorasick.find_candidate_at on GitHub">pkg/regex/aho.blood ↗</a></div>

```blood sig
pub fn regex.AhoCorasick.find_candidate_at(a: AhoCorasick, m: Matcher, d: [u8], from: u64) -> u64
```

Earliest byte offset `>= from` where a match starts, or `d.len` when none does. A `-w` answer
is a real match start, never a start whose boundary an arm already failed.

<div class="ref-item" id="regex-AhoCorasick-len" data-of="regex.AhoCorasick"><a class="ref-name" href="#regex-AhoCorasick-len">regex.AhoCorasick.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/aho.blood#L558" target="_blank" rel="noopener" title="regex.AhoCorasick.len on GitHub">pkg/regex/aho.blood ↗</a></div>

```blood sig
pub fn regex.AhoCorasick.len(a: AhoCorasick) -> u64
```

Number of literals the automaton holds.

<div class="ref-item" id="regex-AhoCorasick-min_len" data-of="regex.AhoCorasick"><a class="ref-name" href="#regex-AhoCorasick-min_len">regex.AhoCorasick.min_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/aho.blood#L561" target="_blank" rel="noopener" title="regex.AhoCorasick.min_len on GitHub">pkg/regex/aho.blood ↗</a></div>

```blood sig
pub fn regex.AhoCorasick.min_len(a: AhoCorasick) -> u64
```

Shortest literal byte length (`>= 1`).

</div>

<div class="ref-item" id="regex-Alphabet"><a class="ref-name" href="#regex-Alphabet">regex.Alphabet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L640" target="_blank" rel="noopener" title="regex.Alphabet on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub struct regex.Alphabet { ascii: [u8; 128], pages: buf<u16>, cells: buf<u8>, raw_ill: bool }
```

Read one piece of valid UTF-8. ASCII uses an inline table; wide scalars use
a deduplicated two-stage map (256 scalars per page). Both maps hold class IDs. An empty `pages`
means the pattern split nothing beyond ASCII, so every wide scalar is the one class `cells[0]`.

<div class="ref-item" id="regex-ByteMask"><a class="ref-name" href="#regex-ByteMask">regex.ByteMask</a><a class="ref-of" href="#of-regex-ByteMask">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/prefilter.blood#L32" target="_blank" rel="noopener" title="regex.ByteMask on GitHub">pkg/regex/prefilter.blood ↗</a></div>

```blood sig
pub struct regex.ByteMask
```

An ASCII byte-membership mask: bits `0..63` in `lo`, `64..127` in `hi`, and `wide` when any
UTF-8 byte `>= 128` is permitted.

<div class="ref-members" id="of-regex-ByteMask">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="regex-ByteMask-allows" data-of="regex.ByteMask"><a class="ref-name" href="#regex-ByteMask-allows">regex.ByteMask.allows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/prefilter.blood#L40" target="_blank" rel="noopener" title="regex.ByteMask.allows on GitHub">pkg/regex/prefilter.blood ↗</a></div>

```blood sig
pub fn regex.ByteMask.allows(m: ByteMask, b: u8) -> bool
```

Whether `b` is allowed by `m`.

</div>

<div class="ref-item" id="regex-Captures"><a class="ref-name" href="#regex-Captures">regex.Captures</a><a class="ref-of" href="#of-regex-Captures">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L213" target="_blank" rel="noopener" title="regex.Captures on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub struct regex.Captures
```

Captured byte spans of one match (`0` = full match, `1..=captures` = explicit groups).
Patterns with up to 7 explicit groups store slots inline with zero heap allocation per match.

<div class="ref-members" id="of-regex-Captures">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="regex-Captures-get" data-of="regex.Captures"><a class="ref-name" href="#regex-Captures-get">regex.Captures.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L340" target="_blank" rel="noopener" title="regex.Captures.get on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.Captures.get(c: Captures, idx: u64) -> Option<Span>
```

Half-open byte `Span` of capture group `idx` (`0` = full match), or `None` if unmatched.

<div class="ref-item" id="regex-Captures-group" data-of="regex.Captures"><a class="ref-name" href="#regex-Captures-group">regex.Captures.group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L353" target="_blank" rel="noopener" title="regex.Captures.group on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.Captures.group(c: Captures, idx: u64) -> Option<(u64, u64)>
```

Half-open `(lo, hi)` byte bounds of capture group `idx`, or `None` if unmatched.

<div class="ref-item" id="regex-Captures-len" data-of="regex.Captures"><a class="ref-name" href="#regex-Captures-len">regex.Captures.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L336" target="_blank" rel="noopener" title="regex.Captures.len on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.Captures.len(c: Captures) -> u64
```

Number of capture slots including group 0 (the entire match): `1 + explicit_captures`.

<div class="ref-item" id="regex-Captures-name" data-of="regex.Captures"><a class="ref-name" href="#regex-Captures-name">regex.Captures.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L361" target="_blank" rel="noopener" title="regex.Captures.name on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.Captures.name(c: Captures, name: str) -> Option<Span>
```

Half-open byte `Span` of named capture group `name`, or `None` if unknown or unmatched.

<div class="ref-item" id="regex-Captures-named" data-of="regex.Captures"><a class="ref-name" href="#regex-Captures-named">regex.Captures.named</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L369" target="_blank" rel="noopener" title="regex.Captures.named on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.Captures.named(c: Captures, name: str) -> Option<(u64, u64)>
```

Half-open `(lo, hi)` byte bounds of named capture group `name`, or `None` if unknown or unmatched.

<div class="ref-item" id="regex-Captures-span" data-of="regex.Captures"><a class="ref-name" href="#regex-Captures-span">regex.Captures.span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L327" target="_blank" rel="noopener" title="regex.Captures.span on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.Captures.span(lo: u64, hi: u64) -> Captures
```

Single-span `Captures` binding group `0` (`$0`, `${0}`, `$00`, `${00}`) to `lo..hi` without heap allocation.

<div class="ref-item" id="regex-Captures-text" data-of="regex.Captures"><a class="ref-name" href="#regex-Captures-text">regex.Captures.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L377" target="_blank" rel="noopener" title="regex.Captures.text on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.Captures.text(c: Captures, hay: str, idx: u64) -> Option<str>
```

Substring of `hay` matched by capture group `idx`, or `None` if unmatched or out of bounds.

</div>

<div class="ref-item" id="regex-Chars"><a class="ref-name" href="#regex-Chars">regex.Chars</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse/sets.blood#L69" target="_blank" rel="noopener" title="regex.Chars on GitHub">pkg/regex/parse/sets.blood ↗</a></div>

```blood sig
pub struct regex.Chars { lo: u64, hi: u64 }
```

A scalar range, `lo` up to but not including `hi`.

<div class="ref-item" id="regex-Compiled"><a class="ref-name" href="#regex-Compiled">regex.Compiled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pattern.blood#L24" target="_blank" rel="noopener" title="regex.Compiled on GitHub">pkg/regex/pattern.blood ↗</a></div>

```blood sig
pub struct regex.Compiled
```

A compiled pattern: the minimized table, and the class map its atoms named for `reader`.

<div class="ref-item" id="regex-CompileOptions"><a class="ref-name" href="#regex-CompileOptions">regex.CompileOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L194" target="_blank" rel="noopener" title="regex.CompileOptions on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub struct regex.CompileOptions { unicode: bool, ucp: bool, word: bool, budget: BudgetMode, longest: bool, dialect: Dialect, max_ops: std.Option<u64> }
```

Options controlling how `Matcher.compile`, `Matcher.compile_with_unicode`, and
`Matcher.from_parsed` parse and compile a pattern.

- `unicode: bool`: Start parsing in Unicode mode (`true`) or byte mode (`false`, `rg --no-unicode`) until an inline `(?u)` or `(?-u)` switches it. Ignored by `Matcher.from_parsed`.
- `ucp: bool`: Read POSIX bracket classes (such as `[[:alpha:]]`) as Unicode properties instead of ASCII subsets (the Oniguruma/jq reading). Ignored by `Matcher.from_parsed`.
- `word: bool`: Wrap the pattern in whole-word boundaries `(?<!\w)(?:...)(?!\w)` (`rg -w`).
- `budget: BudgetMode`: Parse and DFA compilation budget (`ConstBounded` vs `Runtime` PikeVM fallback).
- `longest: bool`: Return POSIX leftmost-longest whole-match spans across every backend (DFA, PikeVM, Teddy, and Aho-Corasick). Intended for patterns without submatch captures; `captures` keeps ordered-alternative semantics when `prog.captures >= 1` (with zero groups it stays leftmost-longest).
- `dialect: Dialect`: Pattern syntax grammar (`Default`, `PosixEre`, or `PosixBre`). Ignored by `Matcher.from_parsed`.
- `max_ops: std.Option<u64>`: Optional tighter ceiling on unrolled AST node cost (`Parsed.node_cost`) and compiled PikeVM instruction count. Never widens above the selected `budget`'s own ceiling.

<div class="ref-item" id="regex-Edge"><a class="ref-name" href="#regex-Edge">regex.Edge</a><a class="ref-of" href="#of-regex-Edge">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L646" target="_blank" rel="noopener" title="regex.Edge on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub struct regex.Edge { raw: u16 }
```

A scanner edge: the next row (shifted up 8, 0 to stop), whether taking it saves the cut,
and whether it loops its row over the row's ASCII run.

<div class="ref-members" id="of-regex-Edge">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="regex-Edge-next" data-of="regex.Edge"><a class="ref-name" href="#regex-Edge-next">regex.Edge.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L647" target="_blank" rel="noopener" title="regex.Edge.next on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub fn regex.Edge.next(e: Edge) -> u64
```

<div class="ref-item" id="regex-Edge-runs" data-of="regex.Edge"><a class="ref-name" href="#regex-Edge-runs">regex.Edge.runs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L649" target="_blank" rel="noopener" title="regex.Edge.runs on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub fn regex.Edge.runs(e: Edge) -> bool
```

<div class="ref-item" id="regex-Edge-saves" data-of="regex.Edge"><a class="ref-name" href="#regex-Edge-saves">regex.Edge.saves</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L648" target="_blank" rel="noopener" title="regex.Edge.saves on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub fn regex.Edge.saves(e: Edge) -> bool
```

</div>

<div class="ref-item" id="regex-FastIcasePair"><a class="ref-name" href="#regex-FastIcasePair">regex.FastIcasePair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L55" target="_blank" rel="noopener" title="regex.FastIcasePair on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub struct regex.FastIcasePair { k1: u64, k2: u64, q0: u64, q1: u64, fm0: u64, fm1: u64, m: u64, k3: u8, tail: u8, c1: u8, m1: u8, c2: u8, m2: u8, c3: u8, m3: u8 }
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

<div class="ref-item" id="regex-FastLitPair"><a class="ref-name" href="#regex-FastLitPair">regex.FastLitPair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L14" target="_blank" rel="noopener" title="regex.FastLitPair on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub struct regex.FastLitPair { k1: u64, k2: u64, q0: u64, q1: u64, m: u64, k3: u8, tail: u8, c1: u8, c2: u8, c3: u8 }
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

<div class="ref-item" id="regex-FastLitRepl"><a class="ref-name" href="#regex-FastLitRepl">regex.FastLitRepl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L39" target="_blank" rel="noopener" title="regex.FastLitRepl on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub struct regex.FastLitRepl { rq0: u64, rq1: u64, tail: u64, r01: u16, r2: u8 }
```

Pre-loaded replacement bytes for equal-length in-place writes (`m >= 2`, 32 bytes).

- `rq0: u64`: First overlapped word (`u32` LE zero-extended for `4..=8`, `u64` LE for `9..=16`).
- `rq1: u64`: Trailing overlapped word at `tail` (`u32` LE zero-extended for `4..=8`, `u64` LE for `9..=16`).
- `tail: u64`: Byte offset of `rq1` (`m - 4` for `4..=8`, `m - 8` for `9..=16`).
- `r01: u16`: First two bytes LE for `m == 2` and `m == 3`.
- `r2: u8`: Third byte for `m == 3`.

<div class="ref-item" id="regex-Matcher"><a class="ref-name" href="#regex-Matcher">regex.Matcher</a><a class="ref-of" href="#of-regex-Matcher">27 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L32" target="_blank" rel="noopener" title="regex.Matcher on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub struct regex.Matcher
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

<div class="ref-members" id="of-regex-Matcher">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="regex-Matcher-capture_index" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-capture_index">regex.Matcher.capture_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L224" target="_blank" rel="noopener" title="regex.Matcher.capture_index on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.capture_index(m: Matcher, name: str) -> Option<u64>
```

1-based capture group index for `name`, or `None` if no group has that name.

<div class="ref-item" id="regex-Matcher-capture_names" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-capture_names">regex.Matcher.capture_names</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L219" target="_blank" rel="noopener" title="regex.Matcher.capture_names on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.capture_names(m: Matcher) -> [str]
```

Capture group names in 1-based open-paren order (`""` if unnamed; slot `i` is group `i + 1`).

<div class="ref-item" id="regex-Matcher-captures" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-captures">regex.Matcher.captures</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L8" target="_blank" rel="noopener" title="regex.Matcher.captures on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.captures(m: Matcher, hay: str) -> Option<Captures>
```

First leftmost-first match of `m` in `hay` with all capture group spans.

<div class="ref-item" id="regex-Matcher-captures_all" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-captures_all">regex.Matcher.captures_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L171" target="_blank" rel="noopener" title="regex.Matcher.captures_all on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.captures_all(m: Matcher, hay: str) -> Vec<Captures>
```

Eagerly collects every non-overlapping leftmost-first match of `m` in `hay` (with capture
group spans) into `Vec<Captures>`, suppressing empty matches immediately adjacent to the end
of the previous non-empty match.

<div class="ref-item" id="regex-Matcher-captures_at" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-captures_at">regex.Matcher.captures_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L154" target="_blank" rel="noopener" title="regex.Matcher.captures_at on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.captures_at(m: Matcher, hay: str, from: u64) -> Option<Captures>
```

First leftmost-first match of `m` in `hay` at or after byte `from`, with capture group spans.

<div class="ref-item" id="regex-Matcher-captures_bytes_span_scratch" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-captures_bytes_span_scratch">regex.Matcher.captures_bytes_span_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L637" target="_blank" rel="noopener" title="regex.Matcher.captures_bytes_span_scratch on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.captures_bytes_span_scratch(m: Matcher, hay: [u8], span: Span, mut scratch: Scratch) -> Option<Captures>
```

Leftmost-first captures of `m` matching the exact half-open byte `span` in `hay`,
evaluating anchors and word boundaries against the full `hay` and reusing `scratch`
for the PikeVM run (the `Matcher` counterpart of `captures_bytes_span`).
Returns `.None` when `span.lo > span.hi`, `span.hi > hay.len()`, `span` splits a
UTF-8 scalar in scalar mode, or `m` does not match `span.lo..span.hi`.

<div class="ref-item" id="regex-Matcher-compile" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-compile">regex.Matcher.compile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L222" target="_blank" rel="noopener" title="regex.Matcher.compile on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.compile(pattern: str, options: CompileOptions) -> Matcher fails { Refused }
```

Parse `pattern` against the builtin pinned UCD 16.0.0 tables and compile it to a `Matcher`.
Supports inline `(?-u)` / `(?u)` / `(?s)` flags under `Dialect.Default`, or POSIX.1-2017
BRE/ERE under `Dialect.PosixBre` / `Dialect.PosixEre`; refuses unsupported syntax, unknown
properties, or patterns exceeding the selected `options.budget`.

<div class="ref-item" id="regex-Matcher-compile_with_unicode" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-compile_with_unicode">regex.Matcher.compile_with_unicode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L244" target="_blank" rel="noopener" title="regex.Matcher.compile_with_unicode on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.compile_with_unicode(pattern: str, tables: Unicode, options: CompileOptions) -> Matcher fails { Refused }
```

Parse `pattern` against caller-pinned `tables` (such as `regex.ascii()`) and compile it to a
`Matcher`.

<div class="ref-item" id="regex-Matcher-find_all_bytes_into" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-find_all_bytes_into">regex.Matcher.find_all_bytes_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L669" target="_blank" rel="noopener" title="regex.Matcher.find_all_bytes_into on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.find_all_bytes_into(m: Matcher, hay: [u8], mut out: buf<Span>)
```

Appends every non-overlapping match of `m` inside raw bytes `hay` to `out`, in the same order
and with the same empty-match rules as `find_all_bytes`. Call `out.clear()` beforehand to
reuse `out`'s backing buffer across lines or chunks; flat-DFA, counted-run, Teddy, and
Aho-Corasick matchers allocate nothing once `out` has capacity, except Unicode `\B` or mixed
unwrapped `\b{start-half}` at ill-formed UTF-8 / mid-scalar left edges or unanchored
retry/overflow slow fallbacks, and twin-bearing `(?i)`
wide matchers when U+017F or U+212A is present in `hay`.

<div class="ref-item" id="regex-Matcher-find_all_bytes_into_scratch" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-find_all_bytes_into_scratch">regex.Matcher.find_all_bytes_into_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L677" target="_blank" rel="noopener" title="regex.Matcher.find_all_bytes_into_scratch on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.find_all_bytes_into_scratch(m: Matcher, hay: [u8], mut scratch: Scratch, mut out: buf<Span>)
```

Like `Matcher.find_all_bytes_into`, reusing `scratch` when `m` executes via the PikeVM
(lazy, multiline, mixed-anchor, runtime fallback, or Unicode `\B` / mixed unwrapped
`\b{start-half}` at ill-formed UTF-8 or mid-scalar left edges or unanchored retry/overflow
slow fallbacks).

<div class="ref-item" id="regex-Matcher-find_bytes_at" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-find_bytes_at">regex.Matcher.find_bytes_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L559" target="_blank" rel="noopener" title="regex.Matcher.find_bytes_at on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.find_bytes_at(m: Matcher, hay: [u8], from: u64) -> Option<Span>
```

Leftmost-longest valid UTF-8 match of `m` inside raw bytes `hay` starting at or after byte
`from`, preserving full anchor and word-boundary context before `from` (`^` stays pinned to
byte 0, `$` to `hay.len`, and `\b`/`\B` inspect bytes preceding `from`). Returns `None` when
`from > hay.len`; `from == hay.len` still matches empty anchors such as `$` or `\b`. In Unicode
mode, a `from` inside a valid multi-byte UTF-8 scalar advances to the next scalar boundary.

<div class="ref-item" id="regex-Matcher-find_bytes_at_scratch" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-find_bytes_at_scratch">regex.Matcher.find_bytes_at_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L607" target="_blank" rel="noopener" title="regex.Matcher.find_bytes_at_scratch on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.find_bytes_at_scratch(m: Matcher, hay: [u8], from: u64, mut scratch: Scratch) -> Option<Span>
```

Like `Matcher.find_bytes_at`, reusing `scratch` when `m` executes via the PikeVM.

<div class="ref-item" id="regex-Matcher-find_end" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-find_end">regex.Matcher.find_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L572" target="_blank" rel="noopener" title="regex.Matcher.find_end on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.find_end(m: Matcher, hay: [u8], from: u64 = 0) -> Option<u64>
```

Exclusive end offset of a valid match `lo..end` of `m` inside `hay` with
`from <= lo <= end <= hay.len()`, or `None` iff no match starts at or after `from` (including
`from > hay.len()`). Preserves anchor and word-boundary context and Unicode scalar-boundary
alignment of `from` like `Matcher.find_bytes_at`, without computing `lo`.

The returned `end` is not necessarily leftmost-longest or globally earliest-ending (for example,
`a+` on `"aaa"` may return `1` instead of `3`, and `abcd|bc` on `"abcd"` may return `3` or `4`).
It guarantees that no match starting at or after `from` ends strictly before `lo` (and no
non-empty match ends at or before `lo`), so for any non-empty pattern that cannot match a
delimiter byte such as `\n`, `end - 1` always lies inside the first matching record. Empty
matches may return `end == from` (including `0`), so callers must guard before computing `end - 1`.

<div class="ref-item" id="regex-Matcher-from_parsed" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-from_parsed">regex.Matcher.from_parsed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L274" target="_blank" rel="noopener" title="regex.Matcher.from_parsed on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.from_parsed(parsed: Parsed, options: CompileOptions) -> Matcher fails { Refused }
```

Compile an already-parsed `Parsed` tree to a `Matcher` without re-parsing.
Applies `options.word`, `options.budget`, `options.max_ops`, and `options.longest`; `options.unicode`,
`options.ucp`, and `options.dialect` are parse-time options and do not alter `parsed`. Whole-word compilation
(`word: true`) of a tree parsed against custom pinned `Unicode` tables in Unicode mode requires
`Matcher.compile_with_unicode`.

<div class="ref-item" id="regex-Matcher-has_fast_wide_class" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-has_fast_wide_class">regex.Matcher.has_fast_wide_class</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L166" target="_blank" rel="noopener" title="regex.Matcher.has_fast_wide_class on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.has_fast_wide_class(m: Matcher) -> bool
```

Whether all wide scalars share one DFA class, enabling the byte-scan fast path.

<div class="ref-item" id="regex-Matcher-has_flat_dfa" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-has_flat_dfa">regex.Matcher.has_flat_dfa</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L767" target="_blank" rel="noopener" title="regex.Matcher.has_flat_dfa on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.has_flat_dfa(m: Matcher) -> bool
```

Whether `is_match`/`find` can search a whole buffer with flat transitions or a counted edge.

<div class="ref-item" id="regex-Matcher-has_teddy" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-has_teddy">regex.Matcher.has_teddy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L772" target="_blank" rel="noopener" title="regex.Matcher.has_teddy on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.has_teddy(m: Matcher) -> bool
```

Whether `m` compiled a portable SIMD `Teddy` multi-literal prefilter (`2..=64` literals).

<div class="ref-item" id="regex-Matcher-is_anchored" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-is_anchored">regex.Matcher.is_anchored</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L162" target="_blank" rel="noopener" title="regex.Matcher.is_anchored on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.is_anchored(m: Matcher) -> bool
```

Whether a search may only match at the beginning of the input.

<div class="ref-item" id="regex-Matcher-is_match_bytes_at" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-is_match_bytes_at">regex.Matcher.is_match_bytes_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L469" target="_blank" rel="noopener" title="regex.Matcher.is_match_bytes_at on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.is_match_bytes_at(m: Matcher, hay: [u8], from: u64) -> bool
```

Whether `m`'s pattern matches any valid UTF-8 span inside the raw bytes `hay` starting at or
after byte `from`, preserving full anchor and word-boundary context before `from` (`^` stays
pinned to byte 0, `$` to `hay.len`, and `\b`/`\B` inspect bytes preceding `from`). Returns
`false` when `from > hay.len`.

<div class="ref-item" id="regex-Matcher-is_match_bytes_at_scratch" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-is_match_bytes_at_scratch">regex.Matcher.is_match_bytes_at_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L521" target="_blank" rel="noopener" title="regex.Matcher.is_match_bytes_at_scratch on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.is_match_bytes_at_scratch(m: Matcher, hay: [u8], from: u64, mut scratch: Scratch) -> bool
```

Like `Matcher.is_match_bytes_at`, reusing `scratch` and stopping at the first match
without recording capture groups (including on leftmost-longest PikeVM matchers). Twin-bearing
wide matchers still record the two whole-match slots inside each bounded fold-twin window.

<div class="ref-item" id="regex-Matcher-matches" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-matches">regex.Matcher.matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L229" target="_blank" rel="noopener" title="regex.Matcher.matches on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.matches(m: Matcher, s: str) -> bool
```

Whether all of `s` spells `m`'s pattern. Delegates to `matches_bytes`.

<div class="ref-item" id="regex-Matcher-next_candidate" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-next_candidate">regex.Matcher.next_candidate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/scan.blood#L672" target="_blank" rel="noopener" title="regex.Matcher.next_candidate on GitHub">pkg/regex/match/scan.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.next_candidate(m: Matcher, data: [u8], from: u64, to: u64) -> u64 requires from <= to && to <= data.len
```

Earliest byte offset in `from..to` that can belong to a match, using the same sound Teddy
and AST prefilters as the DFA. Any match starting inside `from..to` whose required byte sits
at or past `to` spans `to - 1`, so required-byte prefilters scan to `data.len` and report
`hit` when inside `from..to` or `to - 1` when at or past `to`; every match starting inside
`from..to` is answered below `to`, at or before one of its own bytes. The answer may be a false positive,
never a false negative. Line-oriented callers can verify only the records owning these candidates.

<div class="ref-item" id="regex-Matcher-op_count" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-op_count">regex.Matcher.op_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L158" target="_blank" rel="noopener" title="regex.Matcher.op_count on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.op_count(m: Matcher) -> u64
```

Number of compiled PikeVM instructions held by `m`.
May return `0` for counted-run patterns encoded without PikeVM ops;
callers budgeting match cost should use `std.num.max(1, m.op_count())`.

<div class="ref-item" id="regex-Matcher-prefilter" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-prefilter">regex.Matcher.prefilter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L170" target="_blank" rel="noopener" title="regex.Matcher.prefilter on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.prefilter(m: Matcher) -> Prefilter
```

The sound required-byte filter available to a caller driving its own scan.

<div class="ref-item" id="regex-Matcher-scratch" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-scratch">regex.Matcher.scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L402" target="_blank" rel="noopener" title="regex.Matcher.scratch on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.scratch(m: Matcher) -> Scratch
```

Reusable search scratch sized for `m` (empty when `m` does not route through the PikeVM).

<div class="ref-item" id="regex-Matcher-teddy_is_full" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-teddy_is_full">regex.Matcher.teddy_is_full</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L777" target="_blank" rel="noopener" title="regex.Matcher.teddy_is_full on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.teddy_is_full(m: Matcher) -> bool
```

Whether `m` is a pure multi-literal alternation served directly by `Teddy`.

<div class="ref-item" id="regex-Matcher-uses_pike" data-of="regex.Matcher"><a class="ref-name" href="#regex-Matcher-uses_pike">regex.Matcher.uses_pike</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L152" target="_blank" rel="noopener" title="regex.Matcher.uses_pike on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.Matcher.uses_pike(m: Matcher) -> bool
```

Whether `m` routes matching through the general Pike engine instead of a deterministic scan.

</div>

<div class="ref-item" id="regex-MatchLimitExceeded"><a class="ref-name" href="#regex-MatchLimitExceeded">regex.MatchLimitExceeded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L20" target="_blank" rel="noopener" title="regex.MatchLimitExceeded on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub struct regex.MatchLimitExceeded
```

Raised when one start offset of a backtracking `-P` match exceeds its step, instruction or
trail budget (`PCRE_STEP_BUDGET`, `PCRE_INSN_BUDGET`, `PCRE_MAX_TRAIL`).

<div class="ref-item" id="regex-MultiMatch"><a class="ref-name" href="#regex-MultiMatch">regex.MultiMatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L26" target="_blank" rel="noopener" title="regex.MultiMatch on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub struct regex.MultiMatch { pattern: u64, lo: u64, hi: u64 }
```

One multi-literal match: 0-based `pattern` index plus half-open byte span `[lo, hi)`.

<div class="ref-item" id="regex-Parsed"><a class="ref-name" href="#regex-Parsed">regex.Parsed</a><a class="ref-of" href="#of-regex-Parsed">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L9" target="_blank" rel="noopener" title="regex.Parsed on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub struct regex.Parsed
```

A pattern in the compiler's form: the tree `pat_tree` read, and the sets its atoms named.

<div class="ref-members" id="of-regex-Parsed">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="regex-Parsed-allows_line_mode" data-of="regex.Parsed"><a class="ref-name" href="#regex-Parsed-allows_line_mode">regex.Parsed.allows_line_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L260" target="_blank" rel="noopener" title="regex.Parsed.allows_line_mode on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.Parsed.allows_line_mode(parsed: Parsed, crlf: bool) -> bool
```

Whether `parsed` contains no line/text anchors (`^`/`$`/`\A`/`\z`), negative lookahead
(`Part.Not`), or `\n` (and `\r` when `crlf` is set), so `-U` matches line-by-line search.

<div class="ref-item" id="regex-Parsed-allows_whole_buf" data-of="regex.Parsed"><a class="ref-name" href="#regex-Parsed-allows_whole_buf">regex.Parsed.allows_whole_buf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L248" target="_blank" rel="noopener" title="regex.Parsed.allows_whole_buf on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.Parsed.allows_whole_buf(parsed: Parsed) -> bool
```

Whether `parsed` contains no anchors (`^`/`$`/`\A`/`\z`), word boundaries (`\b`/`\B`),
or single-symbol negative lookahead (`Part.Not`, `(?!X)`), so scanning across raw newlines
in a whole buffer yields the exact same matching lines as line-by-line matching.

<div class="ref-item" id="regex-Parsed-clear_lazy" data-of="regex.Parsed"><a class="ref-name" href="#regex-Parsed-clear_lazy">regex.Parsed.clear_lazy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L329" target="_blank" rel="noopener" title="regex.Parsed.clear_lazy on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.Parsed.clear_lazy(mut parsed: Parsed)
```

Clear `has_lazy` so `Matcher.from_parsed` may build a flat DFA for presence checks
(`is_match` / `matches`) instead of forcing PikeVM routing. The underlying `Part.Repeat` nodes
keep their `lazy` flag so `prog` preserves lazy spans in `pike_find_all_bytes_raw` and
`captures`; callers that rely on lazy `find` spans should leave `has_lazy` set.

<div class="ref-item" id="regex-Parsed-has_text_anchor" data-of="regex.Parsed"><a class="ref-name" href="#regex-Parsed-has_text_anchor">regex.Parsed.has_text_anchor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L315" target="_blank" rel="noopener" title="regex.Parsed.has_text_anchor on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.Parsed.has_text_anchor(parsed: Parsed) -> bool
```

Whether any part asserts the start or end of the whole input, rather than a line.

<div class="ref-item" id="regex-Parsed-info" data-of="regex.Parsed"><a class="ref-name" href="#regex-Parsed-info">regex.Parsed.info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L290" target="_blank" rel="noopener" title="regex.Parsed.info on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.Parsed.info(parsed: Parsed) -> PatternInfo
```

Structural properties derived directly from an already-parsed `Parsed` tree.

<div class="ref-item" id="regex-Parsed-lead_literals" data-of="regex.Parsed"><a class="ref-name" href="#regex-Parsed-lead_literals">regex.Parsed.lead_literals</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L362" target="_blank" rel="noopener" title="regex.Parsed.lead_literals on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.Parsed.lead_literals(parsed: Parsed, haystack: HaystackKind = .Any) -> Vec<RequiredLiteral>
```

Sound disjunction of leading literal prefixes (up to 64 non-empty entries, each at most
64 bytes) extracted from the already-folded `Parsed` AST. When non-empty, every
match in a haystack of domain `haystack` starts with at least one returned entry; returns `[]`
when no sound non-empty lead set exists (never emits `""`).

`fold: true` is an ASCII-case-insensitive candidate-prefilter over-approximation (for example,
`(?i:ab)C` yields `text: "abC", fold: true`). Under `.Any`, exact non-ASCII Unicode scalars are
kept exact without setting `fold` (so `(?i:ab)é` yields `"abé"` with `fold: true`), while multi-scalar Unicode fold
orbits stop the prefix. Under `.AsciiOnly`, each atom's set is intersected with `0..128` (so
`(?i)s` yields `"s"` and `[aé]` yields `"a"`), so callers must verify the haystack is pure
ASCII, not merely free of `ſ`/`K`; an empty ASCII intersection closes the prefix.

<div class="ref-item" id="regex-Parsed-node_cost" data-of="regex.Parsed"><a class="ref-name" href="#regex-Parsed-node_cost">regex.Parsed.node_cost</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L310" target="_blank" rel="noopener" title="regex.Parsed.node_cost on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.Parsed.node_cost(parsed: Parsed) -> u64
```

Saturating unrolled NFA/PikeVM node-cost estimate for `parsed` (without unrolling).

<div class="ref-item" id="regex-Parsed-required_literal_sets" data-of="regex.Parsed"><a class="ref-name" href="#regex-Parsed-required_literal_sets">regex.Parsed.required_literal_sets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L338" target="_blank" rel="noopener" title="regex.Parsed.required_literal_sets on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.Parsed.required_literal_sets(parsed: Parsed) -> Vec<Vec<str>>
```

Maximal mandatory contiguous exact-ASCII literal disjunctions (2..=8 unique non-empty arms,
each at least 3 bytes and up to `LITERAL_LIMIT` bytes, containing no newline, capped at 64 sets)
extracted directly from the parsed AST. Every match contains at least one arm from each
returned set; inline `(?i)` and character classes come from resolved scalar sets, so Unicode
fold orbits (`s`/`S`/`ſ`, `k`/`K`/`K`) and non-ASCII/raw-high-byte classes are excluded.

</div>

<div class="ref-item" id="regex-PatternInfo"><a class="ref-name" href="#regex-PatternInfo">regex.PatternInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L62" target="_blank" rel="noopener" title="regex.PatternInfo on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub struct regex.PatternInfo { has_upper_literal: bool, allows_ascii_fast: bool, can_match_newline: bool, lead_literals: std.Vec<str>, required_literals: std.Vec<RequiredLiteral>, anchored_start: bool, literal_newline_at: std.Option<u64>, literal_cr_at: std.Option<u64>, literal_nul_at: std.Option<u64>, literal_alts: std.Vec<str>, required_non_ascii_atom: bool, has_lookaround: bool, mixed_anchor: bool, has_lazy: bool, has_choice: bool, has_multiline: bool, captures: u64 }
```

AST properties of a parsed pattern, computed once from `Parsed` without re-lexing raw text.
The two `literal_*_at` offsets are the byte where the pattern spells that literal, so a caller
can refuse the same span `Refused` names; `literal_alts` is a choice of plain runs; and
`required_non_ascii_atom` is one mandatory atom holding no ASCII scalar at all. The facts come
from the tree's own flags, so a caller that case-folds the pattern asks `analyze_options`.

<div class="ref-item" id="regex-PcreBreaks"><a class="ref-name" href="#regex-PcreBreaks">regex.PcreBreaks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/scan.blood#L10" target="_blank" rel="noopener" title="regex.PcreBreaks on GitHub">pkg/regex/pcre/scan.blood ↗</a></div>

```blood sig
pub struct regex.PcreBreaks { nl: std.Option<u64>, cr: std.Option<u64> }
```

The first literal `\n` (10) and `\r` (13) a PCRE pattern spells outside negated classes and
`(?x)` whitespace/comments. `\Q...\E` is quoted text, `[...]` nests with set operators, and a
class range (`[\x0b-\x0f]`) names every scalar between its ends. `apps/bgrep` asks this for the
PCRE-only syntax `pkg/regex` refuses to parse, instead of re-reading pattern text itself.

<div class="ref-item" id="regex-PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher">regex.PcreMatcher</a><a class="ref-of" href="#of-regex-PcreMatcher">28 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L184" target="_blank" rel="noopener" title="regex.PcreMatcher on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub struct regex.PcreMatcher
```

Compiled bounded-backtracking PCRE matcher supporting lookarounds and backreferences.

<div class="ref-members" id="of-regex-PcreMatcher">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="regex-PcreMatcher-allows_line_mode" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-allows_line_mode">regex.PcreMatcher.allows_line_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L327" target="_blank" rel="noopener" title="regex.PcreMatcher.allows_line_mode on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.allows_line_mode(m: PcreMatcher, crlf: bool) -> bool
```

Whether `m` uses no line/text anchors, lookarounds, or backreferences and cannot match `\n`
(nor `\r` when `crlf` is set), so `-U` matches standard line-by-line search.

<div class="ref-item" id="regex-PcreMatcher-buf_candidate_is_start" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-buf_candidate_is_start">regex.PcreMatcher.buf_candidate_is_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/prefilter.blood#L442" target="_blank" rel="noopener" title="regex.PcreMatcher.buf_candidate_is_start on GitHub">pkg/regex/pcre/prefilter.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.buf_candidate_is_start(m: PcreMatcher) -> bool
```

Whether offsets returned by `find_buf_candidate` are exact sound match-start floors on their line.

<div class="ref-item" id="regex-PcreMatcher-buf_prefilter_needs_scratch" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-buf_prefilter_needs_scratch">regex.PcreMatcher.buf_prefilter_needs_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/prefilter.blood#L447" target="_blank" rel="noopener" title="regex.PcreMatcher.buf_prefilter_needs_scratch on GitHub">pkg/regex/pcre/prefilter.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.buf_prefilter_needs_scratch(m: PcreMatcher) -> bool
```

Whether the scanner uses scratch to try the last winning alternative first.

<div class="ref-item" id="regex-PcreMatcher-capture_index" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-capture_index">regex.PcreMatcher.capture_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L463" target="_blank" rel="noopener" title="regex.PcreMatcher.capture_index on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.capture_index(m: PcreMatcher, name: str) -> Option<u32>
```

1-based capture group index for `name`, or `None` if no capture group has that name.

<div class="ref-item" id="regex-PcreMatcher-capture_names" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-capture_names">regex.PcreMatcher.capture_names</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L458" target="_blank" rel="noopener" title="regex.PcreMatcher.capture_names on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.capture_names(m: PcreMatcher) -> [str]
```

Capture group names in 1-based open-paren order (`""` if unnamed; index `i` is group `i + 1`).

<div class="ref-item" id="regex-PcreMatcher-captures_at" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-captures_at">regex.PcreMatcher.captures_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L653" target="_blank" rel="noopener" title="regex.PcreMatcher.captures_at on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.captures_at(m: PcreMatcher, hay: [u8], at: u64) -> Option<Vec<Option<Span>>>
```

Leftmost-first match of `m` in `hay` at or after byte `at`, returning capture group spans
(`0` = full match, `1..=captures` = explicit groups).

<div class="ref-item" id="regex-PcreMatcher-captures_at_scratch" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-captures_at_scratch">regex.PcreMatcher.captures_at_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L593" target="_blank" rel="noopener" title="regex.PcreMatcher.captures_at_scratch on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.captures_at_scratch(m: PcreMatcher, hay: [u8], at: u64, mut sc: PcreScratch) -> Option<Vec<Option<Span>>>
```

Leftmost-first match of `m` in `hay` at or after byte `at`, reusing `sc` and returning
capture group spans (`0` = full match, `1..=captures` = explicit groups).

<div class="ref-item" id="regex-PcreMatcher-count_all" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-count_all">regex.PcreMatcher.count_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L540" target="_blank" rel="noopener" title="regex.PcreMatcher.count_all on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.count_all(m: PcreMatcher, hay: [u8], drop_eof_after_nl: bool) -> u64
```

Count non-overlapping matches. An empty match touching the last nonempty match
is suppressed; empty matches step by one byte to match `rg -P --count-matches`.

<div class="ref-item" id="regex-PcreMatcher-find" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-find">regex.PcreMatcher.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L483" target="_blank" rel="noopener" title="regex.PcreMatcher.find on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.find(m: PcreMatcher, hay: [u8]) -> Option<Span>
```

Leftmost-first match of `m` in `hay`.

<div class="ref-item" id="regex-PcreMatcher-find_at" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-find_at">regex.PcreMatcher.find_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L508" target="_blank" rel="noopener" title="regex.PcreMatcher.find_at on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.find_at(m: PcreMatcher, hay: [u8], at: u64) -> Option<Span>
```

Leftmost-first match at or after byte `at`. An empty match can land at the
requested byte even inside a scalar. \G always tests the original `at`.

<div class="ref-item" id="regex-PcreMatcher-find_at_scratch" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-find_at_scratch">regex.PcreMatcher.find_at_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L488" target="_blank" rel="noopener" title="regex.PcreMatcher.find_at_scratch on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.find_at_scratch(m: PcreMatcher, hay: [u8], at: u64, mut sc: PcreScratch) -> Option<Span>
```

Leftmost-first match of `m` in `hay` starting at or after byte `at`, reusing `sc`.

<div class="ref-item" id="regex-PcreMatcher-find_buf_candidate" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-find_buf_candidate">regex.PcreMatcher.find_buf_candidate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/prefilter.blood#L546" target="_blank" rel="noopener" title="regex.PcreMatcher.find_buf_candidate on GitHub">pkg/regex/pcre/prefilter.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.find_buf_candidate(m: PcreMatcher, data: [u8], from: u64, crlf: bool, mut sc: PcreScratch) -> u64
```

Earliest candidate byte offset `>= from` in `data` under `m`'s whole-buffer SIMD prefilter,
or `data.len` if no candidate exists.

<div class="ref-item" id="regex-PcreMatcher-find_buf_candidate_fast" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-find_buf_candidate_fast">regex.PcreMatcher.find_buf_candidate_fast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/prefilter.blood#L463" target="_blank" rel="noopener" title="regex.PcreMatcher.find_buf_candidate_fast on GitHub">pkg/regex/pcre/prefilter.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.find_buf_candidate_fast(m: PcreMatcher, data: [u8], from: u64, crlf: bool) -> u64
```

Scratch-free whole-buffer candidate scanner for `Lit1`, `Lit2`, and `StartSkip` prefilters
(avoids allocating `PcreScratch` on chunks containing zero prefilter hits).

<div class="ref-item" id="regex-PcreMatcher-has_buf_prefilter" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-has_buf_prefilter">regex.PcreMatcher.has_buf_prefilter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/prefilter.blood#L431" target="_blank" rel="noopener" title="regex.PcreMatcher.has_buf_prefilter on GitHub">pkg/regex/pcre/prefilter.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.has_buf_prefilter(m: PcreMatcher, crlf: bool) -> bool
```

Whether `m` has a sound whole-buffer SIMD prefilter valid under `crlf` mode.

<div class="ref-item" id="regex-PcreMatcher-has_multiline_match" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-has_multiline_match">regex.PcreMatcher.has_multiline_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L522" target="_blank" rel="noopener" title="regex.PcreMatcher.has_multiline_match on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.has_multiline_match(m: PcreMatcher, hay: [u8], drop_eof_after_nl: bool) -> bool
```

Whether `hay` contains at least one valid multiline match of `m` (ignoring a zero-width match
at `hay.len` when `drop_eof_after_nl` is set).

<div class="ref-item" id="regex-PcreMatcher-has_reset_start" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-has_reset_start">regex.PcreMatcher.has_reset_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L321" target="_blank" rel="noopener" title="regex.PcreMatcher.has_reset_start on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.has_reset_start(m: PcreMatcher) -> bool
```

Whether `m` contains a `\K` (`ResetStart`) match-start reset operator.

<div class="ref-item" id="regex-PcreMatcher-is_match" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-is_match">regex.PcreMatcher.is_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L474" target="_blank" rel="noopener" title="regex.PcreMatcher.is_match on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.is_match(m: PcreMatcher, hay: [u8]) -> bool
```

Whether `hay` contains a match of `m`.

<div class="ref-item" id="regex-PcreMatcher-line_passes_prefilter" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-line_passes_prefilter">regex.PcreMatcher.line_passes_prefilter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/prefilter.blood#L570" target="_blank" rel="noopener" title="regex.PcreMatcher.line_passes_prefilter on GitHub">pkg/regex/pcre/prefilter.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.line_passes_prefilter(m: PcreMatcher, line: [u8]) -> bool
```

Fast candidate-line check (minimum byte length + secondary required literal) before invoking VM.

<div class="ref-item" id="regex-PcreMatcher-min_line_bytes" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-min_line_bytes">regex.PcreMatcher.min_line_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/prefilter.blood#L426" target="_blank" rel="noopener" title="regex.PcreMatcher.min_line_bytes on GitHub">pkg/regex/pcre/prefilter.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.min_line_bytes(m: PcreMatcher) -> u64
```

Minimum line byte length required for `m` to match any single line.

<div class="ref-item" id="regex-PcreMatcher-scratch" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-scratch">regex.PcreMatcher.scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L381" target="_blank" rel="noopener" title="regex.PcreMatcher.scratch on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.scratch(m: PcreMatcher) -> PcreScratch
```

Allocate reusable VM scratch buffers sized for `m`. A later matcher can grow them.

<div class="ref-item" id="regex-PcreMatcher-try_captures_at" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-try_captures_at">regex.PcreMatcher.try_captures_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L635" target="_blank" rel="noopener" title="regex.PcreMatcher.try_captures_at on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.try_captures_at(m: PcreMatcher, hay: [u8], at: u64) -> Option<Vec<Option<Span>>> fails { MatchLimitExceeded }
```

Leftmost-first match of `m` in `hay` at or after byte `at`, failing on `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_captures_at_scratch" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-try_captures_at_scratch">regex.PcreMatcher.try_captures_at_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L626" target="_blank" rel="noopener" title="regex.PcreMatcher.try_captures_at_scratch on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.try_captures_at_scratch(m: PcreMatcher, hay: [u8], at: u64, mut sc: PcreScratch) -> Option<Vec<Option<Span>>> fails { MatchLimitExceeded }
```

Leftmost-first match of `m` in `hay` at or after byte `at`, reusing `sc` and failing on
`MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_count_all" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-try_count_all">regex.PcreMatcher.try_count_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L721" target="_blank" rel="noopener" title="regex.PcreMatcher.try_count_all on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.try_count_all(m: PcreMatcher, hay: [u8], drop_eof_after_nl: bool) -> u64 fails { MatchLimitExceeded }
```

Fallible `count_all` propagating `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_find" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-try_find">regex.PcreMatcher.try_find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L668" target="_blank" rel="noopener" title="regex.PcreMatcher.try_find on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.try_find(m: PcreMatcher, hay: [u8]) -> Option<Span> fails { MatchLimitExceeded }
```

Leftmost-first match of `m` in `hay`, failing explicitly on `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_find_at" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-try_find_at">regex.PcreMatcher.try_find_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L682" target="_blank" rel="noopener" title="regex.PcreMatcher.try_find_at on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.try_find_at(m: PcreMatcher, hay: [u8], at: u64) -> Option<Span> fails { MatchLimitExceeded }
```

Leftmost-first match of `m` in `hay` starting at or after byte `at`, failing on `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_find_at_scratch" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-try_find_at_scratch">regex.PcreMatcher.try_find_at_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L673" target="_blank" rel="noopener" title="regex.PcreMatcher.try_find_at_scratch on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.try_find_at_scratch(m: PcreMatcher, hay: [u8], at: u64, mut sc: PcreScratch) -> Option<Span> fails { MatchLimitExceeded }
```

Leftmost-first match of `m` in `hay` starting at or after byte `at`, reusing `sc` and failing on `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_has_multiline_match" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-try_has_multiline_match">regex.PcreMatcher.try_has_multiline_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L697" target="_blank" rel="noopener" title="regex.PcreMatcher.try_has_multiline_match on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.try_has_multiline_match(m: PcreMatcher, hay: [u8], drop_eof_after_nl: bool) -> bool fails { MatchLimitExceeded }
```

Fallible `has_multiline_match` propagating `MatchLimitExceeded`.

<div class="ref-item" id="regex-PcreMatcher-try_is_match" data-of="regex.PcreMatcher"><a class="ref-name" href="#regex-PcreMatcher-try_is_match">regex.PcreMatcher.try_is_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L658" target="_blank" rel="noopener" title="regex.PcreMatcher.try_is_match on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreMatcher.try_is_match(m: PcreMatcher, hay: [u8]) -> bool fails { MatchLimitExceeded }
```

Whether `hay` contains a match of `m`, failing explicitly on `MatchLimitExceeded`.

</div>

<div class="ref-item" id="regex-PcreOptions"><a class="ref-name" href="#regex-PcreOptions">regex.PcreOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L278" target="_blank" rel="noopener" title="regex.PcreOptions on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub struct regex.PcreOptions { case_insensitive: bool, multi_line: bool, dot_all: bool, crlf: bool, need_captures: bool, script_extensions: bool }
```

Compile-time flags for `compile_pcre_with`.

- `script_extensions: bool`: Read bare script properties (such as `\p{Greek}`) as `Script_Extensions` (PCRE2) when `true`, or `Script` (Oniguruma/jq) when `false`. Explicit `sc=` and `scx=` prefixes are unaffected.

<div class="ref-item" id="regex-PcreScratch"><a class="ref-name" href="#regex-PcreScratch">regex.PcreScratch</a><a class="ref-of" href="#of-regex-PcreScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L212" target="_blank" rel="noopener" title="regex.PcreScratch on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub struct regex.PcreScratch
```

Reusable VM scratch buffers for zero-allocation repeated `PcreMatcher` searches.

<div class="ref-members" id="of-regex-PcreScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="regex-PcreScratch-budget_exceeded" data-of="regex.PcreScratch"><a class="ref-name" href="#regex-PcreScratch-budget_exceeded">regex.PcreScratch.budget_exceeded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L241" target="_blank" rel="noopener" title="regex.PcreScratch.budget_exceeded on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.PcreScratch.budget_exceeded(sc: PcreScratch) -> bool
```

Whether the most recent search using `sc` hit a work budget (`MatchLimitExceeded`): one start
offset's step, instruction or trail budget, or the search-wide ceiling across all of them.

</div>

<div class="ref-item" id="regex-Pike"><a class="ref-name" href="#regex-Pike">regex.Pike</a><a class="ref-of" href="#of-regex-Pike">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L181" target="_blank" rel="noopener" title="regex.Pike on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub struct regex.Pike
```

Standalone linear-time `O(m * n)` PikeVM engine bundled with its scalar `Alphabet`.

<div class="ref-members" id="of-regex-Pike">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="regex-Pike-work" data-of="regex.Pike"><a class="ref-name" href="#regex-Pike-work">regex.Pike.work</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L319" target="_blank" rel="noopener" title="regex.Pike.work on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.Pike.work(p: Pike) -> PikeWork
```

Allocate reusable `PikeWork` scratch space for `p` (zero allocations on warm reuse).

</div>

<div class="ref-item" id="regex-PikeWork"><a class="ref-name" href="#regex-PikeWork">regex.PikeWork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L187" target="_blank" rel="noopener" title="regex.PikeWork on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub struct regex.PikeWork
```

Reusable scratch buffers for zero-allocation warm PikeVM execution.

<div class="ref-item" id="regex-Refused"><a class="ref-name" href="#regex-Refused">regex.Refused</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse/sets.blood#L61" target="_blank" rel="noopener" title="regex.Refused on GitHub">pkg/regex/parse/sets.blood ↗</a></div>

```blood sig
pub struct regex.Refused { from: u64, to: u64, why: str }
```

A pattern the subset cannot compile: the bytes of its text, and why. `pattern` fails with
this, so the `const` that reads it with `?` reports it under the text those bytes spell.

<div class="ref-item" id="regex-ReqByte"><a class="ref-name" href="#regex-ReqByte">regex.ReqByte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/prefilter.blood#L54" target="_blank" rel="noopener" title="regex.ReqByte on GitHub">pkg/regex/prefilter.blood ↗</a></div>

```blood sig
pub struct regex.ReqByte { b: u8, fold: bool, min_before: u64, min_after: u64, prev: ByteMask, next: ByteMask }
```

One ASCII byte required inside every match. When `fold` is true, `b` is lowercase `'a'..'z'`
and `(x | 32u8) == b` matches exactly `{b, b - 32u8}` across all 256 byte values. `prev` and
`next` over-approximate the adjacent bytes when `min_before > 0` and `min_after > 0`.

<div class="ref-item" id="regex-RequiredLiteral"><a class="ref-name" href="#regex-RequiredLiteral">regex.RequiredLiteral</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L52" target="_blank" rel="noopener" title="regex.RequiredLiteral on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub struct regex.RequiredLiteral { text: str, fold: bool }
```

One sound literal prefilter entry (exact when `!fold`, or an ASCII-case-insensitive
over-approximation when `fold`, leaving any non-ASCII bytes exact). Extracted strictly from
`Parsed` after escapes and inline `(?i)` flags are lowered into scalar sets.
`PatternInfo.required_literals` and `Parsed.lead_literals(.Any)` never treat Unicode fold
orbits (`s`/`S`/`ſ`, `k`/`K`/`K`) as ASCII-folded pairs (`lead_literals(.Any)` may keep exact
non-ASCII Unicode scalars); `Parsed.lead_literals(.AsciiOnly)` restricts sets to `0..128` and is
sound only on pure-ASCII haystacks.

<div class="ref-item" id="regex-Run"><a class="ref-name" href="#regex-Run">regex.Run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L642" target="_blank" rel="noopener" title="regex.Run on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub struct regex.Run { lo: u64, hi: u64 }
```

<div class="ref-item" id="regex-Scanner"><a class="ref-name" href="#regex-Scanner">regex.Scanner</a><a class="ref-of" href="#of-regex-Scanner">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L651" target="_blank" rel="noopener" title="regex.Scanner on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub struct regex.Scanner
```

<div class="ref-members" id="of-regex-Scanner">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="regex-Scanner-empty" data-of="regex.Scanner"><a class="ref-name" href="#regex-Scanner-empty">regex.Scanner.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L665" target="_blank" rel="noopener" title="regex.Scanner.empty on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub fn regex.Scanner.empty() -> Scanner
```

A valid inert `Scanner` with two states and no accepting transitions. `end` stops at the
starting offset for ASCII, EOF, and valid wide scalars (or `d.len` on invalid UTF-8);
`end_open` returns `Cut.Pending` only at EOF or an incomplete valid UTF-8 prefix.

<div class="ref-item" id="regex-Scanner-from_tables" data-of="regex.Scanner"><a class="ref-name" href="#regex-Scanner-from_tables">regex.Scanner.from_tables</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L680" target="_blank" rel="noopener" title="regex.Scanner.from_tables on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub fn regex.Scanner.from_tables(first: [u16; 128], eof: u64, move edges: buf<Edge>, move pages: buf<u16>, move cells: buf<u8>, move runs: buf<Run>) -> Option<Scanner>
```

Construct a `Scanner` from serialized tables after validating every cross-table index, row
alignment, class bound, and SWAR run invariant needed so `end` and `end_open` never trap.

</div>

<div class="ref-item" id="regex-Scratch"><a class="ref-name" href="#regex-Scratch">regex.Scratch</a><a class="ref-of" href="#of-regex-Scratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L350" target="_blank" rel="noopener" title="regex.Scratch on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub struct regex.Scratch
```

Reusable search scratch for `Matcher` paths that invoke the PikeVM (lazy, multiline,
mixed-anchor, runtime-fallback matchers, Unicode `\B` or mixed unwrapped `\b{start-half}` at
ill-formed UTF-8 or mid-scalar left edges or unanchored retry/overflow slow fallbacks, and
twin-bearing `(?i)` wide matchers when U+017F
or U+212A is present). Flat-DFA, counted-run, Teddy, and twin-free Aho-Corasick searches
allocate nothing internally and can call `Matcher.find_all_bytes_into` directly.

<div class="ref-members" id="of-regex-Scratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="regex-Scratch-new" data-of="regex.Scratch"><a class="ref-name" href="#regex-Scratch-new">regex.Scratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L397" target="_blank" rel="noopener" title="regex.Scratch.new on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.Scratch.new() -> Scratch
```

Empty reusable search scratch (zero heap allocations; grows lazily on the first PikeVM search).

</div>

<div class="ref-item" id="regex-Span"><a class="ref-name" href="#regex-Span">regex.Span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L342" target="_blank" rel="noopener" title="regex.Span on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub struct regex.Span { lo: u64, hi: u64 }
```

A half-open byte span: the text from `lo` up to `hi`.

<div class="ref-item" id="regex-Table"><a class="ref-name" href="#regex-Table">regex.Table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L242" target="_blank" rel="noopener" title="regex.Table on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub struct regex.Table { states: u64, stride: u64, columns: buf<u8>, edges: buf<u16> }
```

Mealy scanner. State 0 is dead, 1 starts a piece. `columns` maps input classes
(including EOF) to compressed columns. An edge is `next * 2 + save_end_before_symbol`.

<div class="ref-item" id="regex-Teddy"><a class="ref-name" href="#regex-Teddy">regex.Teddy</a><a class="ref-of" href="#of-regex-Teddy">16 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L60" target="_blank" rel="noopener" title="regex.Teddy on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub struct regex.Teddy
```

Compiled portable SIMD multi-literal matcher (`2..=64` non-empty byte literals).
Uses 8-bucket Slim tables for `2..=8` literals and 16-bucket dual-bank Fat tables for `9..=64`
literals, backed by a flat byte slab and first-byte CSR verification table.

<div class="ref-members" id="of-regex-Teddy">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="regex-Teddy-find" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-find">regex.Teddy.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L172" target="_blank" rel="noopener" title="regex.Teddy.find on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.find(t: Teddy, haystack: [u8]) -> Option<MultiMatch>
```

Earliest leftmost-first match in `haystack`.

<div class="ref-item" id="regex-Teddy-find_all" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-find_all">regex.Teddy.find_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L220" target="_blank" rel="noopener" title="regex.Teddy.find_all on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.find_all(t: Teddy, haystack: [u8]) -> Vec<MultiMatch>
```

Every non-overlapping leftmost-first match of `t` in `haystack`, in order.

<div class="ref-item" id="regex-Teddy-find_all_longest" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-find_all_longest">regex.Teddy.find_all_longest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L225" target="_blank" rel="noopener" title="regex.Teddy.find_all_longest on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.find_all_longest(t: Teddy, haystack: [u8]) -> Vec<MultiMatch>
```

Every non-overlapping leftmost-longest match of `t` in `haystack`, in order.

<div class="ref-item" id="regex-Teddy-find_at" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-find_at">regex.Teddy.find_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L177" target="_blank" rel="noopener" title="regex.Teddy.find_at on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.find_at(t: Teddy, haystack: [u8], from: u64) -> Option<MultiMatch>
```

Earliest leftmost-first match in `haystack` starting at or after byte `from`.

<div class="ref-item" id="regex-Teddy-find_candidate_at" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-find_candidate_at">regex.Teddy.find_candidate_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L193" target="_blank" rel="noopener" title="regex.Teddy.find_candidate_at on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.find_candidate_at(t: Teddy, haystack: [u8], from: u64) -> u64
```

Earliest byte offset `>= from` in `haystack` where any literal in `t` starts, or `haystack.len`.

<div class="ref-item" id="regex-Teddy-find_longest_at" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-find_longest_at">regex.Teddy.find_longest_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L182" target="_blank" rel="noopener" title="regex.Teddy.find_longest_at on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.find_longest_at(t: Teddy, haystack: [u8], from: u64) -> Option<MultiMatch>
```

Earliest leftmost-longest match in `haystack` starting at or after byte `from`.

<div class="ref-item" id="regex-Teddy-find_with_kind" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-find_with_kind">regex.Teddy.find_with_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L187" target="_blank" rel="noopener" title="regex.Teddy.find_with_kind on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.find_with_kind(t: Teddy, haystack: [u8], from: u64, kind: MatchKind) -> Option<MultiMatch>
```

Earliest match in `haystack` starting at or after byte `from` using `kind` tie-breaking.

<div class="ref-item" id="regex-Teddy-from_bytes" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-from_bytes">regex.Teddy.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L121" target="_blank" rel="noopener" title="regex.Teddy.from_bytes on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.from_bytes(needles: [std.bytes.Bytes], ascii_case_insensitive: bool) -> Option<Teddy>
```

Build a `Teddy` multi-literal matcher from `2..=64` non-empty raw byte buffers (`0x00..0xFF`).

<div class="ref-item" id="regex-Teddy-from_strs" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-from_strs">regex.Teddy.from_strs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L116" target="_blank" rel="noopener" title="regex.Teddy.from_strs on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.from_strs(needles: [str], ascii_case_insensitive: bool) -> Option<Teddy>
```

Build a `Teddy` multi-literal matcher from `2..=64` non-empty UTF-8 strings.
Returns `None` if `needles.len` is outside `2..=64`, any needle is empty, or total bytes exceed `u32.MAX`.

<div class="ref-item" id="regex-Teddy-from_vecs" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-from_vecs">regex.Teddy.from_vecs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L126" target="_blank" rel="noopener" title="regex.Teddy.from_vecs on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.from_vecs(needles: Vec<Vec<u8>>, ascii_case_insensitive: bool) -> Option<Teddy>
```

Build a `Teddy` multi-literal matcher from `2..=64` non-empty byte vectors (matches `bgrep`).

<div class="ref-item" id="regex-Teddy-is_fat" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-is_fat">regex.Teddy.is_fat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L137" target="_blank" rel="noopener" title="regex.Teddy.is_fat on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.is_fat(t: Teddy) -> bool
```

Whether `t` uses 16-bucket dual-bank `FatTeddy` (`true` for `9..=64` literals) vs `SlimTeddy`.

<div class="ref-item" id="regex-Teddy-is_folded" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-is_folded">regex.Teddy.is_folded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L140" target="_blank" rel="noopener" title="regex.Teddy.is_folded on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.is_folded(t: Teddy) -> bool
```

Whether `t` matches ASCII letters case-insensitively.

<div class="ref-item" id="regex-Teddy-is_match" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-is_match">regex.Teddy.is_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L167" target="_blank" rel="noopener" title="regex.Teddy.is_match on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.is_match(t: Teddy, haystack: [u8]) -> bool
```

Whether any literal in `t` appears anywhere in `haystack`.

<div class="ref-item" id="regex-Teddy-len" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-len">regex.Teddy.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L131" target="_blank" rel="noopener" title="regex.Teddy.len on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.len(t: Teddy) -> u64
```

Number of literals stored in `t` (`2..=64`).

<div class="ref-item" id="regex-Teddy-matches_whole" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-matches_whole">regex.Teddy.matches_whole</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L144" target="_blank" rel="noopener" title="regex.Teddy.matches_whole on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.matches_whole(t: Teddy, haystack: [u8]) -> bool
```

Whether any literal in `t` equals the entire `haystack`.

<div class="ref-item" id="regex-Teddy-min_len" data-of="regex.Teddy"><a class="ref-name" href="#regex-Teddy-min_len">regex.Teddy.min_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L134" target="_blank" rel="noopener" title="regex.Teddy.min_len on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub fn regex.Teddy.min_len(t: Teddy) -> u64
```

Minimum literal byte length (`>= 1`).

</div>

<div class="ref-item" id="regex-ucd-Fold"><a class="ref-name" href="#regex-ucd-Fold">regex.ucd.Fold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.Fold on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub struct regex.ucd.Fold { plain: u64, folded: u64 }
```

One `CaseFolding.txt` simple mapping: `plain` and `folded` are one letter in either case, and
`folded` is the lowercase form both fold to.

<div class="ref-item" id="regex-ucd-Range"><a class="ref-name" href="#regex-ucd-Range">regex.ucd.Range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.Range on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub struct regex.ucd.Range { lo: u64, hi: u64, property: str }
```

<div class="ref-item" id="regex-Unicode"><a class="ref-name" href="#regex-Unicode">regex.Unicode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse/sets.blood#L52" target="_blank" rel="noopener" title="regex.Unicode on GitHub">pkg/regex/parse/sets.blood ↗</a></div>

```blood sig
pub struct regex.Unicode { general: buf<u8>, properties: buf<u8>, folding: buf<u8> }
```

The pinned Unicode files a pattern's atoms resolve against: `DerivedGeneralCategory.txt` for
`\p{..}`, `PropList.txt` for `\s`, and `CaseFolding.txt` for `(?i:)`. The caller pins the
version, so the same text against the same files is the same scanner everywhere.


## Enums

<div class="ref-item" id="regex-BudgetMode"><a class="ref-name" href="#regex-BudgetMode">regex.BudgetMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse/sets.blood#L232" target="_blank" rel="noopener" title="regex.BudgetMode on GitHub">pkg/regex/parse/sets.blood ↗</a></div>

```blood sig
pub enum regex.BudgetMode { ConstBounded, Runtime }
```

Whether parsing and DFA compilation enforce `const`-refinement ceilings or runtime search caps.

<div class="ref-item" id="regex-Cut"><a class="ref-name" href="#regex-Cut">regex.Cut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L660" target="_blank" rel="noopener" title="regex.Cut on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub enum regex.Cut { At { end: u64 }, Pending }
```

<div class="ref-item" id="regex-Dialect"><a class="ref-name" href="#regex-Dialect">regex.Dialect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L182" target="_blank" rel="noopener" title="regex.Dialect on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub enum regex.Dialect { Default, PosixEre, PosixBre }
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

<div class="ref-item" id="regex-HaystackKind"><a class="ref-name" href="#regex-HaystackKind">regex.HaystackKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L344" target="_blank" rel="noopener" title="regex.HaystackKind on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub enum regex.HaystackKind { Any, AsciiOnly }
```

Haystack byte domain assumed when extracting sound literal prefilters.

- `Any`: Sound on any UTF-8 or raw-byte haystack; never folds Unicode orbits (`s`/`ſ`, `k`/`K`).
- `AsciiOnly`: Sound only on pure-ASCII (`0..128`) haystacks; restricts already-folded sets to ASCII.

<div class="ref-item" id="regex-MatchKind"><a class="ref-name" href="#regex-MatchKind">regex.MatchKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood#L17" target="_blank" rel="noopener" title="regex.MatchKind on GitHub">pkg/regex/teddy.blood ↗</a></div>

```blood sig
pub enum regex.MatchKind { LeftmostFirst, LeftmostLongest }
```

Tie-breaking semantics when multiple literals match at the same earliest start offset.

- `LeftmostFirst`: Return the matching pattern with the smallest 0-based index (standard NFA / `bgrep` / `Pike`).
- `LeftmostLongest`: Return the longest matching pattern, breaking ties by smallest 0-based index (`Matcher`).

<div class="ref-item" id="regex-Prefilter"><a class="ref-name" href="#regex-Prefilter">regex.Prefilter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/prefilter.blood#L65" target="_blank" rel="noopener" title="regex.Prefilter on GitHub">pkg/regex/prefilter.blood ↗</a></div>

```blood sig
pub enum regex.Prefilter { None, Byte { anchor: ReqByte, has_after: bool, after_b: u8, after_fold: bool, after_gap: u64 }, Pair { first: ReqByte, b2: u8, fold2: bool, gap: u64, min_after2: u64, prev2: ByteMask, next2: ByteMask } }
```

A sound required-byte prefilter for an unanchored or anchored line search.

- `Byte { anchor: ReqByte, has_after: bool, after_b: u8, after_fold: bool, after_gap: u64 }`: One required byte, plus an optional second required byte guaranteed to sit at least `after_gap` bytes later in the same match.
- `Pair { first: ReqByte, b2: u8, fold2: bool, gap: u64, min_after2: u64, prev2: ByteMask, next2: ByteMask }`: Two required bytes separated by an exact fixed distance `gap` (`1..=64`).


## Functions

<div class="ref-item" id="regex-aho_build"><a class="ref-name" href="#regex-aho_build">regex.aho_build</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/aho.blood" target="_blank" rel="noopener" title="regex.aho_build on GitHub">pkg/regex/aho.blood ↗</a></div>

```blood sig
pub fn regex.aho_build(needles: Vec<str>) -> Option<AhoCorasick>
```

Build an automaton over `needles` in alternation order, or `None` for a degenerate set (fewer
than two arms, an empty arm, or more trie nodes than 30-bit node ids can name).

<div class="ref-item" id="regex-aho_build_fold"><a class="ref-name" href="#regex-aho_build_fold">regex.aho_build_fold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/aho.blood" target="_blank" rel="noopener" title="regex.aho_build_fold on GitHub">pkg/regex/aho.blood ↗</a></div>

```blood sig
pub fn regex.aho_build_fold(needles: Vec<str>, fold: bool) -> Option<AhoCorasick>
```

Build an automaton over `needles` in alternation order, ASCII-lowercasing both sides when
`fold` is set (simple ASCII case folding, exactly `bgrep`'s literal fold).

<div class="ref-item" id="regex-analyze"><a class="ref-name" href="#regex-analyze">regex.analyze</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L267" target="_blank" rel="noopener" title="regex.analyze on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.analyze(pattern: str) -> PatternInfo fails { Refused }
```

Parse `pattern` against builtin UCD 16.0.0 and return its structural `PatternInfo`.

<div class="ref-item" id="regex-analyze_options"><a class="ref-name" href="#regex-analyze_options">regex.analyze_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L275" target="_blank" rel="noopener" title="regex.analyze_options on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.analyze_options(pattern: str, fold: bool) -> PatternInfo fails { Refused }
```

Parse `pattern` with runtime budgets and derive `PatternInfo` from the folded tree when
`fold` is on. Folding is a parse-time rewrite (`ſ` closes over `s`/`S`, `K` over
`k`/`K`), so a structural fact read from the unfolded tree would disagree with the matcher.
The fold starts as the parser's own flag rather than a `"(?i)"` prefix, so every reported
offset (`literal_newline_at`, a refusal's `from`/`to`) still indexes `pattern` and the
byte budget counts the caller's own bytes.

<div class="ref-item" id="regex-analyze_runtime"><a class="ref-name" href="#regex-analyze_runtime">regex.analyze_runtime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L264" target="_blank" rel="noopener" title="regex.analyze_runtime on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.analyze_runtime(pattern: str) -> PatternInfo fails { Refused }
```

Parse `pattern` with runtime search budgets and return its structural `PatternInfo`.

<div class="ref-item" id="regex-ascii"><a class="ref-name" href="#regex-ascii">regex.ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L1157" target="_blank" rel="noopener" title="regex.ascii on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.ascii() -> Unicode
```

Pinned rows for ASCII alone: `A-Z` is `Lu`, `a-z` is `Ll`, `0-9` is `Nd`, tab to carriage
return and space are `White_Space`, and `A-Z` fold to `a-z`. So `\s`, `\d`, `\p{L}` and `(?i:)`
work over ASCII and match no other scalar; pin the UCD files for the rest.

<div class="ref-item" id="regex-captures"><a class="ref-name" href="#regex-captures">regex.captures</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L392" target="_blank" rel="noopener" title="regex.captures on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.captures(p: Pike, mut w: PikeWork, s: str) -> Option<Captures>
```

First leftmost-first match of `p` in `s`, returning all capture group spans.

<div class="ref-item" id="regex-captures_all_bytes"><a class="ref-name" href="#regex-captures_all_bytes">regex.captures_all_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L410" target="_blank" rel="noopener" title="regex.captures_all_bytes on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.captures_all_bytes(p: Pike, mut w: PikeWork, d: [u8]) -> buf<Captures>
```

Every non-overlapping leftmost-first match of `p` in raw bytes `d`, returning captures.

<div class="ref-item" id="regex-captures_bytes"><a class="ref-name" href="#regex-captures_bytes">regex.captures_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L397" target="_blank" rel="noopener" title="regex.captures_bytes on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.captures_bytes(p: Pike, mut w: PikeWork, d: [u8], from: u64) -> Option<Captures>
```

First leftmost-first match of `p` in raw bytes `d` at or after `from`, returning captures.

<div class="ref-item" id="regex-captures_bytes_span"><a class="ref-name" href="#regex-captures_bytes_span">regex.captures_bytes_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L405" target="_blank" rel="noopener" title="regex.captures_bytes_span on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.captures_bytes_span(p: Pike, mut w: PikeWork, d: [u8], span: Span) -> Option<Captures>
```

Leftmost-first captures of `p` matching the exact half-open byte `span` in `d`,
evaluating anchors and word boundaries against the full `d`. Returns `.None` when
`span.lo > span.hi`, `span.hi > d.len()`, `span` splits a UTF-8 scalar in scalar mode,
or `p` does not match `span.lo..span.hi`.

<div class="ref-item" id="regex-compile_pcre"><a class="ref-name" href="#regex-compile_pcre">regex.compile_pcre</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L293" target="_blank" rel="noopener" title="regex.compile_pcre on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.compile_pcre(pattern: str) -> PcreMatcher fails { Refused }
```

Compile `pattern` with default flags (`case_insensitive = false`, `multi_line = false`, `dot_all = false`).
Runs the separate byte-oriented PCRE engine (e.g. `a(?!b)` accepts an ill-formed byte like
`b"a\xff"`, intentionally differing from strict Unicode-mode `Matcher` and `Pike`).

<div class="ref-item" id="regex-compile_pcre_with"><a class="ref-name" href="#regex-compile_pcre_with">regex.compile_pcre_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood#L298" target="_blank" rel="noopener" title="regex.compile_pcre_with on GitHub">pkg/regex/pcre.blood ↗</a></div>

```blood sig
pub fn regex.compile_pcre_with(pattern: str, opts: PcreOptions) -> PcreMatcher fails { Refused }
```

Compile `pattern` with explicit case-insensitivity, multiline `^`/`$`, dot-matches-newline, and CRLF flags.

<div class="ref-item" id="regex-end"><a class="ref-name" href="#regex-end">regex.end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L905" target="_blank" rel="noopener" title="regex.end on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub fn regex.end(s: Scanner, d: [u8], i: u64) -> u64
```

`i` past the buffer is no position in it: the piece ends at `d.len`.

<div class="ref-item" id="regex-end_open"><a class="ref-name" href="#regex-end_open">regex.end_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L917" target="_blank" rel="noopener" title="regex.end_open on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub fn regex.end_open(s: Scanner, d: [u8], i: u64) -> Cut
```

A definitively known piece end, or `Pending` if the decision requires unseen
input (including the tail of a partially received UTF-8 scalar). A complete but ill-formed
scalar is no such case, and neither is an incomplete one no later byte could repair: both end
the piece, as `end` does, instead of waiting for bytes that could never arrive.

<div class="ref-item" id="regex-expand_template"><a class="ref-name" href="#regex-expand_template">regex.expand_template</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike/template.blood#L71" target="_blank" rel="noopener" title="regex.expand_template on GitHub">pkg/regex/pike/template.blood ↗</a></div>

```blood sig
pub fn regex.expand_template(tpl: str, hay: [u8], caps: Captures) -> std.bytes.Bytes
```

Expand replacement template `tpl` into a fresh `Bytes` (`$$`, `$0`, `$1`, `$name`, `${...}`).
Leaves unclosed `${` literal and expands unmatched or unknown groups to empty string.

<div class="ref-item" id="regex-expand_template_into"><a class="ref-name" href="#regex-expand_template_into">regex.expand_template_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike/template.blood#L79" target="_blank" rel="noopener" title="regex.expand_template_into on GitHub">pkg/regex/pike/template.blood ↗</a></div>

```blood sig
pub fn regex.expand_template_into(tpl: str, hay: [u8], caps: Captures, mut out: std.bytes.Bytes)
```

Append expanded replacement template `tpl` to `out` (`$$`, `$0`, `$1`, `$name`, `${...}`).

<div class="ref-item" id="regex-fast_icase_find_from"><a class="ref-name" href="#regex-fast_icase_find_from">regex.fast_icase_find_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L495" target="_blank" rel="noopener" title="regex.fast_icase_find_from on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_icase_find_from(src: [u8], from: u64, starts: u64, needle: [u8], ip: FastIcasePair) -> u64
```

Finds the first ASCII case-insensitive occurrence of `needle` starting in `from..starts` inside
`src` using precomputed `ip`. Returns `starts` when absent or when inputs are out of range.

<div class="ref-item" id="regex-fast_icase_pair_from"><a class="ref-name" href="#regex-fast_icase_pair_from">regex.fast_icase_pair_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L398" target="_blank" rel="noopener" title="regex.fast_icase_pair_from on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_icase_pair_from(needle: [u8], k1: u64, k2: u64, c1: u8, m1: u8, c2: u8, m2: u8) -> FastIcasePair
```

Builds a `FastIcasePair` from preselected filter offsets `(k1, k2)`, folded bytes `(c1, c2)`,
and ASCII fold masks `(m1, m2)`. Accepts both lowercase and mixed-case `needle` bytes.

<div class="ref-item" id="regex-fast_icase_pair_new"><a class="ref-name" href="#regex-fast_icase_pair_new">regex.fast_icase_pair_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L416" target="_blank" rel="noopener" title="regex.fast_icase_pair_new on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_icase_pair_new(needle: [u8]) -> FastIcasePair
```

Builds a `FastIcasePair` by choosing rare filter offsets over `needle` (lowercased up to 64B).

<div class="ref-item" id="regex-fast_icase_verify"><a class="ref-name" href="#regex-fast_icase_verify">regex.fast_icase_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L477" target="_blank" rel="noopener" title="regex.fast_icase_verify on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_icase_verify(src: [u8], cand: u64, needle: [u8], ip: FastIcasePair) -> bool
```

Verifies a full ASCII case-insensitive `needle` match at `cand` after the filtered pair bytes
`(ip.c1, ip.c2)` already matched at `(ip.k1, ip.k2)`.

<div class="ref-item" id="regex-fast_lit_find_from"><a class="ref-name" href="#regex-fast_lit_find_from">regex.fast_lit_find_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L210" target="_blank" rel="noopener" title="regex.fast_lit_find_from on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_lit_find_from(src: [u8], from: u64, starts: u64, needle: [u8], lp: FastLitPair) -> u64
```

Finds the first exact occurrence of `needle` starting in `from..starts` inside `src` using
precomputed `lp` (with rarest-byte-first 128B scan and 256B skip loop). Returns `starts` when
absent or when `needle` is empty / `starts` exceeds valid start positions.

<div class="ref-item" id="regex-fast_lit_pair_from"><a class="ref-name" href="#regex-fast_lit_pair_from">regex.fast_lit_pair_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L91" target="_blank" rel="noopener" title="regex.fast_lit_pair_from on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_lit_pair_from(needle: [u8], k1: u64, k2: u64, c1: u8, c2: u8) -> FastLitPair
```

Builds a `FastLitPair` from preselected filter offsets `(k1, k2)` and bytes `(c1, c2)`.

<div class="ref-item" id="regex-fast_lit_pair_new"><a class="ref-name" href="#regex-fast_lit_pair_new">regex.fast_lit_pair_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L107" target="_blank" rel="noopener" title="regex.fast_lit_pair_new on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_lit_pair_new(needle: [u8]) -> FastLitPair
```

Builds a `FastLitPair` by choosing rare filter offsets via `std.bytes.find_pair_offsets`.

<div class="ref-item" id="regex-fast_lit_repl_from"><a class="ref-name" href="#regex-fast_lit_repl_from">regex.fast_lit_repl_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L158" target="_blank" rel="noopener" title="regex.fast_lit_repl_from on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_lit_repl_from(repl: [u8], m: u64) -> FastLitRepl requires repl.len >= m
```

Pre-loads the first and trailing overlapped words of `repl` for in-place writes.
Traps with `requires_violation` when `repl.len < m`.

<div class="ref-item" id="regex-fast_lit_replace_inplace"><a class="ref-name" href="#regex-fast_lit_replace_inplace">regex.fast_lit_replace_inplace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L307" target="_blank" rel="noopener" title="regex.fast_lit_replace_inplace on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_lit_replace_inplace(mut dst: [u8], starts: u64, hit: u64, needle: [u8], repl: [u8], lp: FastLitPair) -> (u64, u64)
```

Equal-length non-overlapping literal replacement in place for matches starting before `starts`
(`m >= 2`, `repl.len == m`, first match already located at `hit`). Returns `(count, last_end)`,
or `(0, 0)` without mutating `dst` when preconditions fail.

<div class="ref-item" id="regex-fast_lit_spare_cap_lim"><a class="ref-name" href="#regex-fast_lit_spare_cap_lim">regex.fast_lit_spare_cap_lim</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L278" target="_blank" rel="noopener" title="regex.fast_lit_spare_cap_lim on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_lit_spare_cap_lim(n: u64) -> u64
```

Adaptive output spare-buffer cap for an `n`-byte input: `8 * n + 65536` bytes, clamped at
`FAST_SPARE_LIMIT` (4 MiB), without overflowing for any `n`.

<div class="ref-item" id="regex-fast_lit_spare_max"><a class="ref-name" href="#regex-fast_lit_spare_max">regex.fast_lit_spare_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L291" target="_blank" rel="noopener" title="regex.fast_lit_spare_max on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_lit_spare_max(n: u64, starts: u64, hit: u64, m: u64, repl_len: u64) -> Option<u64>
```

Safe upper bound on output bytes for replacing non-overlapping `m`-byte matches starting in
`hit..starts` with `repl_len`-byte text in an `n`-byte buffer, capped at `FAST_SPARE_LIMIT`.

<div class="ref-item" id="regex-fast_lit_store_repl"><a class="ref-name" href="#regex-fast_lit_store_repl">regex.fast_lit_store_repl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L170" target="_blank" rel="noopener" title="regex.fast_lit_store_repl on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_lit_store_repl(mut dst: [u8], cand: u64, repl: [u8], m: u64, lr: FastLitRepl)
```

Overwrites `dst[cand..cand + m]` with `repl` (`m >= 2`, `repl.len >= m`, `cand + m <= dst.len`).

<div class="ref-item" id="regex-fast_lit_verify"><a class="ref-name" href="#regex-fast_lit_verify">regex.fast_lit_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L125" target="_blank" rel="noopener" title="regex.fast_lit_verify on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_lit_verify(src: [u8], cand: u64, needle: [u8], lp: FastLitPair) -> bool
```

Verifies a full `needle` match at `cand` after `lp.c1`/`lp.c2` already matched at `lp.k1`/`lp.k2`.
Callers must pass a `lp` constructed for `needle` (with distinct `k1, k2 < m` for `m >= 2`).

<div class="ref-item" id="regex-fast_pair_mask128"><a class="ref-name" href="#regex-fast_pair_mask128">regex.fast_pair_mask128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L201" target="_blank" rel="noopener" title="regex.fast_pair_mask128 on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_pair_mask128(a: [u8], b: [u8], at: u64, v1: simd<u8, 32>, v2: simd<u8, 32>) -> (bool, u64, u64)
```

Exact-byte specialization of `fast_pair_mask128_m` (`vm1 = vm2 = 0`).

<div class="ref-item" id="regex-fast_pair_mask128_m"><a class="ref-name" href="#regex-fast_pair_mask128_m">regex.fast_pair_mask128_m</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L183" target="_blank" rel="noopener" title="regex.fast_pair_mask128_m on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub fn regex.fast_pair_mask128_m(a: [u8], b: [u8], at: u64, v1: simd<u8, 32>, vm1: simd<u8, 32>, v2: simd<u8, 32>, vm2: simd<u8, 32>) -> (bool, u64, u64)
```

Rarest-byte-first 4x `u8x32` masked pair check over `a[at..at + 128]` and `b[at..at + 128]`.
Loads `b` only when `v1` hits and extracts bitmasks only when the AND hits; passing
`vm1 = vm2 = 0` folds away to exact comparison. Returns `(any_hit, lo64, hi64)`.

<div class="ref-item" id="regex-find"><a class="ref-name" href="#regex-find">regex.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L411" target="_blank" rel="noopener" title="regex.find on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.find(m: Matcher, s: str) -> Option<Span>
```

First match of `m` inside `s` using the same tie break as `find_all`. A whole-input
`^` pins the start to byte 0.

<div class="ref-item" id="regex-find_all"><a class="ref-name" href="#regex-find_all">regex.find_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L420" target="_blank" rel="noopener" title="regex.find_all on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.find_all(m: Matcher, s: str) -> buf<Span>
```

Every non-overlapping leftmost-longest match of `m` in `s`, in order (leftmost-first when
lazy, multiline, or routed through PikeVM or a wide literal alternation). An empty match
immediately adjacent to the end of the previous non-empty match is suppressed (matching
`ripgrep` / Rust `regex`), and an empty match advances one scalar so the scan always ends.

<div class="ref-item" id="regex-find_all_bytes"><a class="ref-name" href="#regex-find_all_bytes">regex.find_all_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L701" target="_blank" rel="noopener" title="regex.find_all_bytes on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.find_all_bytes(m: Matcher, d: [u8]) -> buf<Span>
```

Every non-overlapping match of `m` inside raw bytes `d`, in the same order as `find_all`,
suppressing empty matches immediately
adjacent to the end of the previous non-empty match and stepping past UTF-8 scalars (or single
bytes under `--no-unicode` / `byte_mode`), preserving UTF-8 boundaries for replacement callers.

<div class="ref-item" id="regex-find_all_bytes_raw"><a class="ref-name" href="#regex-find_all_bytes_raw">regex.find_all_bytes_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L709" target="_blank" rel="noopener" title="regex.find_all_bytes_raw on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.find_all_bytes_raw(m: Matcher, d: [u8]) -> buf<Span>
```

Raw-byte twin of `find_all_bytes` for `rg`-compatible searchers: an empty match always steps
one byte and never snaps to a scalar boundary, matching `rg`'s bytes-mode span offsets.

<div class="ref-item" id="regex-find_all_first_bytes"><a class="ref-name" href="#regex-find_all_first_bytes">regex.find_all_first_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L452" target="_blank" rel="noopener" title="regex.find_all_first_bytes on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.find_all_first_bytes(p: Pike, mut w: PikeWork, d: [u8]) -> buf<Span>
```

Every non-overlapping leftmost-first match `Span` of `p` in raw bytes `d`.

<div class="ref-item" id="regex-find_at"><a class="ref-name" href="#regex-find_at">regex.find_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L414" target="_blank" rel="noopener" title="regex.find_at on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.find_at(m: Matcher, s: str, from: u64) -> Option<Span>
```

The leftmost match of `m` inside `s` starting at or after byte `from`.

<div class="ref-item" id="regex-find_bytes"><a class="ref-name" href="#regex-find_bytes">regex.find_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L645" target="_blank" rel="noopener" title="regex.find_bytes on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.find_bytes(m: Matcher, d: [u8]) -> Option<Span>
```

Leftmost-longest valid UTF-8 match of `m` inside raw bytes `d`, skipping ill-formed UTF-8
bytes without rejecting unrelated valid spans elsewhere in `d`. `^` stays pinned to byte 0 and
`$` stays pinned to `d.len`.

<div class="ref-item" id="regex-find_first_bytes"><a class="ref-name" href="#regex-find_first_bytes">regex.find_first_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L447" target="_blank" rel="noopener" title="regex.find_first_bytes on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.find_first_bytes(p: Pike, mut w: PikeWork, d: [u8], from: u64) -> Option<Span>
```

First leftmost-first match `Span` of `p` in raw bytes `d` at or after `from`.

<div class="ref-item" id="regex-is_match"><a class="ref-name" href="#regex-is_match">regex.is_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L407" target="_blank" rel="noopener" title="regex.is_match on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.is_match(m: Matcher, s: str) -> bool
```

Whether `m`'s pattern matches anywhere in `s`.

<div class="ref-item" id="regex-is_match_bytes"><a class="ref-name" href="#regex-is_match_bytes">regex.is_match_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L552" target="_blank" rel="noopener" title="regex.is_match_bytes on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.is_match_bytes(m: Matcher, d: [u8]) -> bool
```

Whether `m`'s pattern matches any valid UTF-8 span inside the raw bytes `d`. Ill-formed UTF-8
bytes never match any scalar class (`.`, `\w`, `\s`, `\S`, `[^a]`) and break in-flight matches
(resetting an unanchored scan to start state / non-word context, or stopping an anchored scan),
while valid UTF-8 spans elsewhere in `d` still match (like `ripgrep`).

<div class="ref-item" id="regex-is_word_scalar"><a class="ref-name" href="#regex-is_word_scalar">regex.is_word_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood#L334" target="_blank" rel="noopener" title="regex.is_word_scalar on GitHub">pkg/regex/match.blood ↗</a></div>

```blood sig
pub fn regex.is_word_scalar(c: u32) -> bool
```

Whether `c` is a Unicode 16.0.0 Perl word scalar (`\w` in default Unicode mode).

<div class="ref-item" id="regex-matches_bytes"><a class="ref-name" href="#regex-matches_bytes">regex.matches_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L257" target="_blank" rel="noopener" title="regex.matches_bytes on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.matches_bytes(m: Matcher, d: [u8]) -> bool
```

Whether all of raw byte slice `d` spells `m`'s pattern. Byte-mode matchers match raw bytes;
Unicode matchers step one validated UTF-8 scalar at a time and reject ill-formed UTF-8.

<div class="ref-item" id="regex-matches_empty_at"><a class="ref-name" href="#regex-matches_empty_at">regex.matches_empty_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood#L649" target="_blank" rel="noopener" title="regex.matches_empty_at on GitHub">pkg/regex/match/find.blood ↗</a></div>

```blood sig
pub fn regex.matches_empty_at(m: Matcher, d: [u8], at: u64) -> bool
```

Whether `m` matches the empty string anchored strictly at byte `at` in `d`, in O(1) without
scanning forward. Returns `false` immediately whenever `m` cannot match zero bytes.

<div class="ref-item" id="regex-needs_pcre"><a class="ref-name" href="#regex-needs_pcre">regex.needs_pcre</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/scan.blood#L487" target="_blank" rel="noopener" title="regex.needs_pcre on GitHub">pkg/regex/pcre/scan.blood ↗</a></div>

```blood sig
pub fn regex.needs_pcre(pattern: str) -> bool
```

Whether `pattern` uses PCRE-only syntax: lookahead (`(?=...)`, `(?!...)`), lookbehind
(`(?<=...)`, `(?<!...)`), atomic groups (`(?>...)`), backreferences (`\1`..`\99`, `\g<10>`,
`\g{-1}`, `\g{name}`, `\k<name>`, `\k'name'`, `\k{name}`, `(?P=name)`), `\K`, `\N`, `\Z`, `\e`,
`\cX`, `[\b]`, or group possessive quantifiers (`(?:ab)++`), ignoring escapes, nested `[...]`
character classes, `(?#...)` comments, and `(?x)` `#` comments.

<div class="ref-item" id="regex-parse"><a class="ref-name" href="#regex-parse">regex.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L93" target="_blank" rel="noopener" title="regex.parse on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.parse(text: str, u: Unicode) -> Parsed fails { Refused }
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

<div class="ref-item" id="regex-parse_runtime"><a class="ref-name" href="#regex-parse_runtime">regex.parse_runtime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L232" target="_blank" rel="noopener" title="regex.parse_runtime on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.parse_runtime(text: str) -> Parsed fails { Refused }
```

Parse `text` with runtime search budgets (no 4096-byte / 512-atom / 64-capture ceiling),
enforcing the exact default-dialect syntax (rejecting backreferences and multi-char lookarounds).

<div class="ref-item" id="regex-parse_runtime_bytes"><a class="ref-name" href="#regex-parse_runtime_bytes">regex.parse_runtime_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L252" target="_blank" rel="noopener" title="regex.parse_runtime_bytes on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.parse_runtime_bytes(text: str) -> Parsed fails { Refused }
```

Parse with runtime search budgets in byte mode: every atom starts outside Unicode, so dot and
negated classes step single bytes and a non-ASCII escape names a raw byte, until an inline
(?u) re-enables Unicode. This is the default engine's rg --no-unicode dialect.

<div class="ref-item" id="regex-parse_runtime_lossy"><a class="ref-name" href="#regex-parse_runtime_lossy">regex.parse_runtime_lossy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L259" target="_blank" rel="noopener" title="regex.parse_runtime_lossy on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.parse_runtime_lossy(text: str) -> Parsed fails { Refused }
```

Parse with runtime search budgets in Unicode mode while mapping ill-formed UTF-8 bytes
`0x80..=0xFF` onto width-1 surrogate-escaped codes `0xDC80..=0xDCFF` (and admitting those
escapes in the pattern), as POSIX/One True AWK UTF-8 regex matching requires.

<div class="ref-item" id="regex-parse_runtime_with_unicode"><a class="ref-name" href="#regex-parse_runtime_with_unicode">regex.parse_runtime_with_unicode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L238" target="_blank" rel="noopener" title="regex.parse_runtime_with_unicode on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.parse_runtime_with_unicode(text: str, u: Unicode) -> Parsed fails { Refused }
```

Parse `text` against caller-pinned `u` tables (such as `regex.ascii()`) with runtime search
budgets and default-dialect semantics (matching `Matcher.compile_with_unicode(..., budget: .Runtime)`).

<div class="ref-item" id="regex-parse_unicode"><a class="ref-name" href="#regex-parse_unicode">regex.parse_unicode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L100" target="_blank" rel="noopener" title="regex.parse_unicode on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.parse_unicode(text: str) -> Parsed fails { Refused }
```

Read `text` against the builtin pinned UCD 16.0.0 tables (`\w` Perl word, `\d` `Nd`,
`\s` `White_Space`, all general categories `\p{...}`, and simple `C`/`S` case folding).
`(?-u)` / `(?-u:...)` switches any region to ASCII semantics; `(?u)` restores Unicode.

<div class="ref-item" id="regex-parse_unicode_ucp"><a class="ref-name" href="#regex-parse_unicode_ucp">regex.parse_unicode_ucp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood#L245" target="_blank" rel="noopener" title="regex.parse_unicode_ucp on GitHub">pkg/regex/parse.blood ↗</a></div>

```blood sig
pub fn regex.parse_unicode_ucp(text: str) -> Parsed fails { Refused }
```

Parse `text` as Unicode with POSIX bracket classes read as Unicode properties too: the
Oniguruma dialect jq's `test`/`match`/`gsub` use, where `[[:alpha:]]` matches `é` and
`[[:^alpha:]]` is its complement.

<div class="ref-item" id="regex-pattern"><a class="ref-name" href="#regex-pattern">regex.pattern</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pattern.blood#L751" target="_blank" rel="noopener" title="regex.pattern on GitHub">pkg/regex/pattern.blood ↗</a></div>

```blood sig
pub fn regex.pattern(text: str, u: Unicode) -> Compiled fails { Refused }
```

Parse `text` against the pinned `u` and compile it, or refuse it with the bytes that made it
impossible. Most of the work is reading the pinned UCD files.

The classes are the coarsest alphabet the pattern's own atoms name, so nobody numbers a class
by hand: `[^\s\p{L}\p{N}]`, `'`, `/` and `\p{N}` each become one mask. A `^` is
refused by name: a splitter reads pieces, so it has no line for one to anchor to.

<div class="ref-item" id="regex-pattern_unicode"><a class="ref-name" href="#regex-pattern_unicode">regex.pattern_unicode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pattern.blood#L760" target="_blank" rel="noopener" title="regex.pattern_unicode on GitHub">pkg/regex/pattern.blood ↗</a></div>

```blood sig
pub fn regex.pattern_unicode(text: str) -> Compiled fails { Refused }
```

Parse `text` against the builtin pinned UCD 16.0.0 tables and compile it into a Mealy scanner,
or refuse it with the bytes that made it impossible.

Supports inline `(?-u)` / `(?u)` flags; refuses `^`, empty-matching patterns, unsupported
syntax, or unknown properties.

<div class="ref-item" id="regex-pcre_literal_cr_at"><a class="ref-name" href="#regex-pcre_literal_cr_at">regex.pcre_literal_cr_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/scan.blood#L22" target="_blank" rel="noopener" title="regex.pcre_literal_cr_at on GitHub">pkg/regex/pcre/scan.blood ↗</a></div>

```blood sig
pub fn regex.pcre_literal_cr_at(pattern: str) -> Option<u64>
```

The first literal `\r` in a PCRE-only `pattern`: `--crlf` refuses one.

<div class="ref-item" id="regex-pcre_literal_nl_at"><a class="ref-name" href="#regex-pcre_literal_nl_at">regex.pcre_literal_nl_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/scan.blood#L16" target="_blank" rel="noopener" title="regex.pcre_literal_nl_at on GitHub">pkg/regex/pcre/scan.blood ↗</a></div>

```blood sig
pub fn regex.pcre_literal_nl_at(pattern: str) -> Option<u64>
```

The first literal `\n` in a PCRE-only `pattern`: the line searcher refuses one.

<div class="ref-item" id="regex-pcre_only_semantics"><a class="ref-name" href="#regex-pcre_only_semantics">regex.pcre_only_semantics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/scan.blood#L494" target="_blank" rel="noopener" title="regex.pcre_only_semantics on GitHub">pkg/regex/pcre/scan.blood ↗</a></div>

```blood sig
pub fn regex.pcre_only_semantics(pattern: str) -> bool
```

Whether `pattern` requires `PcreMatcher` when `-P` is explicitly active (either because Rust
`regex-syntax` refuses it or because PCRE2 assigns different semantics, e.g. UCP `[[:...:]]`,
`\v`/`\V`, `\<`/`\>`, `\p{...}`, `[...]` set operators, or nullable unbounded repeats).

<div class="ref-item" id="regex-pike"><a class="ref-name" href="#regex-pike">regex.pike</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L246" target="_blank" rel="noopener" title="regex.pike on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.pike(text: str, u: Unicode) -> Pike fails { Refused }
```

Parse `text` against pinned `u` and compile a standalone linear-time `Pike` engine.

<div class="ref-item" id="regex-pike_captures_all_bytes"><a class="ref-name" href="#regex-pike_captures_all_bytes">regex.pike_captures_all_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L416" target="_blank" rel="noopener" title="regex.pike_captures_all_bytes on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.pike_captures_all_bytes(m: Matcher, d: [u8]) -> buf<Captures>
```

Every non-overlapping leftmost-first `Captures` of `m` in raw bytes `d`, suppressing empty
matches adjacent to the end of the previous non-empty match and stepping past UTF-8 scalars.

<div class="ref-item" id="regex-pike_captures_all_bytes_raw"><a class="ref-name" href="#regex-pike_captures_all_bytes_raw">regex.pike_captures_all_bytes_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L424" target="_blank" rel="noopener" title="regex.pike_captures_all_bytes_raw on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.pike_captures_all_bytes_raw(m: Matcher, d: [u8]) -> buf<Captures>
```

Raw-byte twin of `pike_captures_all_bytes` for `rg`-compatible searchers: empty matches step
one byte and never snap to a scalar boundary.

<div class="ref-item" id="regex-pike_find_all_bytes"><a class="ref-name" href="#regex-pike_find_all_bytes">regex.pike_find_all_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L432" target="_blank" rel="noopener" title="regex.pike_find_all_bytes on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.pike_find_all_bytes(m: Matcher, d: [u8]) -> buf<Span>
```

Every non-overlapping leftmost-first match `Span` of `m` in raw bytes `d`, suppressing empty
matches adjacent to the end of the previous non-empty match and stepping past UTF-8 scalars.

<div class="ref-item" id="regex-pike_find_all_bytes_raw"><a class="ref-name" href="#regex-pike_find_all_bytes_raw">regex.pike_find_all_bytes_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L440" target="_blank" rel="noopener" title="regex.pike_find_all_bytes_raw on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.pike_find_all_bytes_raw(m: Matcher, d: [u8]) -> buf<Span>
```

Raw-byte twin of `pike_find_all_bytes` for `rg`-compatible searchers: empty matches step one
byte and never snap to a scalar boundary.

<div class="ref-item" id="regex-pike_from_parsed"><a class="ref-name" href="#regex-pike_from_parsed">regex.pike_from_parsed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L256" target="_blank" rel="noopener" title="regex.pike_from_parsed on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.pike_from_parsed(parsed: Parsed) -> Pike fails { Refused }
```

Compile an already-parsed `Parsed` tree into a standalone linear-time `Pike` engine.

<div class="ref-item" id="regex-pike_unicode"><a class="ref-name" href="#regex-pike_unicode">regex.pike_unicode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood#L251" target="_blank" rel="noopener" title="regex.pike_unicode on GitHub">pkg/regex/pike.blood ↗</a></div>

```blood sig
pub fn regex.pike_unicode(text: str) -> Pike fails { Refused }
```

Parse `text` against builtin UCD 16.0.0 tables and compile a standalone linear-time `Pike` engine.

<div class="ref-item" id="regex-reader"><a class="ref-name" href="#regex-reader">regex.reader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L785" target="_blank" rel="noopener" title="regex.reader on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub fn regex.reader(t: Table, alphabet: Alphabet) -> Option<Scanner>
```

Map raw classes to compact columns once. For each state, record its longest
contiguous ASCII interval that loops with the same save bit. Mark only edges
with that action. Other self-loops still use the ordinary table walk.
Returns `.None` when `t` and `alphabet` disagree (failing `reader_tables_valid`)
or the built scanner fails table validation.

<div class="ref-item" id="regex-reader_tables_valid"><a class="ref-name" href="#regex-reader_tables_valid">regex.reader_tables_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood#L747" target="_blank" rel="noopener" title="regex.reader_tables_valid on GitHub">pkg/regex/regex.blood ↗</a></div>

```blood sig
pub fn regex.reader_tables_valid(t: Table, alphabet: Alphabet) -> bool
```

Whether `t` and `alphabet` agree well enough for `reader` to build a scanner: exactly one
column name per input class (the last is EOF), one nonempty `stride`-wide edge row per state
(two to 256 states, so a row index fits an `Edge`), and a class map naming only columns the
table holds. Reading the map before checking it is what would trap on a malformed table, so
`reader` returns `.None` when this is false, and a decoder can check before building a scanner.
A minimized table may merge every class into one column, so `stride` counts from one.

<div class="ref-item" id="regex-scanner"><a class="ref-name" href="#regex-scanner">regex.scanner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pattern.blood#L427" target="_blank" rel="noopener" title="regex.scanner on GitHub">pkg/regex/pattern.blood ↗</a></div>

```blood sig
pub fn regex.scanner(c: Compiled) -> Scanner
```

The scanner for a compiled pattern, ready for `end` and `end_open`: the table plus the class
map its atoms named. Bind it once outside the piece loop.

<div class="ref-item" id="regex-template_needs_captures"><a class="ref-name" href="#regex-template_needs_captures">regex.template_needs_captures</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike/template.blood#L132" target="_blank" rel="noopener" title="regex.template_needs_captures on GitHub">pkg/regex/pike/template.blood ↗</a></div>

```blood sig
pub fn regex.template_needs_captures(tpl: str) -> bool
```

Whether `tpl` references any numbered or named capture group beyond group `0` (`$0`, `$00`, `${0}`, `${00}`).

<div class="ref-item" id="regex-ucd-decode_gc"><a class="ref-name" href="#regex-ucd-decode_gc">regex.ucd.decode_gc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.decode_gc on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.decode_gc() -> buf<u64>
```

Decode all 3,368 non-`Cn` ranges of `UCD_GC` once into packed `lo | (hi << 21) | (cid << 42)`
words (`0 <= lo < hi <= 0x110000 < 2^21`, `0 <= cid < 29 < 2^5`).

<div class="ref-item" id="regex-ucd-digit_ranges"><a class="ref-name" href="#regex-ucd-digit_ranges">regex.ucd.digit_ranges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.digit_ranges on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.digit_ranges() -> buf<regex.Chars>
```

Half-open sorted ranges for UCD 16.0.0 Unicode `\d` (`Nd`).

<div class="ref-item" id="regex-ucd-folds"><a class="ref-name" href="#regex-ucd-folds">regex.ucd.folds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.folds on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.folds(s: [u8]) -> Vec<regex.ucd.Fold> fails { std.Malformed }
```

Parse the `C` and `S` records of `CaseFolding.txt`, the simple foldings that map one scalar to
one scalar. `F` (a full mapping, like `ß` to `ss`, or a second scalar like `0069 0307`) and `T`
(Turkic) are not simple foldings and are skipped, so `ß` folds to itself.

<div class="ref-item" id="regex-ucd-gc_mask"><a class="ref-name" href="#regex-ucd-gc_mask">regex.ucd.gc_mask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.gc_mask on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.gc_mask(name: str) -> u64
```

Bitmask over the 29 non-`Cn` categories in `UCD_GC`, plus bit 29 for `Cn` (unassigned),
or `0` when `name` is not a Unicode general category.

<div class="ref-item" id="regex-ucd-gc_mask_fold"><a class="ref-name" href="#regex-ucd-gc_mask_fold">regex.ucd.gc_mask_fold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.gc_mask_fold on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.gc_mask_fold(raw: str) -> u64
```

PCRE2's case-loose general-category codes (UAX #44 LM3): `raw` is normalized first (case
folded, `_`/`-`/space dropped), so one or two remaining letters resolve while `gc=Lu`,
`Is_Lu` and `Uppercase_Letter` do not. PCRE2 accepts exactly this spelling and no long name.

<div class="ref-item" id="regex-ucd-gc_mask_long"><a class="ref-name" href="#regex-ucd-gc_mask_long">regex.ucd.gc_mask_long</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.gc_mask_long on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.gc_mask_long(raw: str) -> u64
```

Resolve UAX #44 long or `gc=`/`General_Category=` General_Category names (used by default engine).

<div class="ref-item" id="regex-ucd-gcb_kind"><a class="ref-name" href="#regex-ucd-gcb_kind">regex.ucd.gcb_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.gcb_kind on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.gcb_kind(c: u32) -> u8
```

UAX #29 `Grapheme_Cluster_Break` classification (`0`=Other, `1`=CR, `2`=LF, `3`=Control,
`4`=ZWJ, `5`=RI, `6`=Extend, `7`=SpacingMark, `8`=Prepend, `9`=L, `10`=V, `11`=T,
`12`=LV, `13`=LVT, `14`=ExtPict).

<div class="ref-item" id="regex-ucd-general_ranges"><a class="ref-name" href="#regex-ucd-general_ranges">regex.ucd.general_ranges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.general_ranges on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.general_ranges(name: str) -> buf<regex.Chars>
```

Half-open sorted ranges for Unicode 16.0.0 general category `name` (`L`, `Lu`, `Nd`, `Cn`, …),
or empty when `name` is not a general category (scripts and derived properties are refused).

<div class="ref-item" id="regex-ucd-general_ranges_from"><a class="ref-name" href="#regex-ucd-general_ranges_from">regex.ucd.general_ranges_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.general_ranges_from on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.general_ranges_from(table: [u64], mask: u64) -> buf<regex.Chars>
```

Extract half-open sorted merged ranges matching `mask` from a table produced by `decode_gc`.

<div class="ref-item" id="regex-ucd-has_script"><a class="ref-name" href="#regex-ucd-has_script">regex.ucd.has_script</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.has_script on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.has_script(raw_name: str) -> bool
```

Whether `raw_name` names a built-in script or binary property (handles `sc=` / `Script=`).
Pure and zero-allocation.

<div class="ref-item" id="regex-ucd-has_script_ext"><a class="ref-name" href="#regex-ucd-has_script_ext">regex.ucd.has_script_ext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.has_script_ext on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.has_script_ext(raw_name: str) -> bool
```

Whether `raw_name` names a script with a `Script_Extensions` set. Pure and zero-allocation.

<div class="ref-item" id="regex-ucd-hex_digit_ranges"><a class="ref-name" href="#regex-ucd-hex_digit_ranges">regex.ucd.hex_digit_ranges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.hex_digit_ranges on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.hex_digit_ranges() -> buf<regex.Chars>
```

Half-open sorted ranges for UCD `Hex_Digit` (used by PCRE2 UCP `[[:xdigit:]]`).

<div class="ref-item" id="regex-ucd-in_script"><a class="ref-name" href="#regex-ucd-in_script">regex.ucd.in_script</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.in_script on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.in_script(raw_name: str, c: u32) -> bool
```

Whether Unicode scalar `c` belongs to the script or binary property `raw_name` (`false` when
`raw_name` is unknown or `c` is a surrogate / past `0x10FFFF`). Pure and zero-allocation.

<div class="ref-item" id="regex-ucd-incb_kind"><a class="ref-name" href="#regex-ucd-incb_kind">regex.ucd.incb_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.incb_kind on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.incb_kind(c: u32) -> u8
```

UAX #29 `Indic_Conjunct_Break` classification (`0`=None, `1`=Consonant, `2`=Linker,
`3`=Extend). Rule GB9c keeps `Consonant [Extend|Linker]* Linker [Extend|Linker]* Consonant`
in one grapheme cluster, so `\u{0915}\u{094D}\u{0937}` is a single `\X` even though it is
three scalars.

<div class="ref-item" id="regex-ucd-is_prefix_len"><a class="ref-name" href="#regex-ucd-is_prefix_len">regex.ucd.is_prefix_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.is_prefix_len on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.is_prefix_len(raw: str) -> u64
```

Raw byte offset just past a loose UAX #44 `Is` property-name prefix (`\p{IsGreek}`,
`\p{IsLatin}`, `\p{IsAlphabetic}`), or `0` when `raw` has none: `Is` must be the first two
significant bytes and at least one significant byte must follow, so `\p{Is}` stays unknown.
A `key=` / `key:` query never carries the prefix.

<div class="ref-item" id="regex-ucd-is_word"><a class="ref-name" href="#regex-ucd-is_word">regex.ucd.is_word</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.is_word on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.is_word(c: u32) -> bool
```

Whether `c` is a Unicode Perl word scalar (`\w` in default Unicode mode, matching `ripgrep`).
Pure, zero-allocation: inline check for ASCII, 16-way checkpointed scan of `UCD_WORD` above 127.

<div class="ref-item" id="regex-ucd-lookup_age_chars"><a class="ref-name" href="#regex-ucd-lookup_age_chars">regex.ucd.lookup_age_chars</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.lookup_age_chars on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.lookup_age_chars(raw_name: str) -> Option<buf<regex.Chars>>
```

Half-open `[lo, hi)` ranges of every scalar assigned in `\p{Age=raw_name}`'s version or an
earlier one, or `None` when `raw_name` is not an `age=` query naming a pinned version.

<div class="ref-item" id="regex-ucd-lookup_prefixed_script_ext_chars"><a class="ref-name" href="#regex-ucd-lookup_prefixed_script_ext_chars">regex.ucd.lookup_prefixed_script_ext_chars</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.lookup_prefixed_script_ext_chars on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.lookup_prefixed_script_ext_chars(raw_name: str) -> Option<buf<regex.Chars>>
```

Half-open `[lo, hi)` `regex.Chars` ranges for a *prefixed* `Script_Extensions` name only
(`scx=` / `Script_Extensions=`). The default engine keeps a bare `\p{Greek}` meaning
`Script` (like Rust's `regex`), so it resolves bare names through
`lookup_script_chars` and reaches this for the explicit prefix.

<div class="ref-item" id="regex-ucd-lookup_script"><a class="ref-name" href="#regex-ucd-lookup_script">regex.ucd.lookup_script</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.lookup_script on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.lookup_script(raw_name: str) -> Option<buf<u32>>
```

Flat packed inclusive `[lo0, hi0, ...]` `u32` ranges for a raw property name (case, `_`, `-`,
and space insensitive), stripping an optional `sc=` / `Script=` (or `sc:` / `Script:`) prefix.
Prefixed queries resolve only `Script` values (e.g. `sc=ASCII` returns `None`).

<div class="ref-item" id="regex-ucd-lookup_script_chars"><a class="ref-name" href="#regex-ucd-lookup_script_chars">regex.ucd.lookup_script_chars</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.lookup_script_chars on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.lookup_script_chars(raw_name: str) -> Option<buf<regex.Chars>>
```

Half-open `[lo, hi)` `regex.Chars` ranges for a raw property name (with optional `sc=` /
`Script=` prefix), ready for `regex_parse` character-set wiring.

<div class="ref-item" id="regex-ucd-lookup_script_ext_chars"><a class="ref-name" href="#regex-ucd-lookup_script_ext_chars">regex.ucd.lookup_script_ext_chars</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.lookup_script_ext_chars on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.lookup_script_ext_chars(raw_name: str) -> Option<buf<regex.Chars>>
```

Half-open `[lo, hi)` `regex.Chars` ranges for a raw `Script_Extensions` name (bare script or
`scx=` / `Script_Extensions=`), ready for `regex_parse`'s PCRE2 script handling.

<div class="ref-item" id="regex-ucd-normalize_prop_name"><a class="ref-name" href="#regex-ucd-normalize_prop_name">regex.ucd.normalize_prop_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.normalize_prop_name on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.normalize_prop_name(raw: str) -> str
```

Normalize a Unicode property name per UAX #44 LM3: fold ASCII uppercase to lowercase and drop
`_`, `-`, and ASCII space (` `). Non-ASCII UTF-8 scalars are preserved verbatim.

<div class="ref-item" id="regex-ucd-pcre_graph_ranges"><a class="ref-name" href="#regex-ucd-pcre_graph_ranges">regex.ucd.pcre_graph_ranges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.pcre_graph_ranges on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.pcre_graph_ranges() -> buf<regex.Chars>
```

Half-open sorted ranges for PCRE2 UCP `[[:graph:]]`.

<div class="ref-item" id="regex-ucd-pcre_print_ranges"><a class="ref-name" href="#regex-ucd-pcre_print_ranges">regex.ucd.pcre_print_ranges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.pcre_print_ranges on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.pcre_print_ranges() -> buf<regex.Chars>
```

Half-open sorted ranges for PCRE2 UCP `[[:print:]]`.

<div class="ref-item" id="regex-ucd-ranges"><a class="ref-name" href="#regex-ucd-ranges">regex.ucd.ranges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.ranges on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.ranges(s: [u8]) -> Vec<regex.ucd.Range> fails { std.Malformed }
```

Parse `HEX[..HEX] ; property` records from a UCD range file, skipping blank lines and
`#` comments. Reject reversed ranges, missing fields and extra columns at their byte offset.

<div class="ref-item" id="regex-ucd-script_chars"><a class="ref-name" href="#regex-ucd-script_chars">regex.ucd.script_chars</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.script_chars on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.script_chars(norm_name: str) -> Option<buf<regex.Chars>>
```

Half-open `[lo, hi)` `regex.Chars` ranges for an already-normalized script or binary property
name/alias, matching `general_ranges`/`word_ranges`/`digit_ranges`/`space_ranges`.

<div class="ref-item" id="regex-ucd-script_ranges"><a class="ref-name" href="#regex-ucd-script_ranges">regex.ucd.script_ranges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.script_ranges on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.script_ranges(norm_name: str) -> Option<buf<u32>>
```

Flat packed inclusive `[lo0, hi0, lo1, hi1, ...]` Unicode 16.0.0 scalar ranges for an
already-normalized script or binary property name/alias, or `None` when unknown.

Returns owned `buf<u32>` because the ranges are decoded at runtime into a fresh buffer;
call `script_table` or `in_script` for zero-allocation lookup.

<div class="ref-item" id="regex-ucd-script_table"><a class="ref-name" href="#regex-ucd-script_table">regex.ucd.script_table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.script_table on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub fn regex.ucd.script_table(norm_name: str) -> Option<str>
```

Zero-allocation lookup of the 5-bit varint `const str` table for an already-normalized script
or binary property name/alias (see `normalize_prop_name`). `const`/BIR-VM compatible.

<div class="ref-item" id="regex-ucd-simple_folds"><a class="ref-name" href="#regex-ucd-simple_folds">regex.ucd.simple_folds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.simple_folds on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.simple_folds() -> buf<regex.ucd.Fold>
```

All UCD 16.0.0 simple (`C`/`S`) case-folding pairs.

<div class="ref-item" id="regex-ucd-space_ranges"><a class="ref-name" href="#regex-ucd-space_ranges">regex.ucd.space_ranges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.space_ranges on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.space_ranges() -> buf<regex.Chars>
```

Half-open sorted ranges for UCD 16.0.0 Unicode `\s` (`White_Space`).

<div class="ref-item" id="regex-ucd-word_ranges"><a class="ref-name" href="#regex-ucd-word_ranges">regex.ucd.word_ranges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.word_ranges on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub fn regex.ucd.word_ranges() -> buf<regex.Chars>
```

Half-open sorted ranges for UCD 16.0.0 Unicode `\w`.

<div class="ref-item" id="regex-validate_template"><a class="ref-name" href="#regex-validate_template">regex.validate_template</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike/template.blood#L170" target="_blank" rel="noopener" title="regex.validate_template on GitHub">pkg/regex/pike/template.blood ↗</a></div>

```blood sig
pub fn regex.validate_template(tpl: str, names: [str], captures: u64) fails { Refused }
```

Validate replacement template `tpl` against `names` (1-based slice) and explicit `captures`
count, refusing unclosed `${`, empty `${}`, out-of-range group indices, and unknown names.


## Constants

<div class="ref-item" id="regex-BYTE_FREQ"><a class="ref-name" href="#regex-BYTE_FREQ">regex.BYTE_FREQ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/prefilter.blood#L10" target="_blank" rel="noopener" title="regex.BYTE_FREQ on GitHub">pkg/regex/prefilter.blood ↗</a></div>

```blood sig
pub const regex.BYTE_FREQ: [u16; 256]
```

How common each byte is in ordinary text, in one part in 10,000: measured over English prose,
source code, and JSON logs, clamped so rare bytes stay distinguishable. Shared with callers
such as `bgrep` so byte frequency lives in one place.

<div class="ref-item" id="regex-FAST_SPARE_LIMIT"><a class="ref-name" href="#regex-FAST_SPARE_LIMIT">regex.FAST_SPARE_LIMIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood#L10" target="_blank" rel="noopener" title="regex.FAST_SPARE_LIMIT on GitHub">pkg/regex/fast_lit.blood ↗</a></div>

```blood sig
pub const regex.FAST_SPARE_LIMIT: u64
```

Upper bound on a single output spare-buffer reservation so pathological expansion stays on
incremental growth instead of over-reserving.

<div class="ref-item" id="regex-ucd-GC_CS"><a class="ref-name" href="#regex-ucd-GC_CS">regex.ucd.GC_CS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.GC_CS on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub const regex.ucd.GC_CS: u64
```

<div class="ref-item" id="regex-ucd-GC_LT"><a class="ref-name" href="#regex-ucd-GC_LT">regex.ucd.GC_LT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.GC_LT on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub const regex.ucd.GC_LT: u64
```

<div class="ref-item" id="regex-ucd-GC_LU"><a class="ref-name" href="#regex-ucd-GC_LU">regex.ucd.GC_LU</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood" target="_blank" rel="noopener" title="regex.ucd.GC_LU on GitHub">pkg/regex/ucd/ucd.blood ↗</a></div>

```blood sig
pub const regex.ucd.GC_LU: u64
```

General-category bit masks for codes named directly outside `ucd`: uppercase and titlecase
letters (smart case) and UTF-16 surrogates (`Cs`).

<div class="ref-item" id="regex-ucd-SCRIPT_NAMES"><a class="ref-name" href="#regex-ucd-SCRIPT_NAMES">regex.ucd.SCRIPT_NAMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood" target="_blank" rel="noopener" title="regex.ucd.SCRIPT_NAMES on GitHub">pkg/regex/ucd/scripts.blood ↗</a></div>

```blood sig
pub const regex.ucd.SCRIPT_NAMES: [str; 237]
```

Canonical UAX #44 names of all 170 Unicode 16.0.0 scripts followed by the 67 binary
properties this package pins.


## Trait implementations

<p class="ref-impls"><code id="regex-Eq_for_AcBoundPolicy">Eq for regex.AcBoundPolicy</code> <code id="regex-Eq_for_AcBounds">Eq for regex.AcBounds</code> <code id="regex-Eq_for_AcFoldTwins">Eq for regex.AcFoldTwins</code> <code id="regex-Eq_for_AcTie">Eq for regex.AcTie</code> <code id="regex-Eq_for_Dialect">Eq for regex.Dialect</code> <code id="regex-Eq_for_EofAnchor">Eq for regex.EofAnchor</code> <code id="regex-Eq_for_EofPrep">Eq for regex.EofPrep</code> <code id="regex-Eq_for_FwdStep">Eq for regex.FwdStep</code> <code id="regex-Eq_for_HaystackKind">Eq for regex.HaystackKind</code> <code id="regex-Eq_for_LeadMode">Eq for regex.LeadMode</code> <code id="regex-Eq_for_Refused">std.Eq for regex.Refused</code> <code id="regex-Eq_for_RunSimd">Eq for regex.RunSimd</code> <code id="regex-Eq_for_UnStep">Eq for regex.UnStep</code> <code id="regex-Eq_for_UnWideStep">Eq for regex.UnWideStep</code> <code id="regex-Show_for_Dialect">Show for regex.Dialect</code> <code id="regex-Show_for_HaystackKind">Show for regex.HaystackKind</code> <code id="regex-Show_for_Refused">std.Show for regex.Refused</code></p>


## Files

| File | Items |
|---|---|
| [pkg/regex/aho.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/aho.blood) | 9 |
| [pkg/regex/engine/run.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/engine/run.blood) | 0 |
| [pkg/regex/fast_lit.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/fast_lit.blood) | 19 |
| [pkg/regex/find/forward.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/find/forward.blood) | 0 |
| [pkg/regex/match.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match.blood) | 16 |
| [pkg/regex/match/find.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/find.blood) | 28 |
| [pkg/regex/match/scan.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/scan.blood) | 1 |
| [pkg/regex/match/scan/loops.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/match/scan/loops.blood) | 0 |
| [pkg/regex/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse.blood) | 20 |
| [pkg/regex/parse/analyze.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse/analyze.blood) | 0 |
| [pkg/regex/parse/sets.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/parse/sets.blood) | 4 |
| [pkg/regex/pattern.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pattern.blood) | 4 |
| [pkg/regex/pcre.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre.blood) | 30 |
| [pkg/regex/pcre/prefilter.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/prefilter.blood) | 7 |
| [pkg/regex/pcre/scan.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pcre/scan.blood) | 5 |
| [pkg/regex/pike.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike.blood) | 24 |
| [pkg/regex/pike/template.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/pike/template.blood) | 4 |
| [pkg/regex/prefilter.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/prefilter.blood) | 5 |
| [pkg/regex/regex.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/regex.blood) | 15 |
| [pkg/regex/teddy.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/teddy.blood) | 19 |
| [pkg/regex/ucd/scripts.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/scripts.blood) | 19 |
| [pkg/regex/ucd/ucd.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/regex/ucd/ucd.blood) | 18 |
