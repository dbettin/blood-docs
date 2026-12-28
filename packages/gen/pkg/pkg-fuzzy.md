---
title: fuzzy
description: Scored fuzzy matching for pickers. 39 public items.
---

```sh
blood pkg add fuzzy
```

This page has the README from [pkg/fuzzy](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/fuzzy) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

A scored Smith-Waterman fuzzy matcher and ranker for pickers, in pure Blood: no capabilities, no FFI,
no `unsafe`, and no allocation per candidate once a `Matcher` is warm.

## Quick start

```blood show
let m = fuzzy.Matcher.new(.Smart)
let hit = m.match_indices(needle, hay)
let top = m.rank_lines("foo bar", lines, 20, .Fuzzy)
```

## API

Types: `CaseMode { Smart, Sensitive, Insensitive }`, `CaseFold { Sensitive, Fold }`,
`QueryMode { Fuzzy, Exact }`, `Match { score: i64, positions: Vec<u64> }`, `Ranked { index: u64,
score: i64 }`, `Matcher { mode: CaseMode, /* private */ }`. Constructor `Matcher.new(mode)` and methods on `mut m: Matcher`: `score_only(needle, hay) -> Option<i64>`, `match_indices(needle, hay) ->
Option<Match>`, `rank_lines(query, lines, limit: u64, mode) -> Vec<Ranked>`; bytes `[u8]`, text
`str`/`[str]`.

Also public - Core: `ByteSpan, fold_of, is_subseq, Matcher.score_only_folded,
Matcher.match_indices_folded_into`; Query: `TermKind, Term, Anchor, QueryToken, next_query_token,
parse_query_token, parse_terms, AnchorSlot, AnchorSlot.new, Matcher.anchored_span,
Matcher.anchored_score, exact_at, anchored`; hot path (bfzf): `MatchGoal, ScanHit,
Matcher.scan_ascii_records, Matcher.score_ascii_window, Matcher.score_ascii_from, has_ascii_sk, requires_non_ascii,
non_ascii_folds, boundary_after_u8, byte_skip_rank, line_start_back`.

- `score_only` reuses scratch; `match_indices` adds strictly increasing haystack byte
  offsets, copying only its `Vec`; cross-width Unicode simple-fold matches emit every matched scalar
  byte (weights keyed to needle byte width). `match_indices_folded_into` appends to `out` without
  clearing (untouched on `None`), returning score.
- `rank_lines`: all whitespace terms must match, scores add; order score desc, shorter line, input
  order; `limit` best `limit` (`0` all); empty query keeps all, shorter first. `Exact` =
  `fzf --exact` (plain words substrings; `Fuzzy` fuzzy). `Smart` folds (ASCII fast or Unicode simple)
  if needle has no uppercase ASCII/Unicode scalar.
- `Anchor` matches exact byte/UTF-8 positions incl. cross-width folds `ſ`/`s`, `K`/`k`.
  `Anchor.Exact`/`Boundary` and anchored helpers give earliest match, not highest. `exact_at`,
  `anchored`, `anchored_span`, `anchored_score` return `None` on empty/absent needle; `next_query_token` and
  `parse_query_token` return `None` on empty (`parse_terms` returns an empty `Vec<Term>`). Reuse one `AnchorSlot` per needle.
- `score_ascii_window` requires `start<=end<=text.len`, `start+64<=text.len`, `end-start<64`.
  `score_ascii_window`/`from` fall back to Unicode for non-ASCII needle or cross-width `'s'`/`'k'`
  fold (`Exists` streams zero-allocation, `.Some(0)`). `score_ascii_from` checks `hay[first]`, `None`
  if `first>=hay.len` (non-empty), `.Some(0)` for empty even if `first>hay.len`.

Per-term syntax matches `fzf`: `'exact` substring, `'boundary'` exact (bounded by edges or scalars
outside Unicode L | N; `_` is boundary), `^prefix`, `suffix$`, `^whole$`, `!foo` inverse-exact, `!'foo` inverse-fuzzy, else fuzzy.
Trailing `$` strips from multi-byte terms before quote checks; paired quotes select boundary only when
`len > 2` before exactness inversion (`''` literal `'`; `'foo'`/`!'foo'` boundary even under
`Exact`/`!`); lone leading `'` flips default exactness (under `Exact`, `'foo` is fuzzy, while `!foo` stays inverse-exact and `!'foo` inverse-fuzzy). Only `\ ` decodes to ASCII space; `\t`, `\|`, and trailing `\` stay literal, while raw ASCII tab/newline/form-feed/CR separate terms.
Like `fzf`, `rank_lines` trims leading Unicode `White_Space` for `^` and trailing for `$`;
whitespace at the start or end of a term disables trimming only on that edge (so `^foo\ $` still
trims leading whitespace). Tie-breaking still uses the raw line length, and `Anchor` helpers stay
untrimmed.

## How it scores

- **Scoring.** Forward/backward scans prefilter; a two-state Gotoh DP over `[first, last]`
  is exact within 256 needle / 4096 window bytes or decoded units. Above caps, two greedy passes
  (earliest/latest starts) keep the higher score; results are approximate, not optimal. Bonuses
  favor boundaries, consecutive matches and anchors; gaps and case folds penalize; nothing before
  the first match is charged.

Run tests with `blood test pkg/fuzzy/`. Picker: [`apps/bfzf`](https://github.com/anomalyco/blood/blob/v0.0.26/apps/bfzf/README.md).

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="fuzzy-AnchorSlot"><a class="ref-name" href="#fuzzy-AnchorSlot">fuzzy.AnchorSlot</a><a class="ref-of" href="#of-fuzzy-AnchorSlot">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L695" target="_blank" rel="noopener" title="fuzzy.AnchorSlot on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub struct fuzzy.AnchorSlot
```

Self-contained prepared anchor for repeated anchored searches. Owns its needle bytes,
precomputed classification flags, and eager KMP fallback tables (for needles longer than
`EXACT_KMP_CUT`), so it remains valid across lines, `Matcher.rank_lines` calls, and distinct
`Matcher` instances without invalidation.

<div class="ref-members" id="of-fuzzy-AnchorSlot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="fuzzy-AnchorSlot-new" data-of="fuzzy.AnchorSlot"><a class="ref-name" href="#fuzzy-AnchorSlot-new">fuzzy.AnchorSlot.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L715" target="_blank" rel="noopener" title="fuzzy.AnchorSlot.new on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub fn fuzzy.AnchorSlot.new(needle: [u8], fold: CaseFold) -> AnchorSlot
```

Prepares a reusable `AnchorSlot` for `needle` (folded when `fold` is `CaseFold.Fold`).
Needles longer than `EXACT_KMP_CUT` build their KMP tables once here so repeated searches
never rebuild them; shorter needles skip eager KMP allocation and reuse the caller's
`Matcher` scratch only if a candidate exceeds the fast-scan budget.

</div>

<div class="ref-item" id="fuzzy-ByteSpan"><a class="ref-name" href="#fuzzy-ByteSpan">fuzzy.ByteSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L56" target="_blank" rel="noopener" title="fuzzy.ByteSpan on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub struct fuzzy.ByteSpan { start: u64, end: u64 }
```

A half-open `[start, end)` byte span inside a line.

<div class="ref-item" id="fuzzy-Match"><a class="ref-name" href="#fuzzy-Match">fuzzy.Match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L42" target="_blank" rel="noopener" title="fuzzy.Match on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub struct fuzzy.Match { score: i64, positions: std.Vec<u64> }
```

One accepted match: its score (exact optimal Gotoh DP within `MAX_DP_NEEDLE` and
`MAX_DP_HAYSTACK`; two-start linear greedy approximation past either cap), and the strictly
increasing byte positions inside the haystack covering every matched byte/scalar.

<div class="ref-item" id="fuzzy-Matcher"><a class="ref-name" href="#fuzzy-Matcher">fuzzy.Matcher</a><a class="ref-of" href="#of-fuzzy-Matcher">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L1035" target="_blank" rel="noopener" title="fuzzy.Matcher on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub struct fuzzy.Matcher { mode: CaseMode, .. }
```

A warm scorer: its score rows, boundary table, backtrack matrix, and Unicode decode scratch
buffers are kept between calls, so scoring a hundred thousand lines allocates only the `Match`
a caller asks for.

<div class="ref-members" id="of-fuzzy-Matcher">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="fuzzy-Matcher-anchored_score" data-of="fuzzy.Matcher"><a class="ref-name" href="#fuzzy-Matcher-anchored_score">fuzzy.Matcher.anchored_score</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L899" target="_blank" rel="noopener" title="fuzzy.Matcher.anchored_score on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub fn fuzzy.Matcher.anchored_score(mut m: Matcher, slot: AnchorSlot, line: [u8], anchor: Anchor) -> Option<i64>
```

Anchored score using `slot`'s owned needle and prebuilt KMP tables (shared with `bfzf`).
For `Anchor.Exact` and `Anchor.Boundary`, scores the earliest match (not the highest-scoring
occurrence). Returns `None` when `slot`'s needle is empty or absent.

<div class="ref-item" id="fuzzy-Matcher-anchored_span" data-of="fuzzy.Matcher"><a class="ref-name" href="#fuzzy-Matcher-anchored_span">fuzzy.Matcher.anchored_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L890" target="_blank" rel="noopener" title="fuzzy.Matcher.anchored_span on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub fn fuzzy.Matcher.anchored_span(mut m: Matcher, slot: AnchorSlot, line: [u8], anchor: Anchor) -> Option<ByteSpan>
```

Anchored matched byte span `[start, end)` using `slot`'s owned needle and prebuilt KMP tables.
For `Anchor.Exact` and `Anchor.Boundary`, returns the earliest match (not the highest-scoring
occurrence). Returns `None` when `slot`'s needle is empty or absent.

<div class="ref-item" id="fuzzy-Matcher-match_indices" data-of="fuzzy.Matcher"><a class="ref-name" href="#fuzzy-Matcher-match_indices">fuzzy.Matcher.match_indices</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L3857" target="_blank" rel="noopener" title="fuzzy.Matcher.match_indices on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.Matcher.match_indices(mut m: Matcher, needle: [u8], hay: [u8]) -> Option<Match>
```

Score and strictly increasing matched haystack byte offsets (equal to `score_only`'s score;
exact within DP caps, two-start greedy past them). Cross-width Unicode folds (`k`/`K`, `s`/`ſ`)
emit every byte of the matched haystack scalar, so `positions.len()` may differ from `needle.len`.

<div class="ref-item" id="fuzzy-Matcher-match_indices_folded_into" data-of="fuzzy.Matcher"><a class="ref-name" href="#fuzzy-Matcher-match_indices_folded_into">fuzzy.Matcher.match_indices_folded_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L3777" target="_blank" rel="noopener" title="fuzzy.Matcher.match_indices_folded_into on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.Matcher.match_indices_folded_into(mut m: Matcher, needle: [u8], hay: [u8], fold: CaseFold, mut out: Vec<u64>) -> Option<i64>
```

Score and matched haystack byte offsets using a precomputed `CaseFold`, appending the
strictly increasing byte offsets to `out` without clearing `out` or cloning `Matcher.found`
(leaving `out` untouched on `None`). Exact within DP caps, two-start greedy past them.
Cross-width folds (e.g. `k` vs `K`) emit all bytes of each matched haystack scalar.

<div class="ref-item" id="fuzzy-Matcher-new" data-of="fuzzy.Matcher"><a class="ref-name" href="#fuzzy-Matcher-new">fuzzy.Matcher.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L1058" target="_blank" rel="noopener" title="fuzzy.Matcher.new on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.Matcher.new(mode: CaseMode) -> Matcher
```

<div class="ref-item" id="fuzzy-Matcher-rank_lines" data-of="fuzzy.Matcher"><a class="ref-name" href="#fuzzy-Matcher-rank_lines">fuzzy.Matcher.rank_lines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L1299" target="_blank" rel="noopener" title="fuzzy.Matcher.rank_lines on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub fn fuzzy.Matcher.rank_lines(mut m: Matcher, query: str, lines: [str], limit: u64, mode: QueryMode) -> Vec<Ranked>
```

The lines `query` keeps, best first: score descending, then the shorter line, then input
order, cut to `limit` lines (`0` keeps every match), with plain terms substrings when
`mode` is `QueryMode.Exact`. An empty query keeps every line, shorter first, which is what
a picker shows before anyone types. Like `fzf`, `^` and `$` terms skip leading/trailing Unicode
`White_Space`; whitespace at the start or end of a term disables trimming only on that edge (so
`^foo\ $` still trims leading whitespace). Tie-breaking still uses the raw line length.

<div class="ref-item" id="fuzzy-Matcher-scan_ascii_records" data-of="fuzzy.Matcher"><a class="ref-name" href="#fuzzy-Matcher-scan_ascii_records">fuzzy.Matcher.scan_ascii_records</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L3183" target="_blank" rel="noopener" title="fuzzy.Matcher.scan_ascii_records on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.Matcher.scan_ascii_records(mut m: Matcher, needle: [u8], text: [u8], pos0: u64, stop0: u64, sep: u8, fold: CaseFold, goal: MatchGoal, skip_byte: u8, skip_flags: u8, max_hits: u64, mut out: Vec<ScanHit>) -> u64
```

Fused single-term ASCII record scanner over `text[pos0..stop]` (where `stop = min(stop0, text.len)`)
separated by `sep`; falls back to Unicode scanning when `needle` contains non-ASCII bytes.
When `sep == '\n'`, strips a single trailing `'\r'` only if its matching `'\n'` lies before `stop`.
Returns `pos0` unchanged when `pos0 >= stop`, `stop` with no hits when `needle.len == 0`, or the
next unread byte offset once `max_hits > 0 && out.len() >= max_hits` (otherwise `stop`).

`skip_byte` and `skip_flags` encode caller-supplied prefilter hints:
- bit 0 (`1`): `has_skip` — jump to `skip_byte` (must occur in every matching record).
- bit 1 (`2`): `skip_alpha` — match `skip_byte` or `skip_byte ^ 32` (requires an ASCII letter
  for exact ASCII case folding; ignored unless bit 0 is set).
- bit 2 (`4`): `skip_first` — the hit byte is the first matching position of `needle[0]` in the
  record (used on the long/tail path).
- bit 3 (`8`): `ascii_fast` — caller guarantees `text[pos0..stop]` is pure ASCII (skips Unicode
  `s`/`k` folding checks on the scalar `MatchGoal.Exists` path and clears `chk_sk` in the `n <= 2`
  64-byte SIMD multi-record drain for both `Exists` and `Score`; other SIMD short-record paths still check conservatively).
Prefilter skipping is disabled whenever `skip_byte == sep` or `skip_alpha && (skip_byte ^ 32) == sep`
so the skip scan can never land on `sep` and merge adjacent records.

<div class="ref-item" id="fuzzy-Matcher-score_ascii_from" data-of="fuzzy.Matcher"><a class="ref-name" href="#fuzzy-Matcher-score_ascii_from">fuzzy.Matcher.score_ascii_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L3670" target="_blank" rel="noopener" title="fuzzy.Matcher.score_ascii_from on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.Matcher.score_ascii_from(mut m: Matcher, needle: [u8], hay: [u8], fold: CaseFold, first: u64) -> Option<i64>
```

Fast path searching starting at `first` when the caller located `needle[0]` at `hay[first]`
(e.g. from a whole-buffer rare-byte SIMD skip). Returns `.Some(0)` for an empty needle even
when `first > hay.len`. Otherwise verifies `hay[first]` matches `needle[0]` (returning `None`
when `first >= hay.len`) and falls back to `score_unicode` whenever Unicode folding applies.

<div class="ref-item" id="fuzzy-Matcher-score_ascii_window" data-of="fuzzy.Matcher"><a class="ref-name" href="#fuzzy-Matcher-score_ascii_window">fuzzy.Matcher.score_ascii_window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L3567" target="_blank" rel="noopener" title="fuzzy.Matcher.score_ascii_window on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.Matcher.score_ascii_window(mut m: Matcher, needle: [u8], text: [u8], start: u64, end: u64, fold: CaseFold, goal: MatchGoal) -> Option<i64> requires start <= end && end <= text.len && start + 64 <= text.len && end - start < 64
```

A short candidate fits in one `2 × u8x32` register pair. Each mask names all
occurrences of the next byte; clearing through the lowest surviving
bit advances the ordered subsequence without scanning the line again.
Falls back to Unicode whenever the needle is non-ASCII or `fold`
encounters `'s'`/`'k'` with a non-ASCII byte inside `text[start..end]`,
matching `score_only_folded` (or returning `.Some(0)` via streaming scan for `MatchGoal.Exists`).

<div class="ref-item" id="fuzzy-Matcher-score_only" data-of="fuzzy.Matcher"><a class="ref-name" href="#fuzzy-Matcher-score_only">fuzzy.Matcher.score_only</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L3760" target="_blank" rel="noopener" title="fuzzy.Matcher.score_only on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.Matcher.score_only(mut m: Matcher, needle: [u8], hay: [u8]) -> Option<i64>
```

Score of matching `needle` inside `hay`, or `None` when it is not a subsequence. Exact
optimal Gotoh DP within `MAX_DP_NEEDLE` (256) and tight-window `MAX_DP_HAYSTACK` (4096)
bytes or decoded Unicode units; two-start linear greedy approximation past either cap.

<div class="ref-item" id="fuzzy-Matcher-score_only_folded" data-of="fuzzy.Matcher"><a class="ref-name" href="#fuzzy-Matcher-score_only_folded">fuzzy.Matcher.score_only_folded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L3544" target="_blank" rel="noopener" title="fuzzy.Matcher.score_only_folded on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.Matcher.score_only_folded(mut m: Matcher, needle: [u8], hay: [u8], fold: CaseFold) -> Option<i64>
```

Scores `needle` in `hay` using a precomputed `CaseFold` (skipping repeated `has_upper` scans).

</div>

<div class="ref-item" id="fuzzy-QueryToken"><a class="ref-name" href="#fuzzy-QueryToken">fuzzy.QueryToken</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L65" target="_blank" rel="noopener" title="fuzzy.QueryToken on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub struct fuzzy.QueryToken { start: u64, end: u64, has_escape: bool }
```

Raw byte span `[start, end)` of one ASCII-whitespace-separated token in `query` (where `\ `
keeps the escaped ASCII space inside the token), paired with whether at least one `\ `
escape appeared inside it.

<div class="ref-item" id="fuzzy-Ranked"><a class="ref-name" href="#fuzzy-Ranked">fuzzy.Ranked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L49" target="_blank" rel="noopener" title="fuzzy.Ranked on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub struct fuzzy.Ranked { index: u64, score: i64 }
```

One line `rank_lines` kept: the line's index in the input, and its total score.

<div class="ref-item" id="fuzzy-ScanHit"><a class="ref-name" href="#fuzzy-ScanHit">fuzzy.ScanHit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L635" target="_blank" rel="noopener" title="fuzzy.ScanHit on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub struct fuzzy.ScanHit { start: u64, len_cr: u64, score: i64 }
```

One matched record from `Matcher.scan_ascii_records`; `len_cr = (match_len << 1) | has_cr`.

<div class="ref-item" id="fuzzy-Term"><a class="ref-name" href="#fuzzy-Term">fuzzy.Term</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L30" target="_blank" rel="noopener" title="fuzzy.Term on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub struct fuzzy.Term { kind: TermKind, negate: bool, text: str }
```

One whitespace-separated term: its shape, whether `!` negates it, and its owned text.


## Enums

<div class="ref-item" id="fuzzy-Anchor"><a class="ref-name" href="#fuzzy-Anchor">fuzzy.Anchor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L38" target="_blank" rel="noopener" title="fuzzy.Anchor on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub enum fuzzy.Anchor { Exact, Boundary, Prefix, Suffix, Whole }
```

Where an anchored term sits in a line.

<div class="ref-item" id="fuzzy-CaseFold"><a class="ref-name" href="#fuzzy-CaseFold">fuzzy.CaseFold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L34" target="_blank" rel="noopener" title="fuzzy.CaseFold on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub enum fuzzy.CaseFold { Sensitive, Fold }
```

Resolved per-needle case-folding choice produced by `fold_of` after resolving
`CaseMode.Smart`: `Sensitive` compares bytes and scalars verbatim, while `Fold` applies
ASCII or Unicode simple case folding.

<div class="ref-item" id="fuzzy-CaseMode"><a class="ref-name" href="#fuzzy-CaseMode">fuzzy.CaseMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L24" target="_blank" rel="noopener" title="fuzzy.CaseMode on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub enum fuzzy.CaseMode { Smart, Sensitive, Insensitive }
```

How a `Matcher` compares text: `Smart` folds only when the needle holds no upper-case scalar
(the picker default), `Sensitive` never folds, `Insensitive` always folds via Unicode simple
case folding.

<div class="ref-item" id="fuzzy-MatchGoal"><a class="ref-name" href="#fuzzy-MatchGoal">fuzzy.MatchGoal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L3550" target="_blank" rel="noopener" title="fuzzy.MatchGoal on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub enum fuzzy.MatchGoal { Exists, Score }
```

Unsorted filters need only a witness, ranked filters need the optimum.

<div class="ref-item" id="fuzzy-QueryMode"><a class="ref-name" href="#fuzzy-QueryMode">fuzzy.QueryMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L24" target="_blank" rel="noopener" title="fuzzy.QueryMode on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub enum fuzzy.QueryMode { Fuzzy, Exact }
```

How bare (unprefixed) words in a query are matched: `Fuzzy` treats them as subsequences
(`fzf`'s default, where `'word` flips to exact); `Exact` treats them as literal substrings
(`fzf --exact`, where `'word` flips back to fuzzy).

<div class="ref-item" id="fuzzy-TermKind"><a class="ref-name" href="#fuzzy-TermKind">fuzzy.TermKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L11" target="_blank" rel="noopener" title="fuzzy.TermKind on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub enum fuzzy.TermKind { Fuzzy, Exact, Boundary, Prefix, Suffix, Whole }
```

A term's shape after the extended syntax is read off it.


## Functions

<div class="ref-item" id="fuzzy-anchored"><a class="ref-name" href="#fuzzy-anchored">fuzzy.anchored</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L926" target="_blank" rel="noopener" title="fuzzy.anchored on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub fn fuzzy.anchored(needle: str, line: str, mode: CaseMode, anchor: Anchor) -> Option<i64>
```

One-shot anchored score for `needle` in `line`, or `None` when empty or absent in that shape.
For `Anchor.Exact` and `Anchor.Boundary`, scores the earliest match (not the highest-scoring
occurrence). Repeated callers should prepare an `AnchorSlot` and call `Matcher.anchored_score`.

<div class="ref-item" id="fuzzy-boundary_after_u8"><a class="ref-name" href="#fuzzy-boundary_after_u8">fuzzy.boundary_after_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L517" target="_blank" rel="noopener" title="fuzzy.boundary_after_u8 on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.boundary_after_u8(prev: u8, cur: u8) -> u8
```

Boundary bonus for `cur` when preceded by `prev` (for `j > 0`).

<div class="ref-item" id="fuzzy-byte_skip_rank"><a class="ref-name" href="#fuzzy-byte_skip_rank">fuzzy.byte_skip_rank</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L598" target="_blank" rel="noopener" title="fuzzy.byte_skip_rank on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.byte_skip_rank(b: u8, fold: CaseFold) -> u8
```

Heuristic byte rarity rank for SIMD skipping and prefilter probing (lower = rarer).
Under `CaseFold.Fold`, ASCII letters normalize to lowercase and add 5 for matching both cases;
non-letters are unaffected.

<div class="ref-item" id="fuzzy-exact_at"><a class="ref-name" href="#fuzzy-exact_at">fuzzy.exact_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L918" target="_blank" rel="noopener" title="fuzzy.exact_at on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub fn fuzzy.exact_at(needle: str, line: str, mode: CaseMode) -> Option<u64>
```

Where `needle` first sits in `line` as a literal, folded as `mode` asks: the earliest
occurrence's byte offset, or `None` when `needle` is empty or absent.

<div class="ref-item" id="fuzzy-fold_of"><a class="ref-name" href="#fuzzy-fold_of">fuzzy.fold_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L638" target="_blank" rel="noopener" title="fuzzy.fold_of on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.fold_of(mode: CaseMode, needle: [u8]) -> CaseFold
```

Resolves `mode` for `needle` into a concrete `CaseFold` choice.

<div class="ref-item" id="fuzzy-has_ascii_sk"><a class="ref-name" href="#fuzzy-has_ascii_sk">fuzzy.has_ascii_sk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L207" target="_blank" rel="noopener" title="fuzzy.has_ascii_sk on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.has_ascii_sk(s: [u8]) -> bool
```

Only two non-ASCII Unicode scalars fold to ASCII under CaseFolding.txt C+S:
`U+017F` (`ſ` -> `'s'`) and `U+212A` (`K` -> `'k'`).

<div class="ref-item" id="fuzzy-is_subseq"><a class="ref-name" href="#fuzzy-is_subseq">fuzzy.is_subseq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L941" target="_blank" rel="noopener" title="fuzzy.is_subseq on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.is_subseq(needle: [u8], hay: [u8], fold: CaseFold) -> bool
```

Whether `needle` is a subsequence of `hay` (Unicode-aware when non-ASCII is involved) without
computing a score or running DP.

<div class="ref-item" id="fuzzy-line_start_back"><a class="ref-name" href="#fuzzy-line_start_back">fuzzy.line_start_back</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L615" target="_blank" rel="noopener" title="fuzzy.line_start_back on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.line_start_back(text: [u8], floor: u64, hit: u64, sep: u8) -> u64
```

Last occurrence of `sep` in `text[floor..hit]`, returning the byte right after it (or `floor`).

<div class="ref-item" id="fuzzy-next_query_token"><a class="ref-name" href="#fuzzy-next_query_token">fuzzy.next_query_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L87" target="_blank" rel="noopener" title="fuzzy.next_query_token on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub fn fuzzy.next_query_token(query: str, at: u64) -> Option<QueryToken>
```

Scans the next ASCII-whitespace-separated token in `query` starting at or after byte `at`,
keeping each `\ ` (backslash immediately followed by ASCII space `' '`) inside the token.
Matches `fzf` 0.75.0 (`src/pattern.go`) on backslash escapes: only `\ ` decodes to a space, so
`foo\\ bar` keeps the first backslash and escapes the space (`foo\ bar`), while `\t`, `\|`, and
a trailing `\` stay literal. Other ASCII whitespace bytes (`\t`, `\n`, `\f`, `\r`) remain token
separators, preserving the whitespace-only query contract without replicating `fzf`'s internal
raw-tab sentinel quirk. Returns `None` when `at` is out of bounds or not on a UTF-8 char
boundary, or when no token remains.

<div class="ref-item" id="fuzzy-non_ascii_folds"><a class="ref-name" href="#fuzzy-non_ascii_folds">fuzzy.non_ascii_folds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L431" target="_blank" rel="noopener" title="fuzzy.non_ascii_folds on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.non_ascii_folds(s: [u8], at: u64) -> bool
```

Whether the valid scalar starting at `s[at]` has a distinct simple-case-folding partner (so
its raw UTF-8 bytes cannot serve as a literal byte prefilter when folding). Returns `false`
when `at >= s.len`, or for scalars like `U+0130` (`İ`) and `U+0131` (`ı`) whose simple
lower/upper mapping differs while their simple fold is itself with no other scalar folding in.

<div class="ref-item" id="fuzzy-parse_query_token"><a class="ref-name" href="#fuzzy-parse_query_token">fuzzy.parse_query_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L156" target="_blank" rel="noopener" title="fuzzy.parse_query_token on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub fn fuzzy.parse_query_token(query: str, tok: QueryToken, mode: QueryMode) -> Option<Term>
```

Parses one token produced by [`fuzzy.next_query_token`](pkg-fuzzy.html#fuzzy-next_query_token) using `fzf` 0.75.0 extended syntax,
decoding `\ ` to `' '` only when `tok.has_escape` is `true` (zero extra allocation when
`false`). Returns `None` when `tok` is empty, inverted, out of bounds, or not on UTF-8 char
boundaries, or when no text remains after stripping its syntax markers.

<div class="ref-item" id="fuzzy-parse_terms"><a class="ref-name" href="#fuzzy-parse_terms">fuzzy.parse_terms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood#L190" target="_blank" rel="noopener" title="fuzzy.parse_terms on GitHub">pkg/fuzzy/fuzzy_query.blood ↗</a></div>

```blood sig
pub fn fuzzy.parse_terms(query: str, mode: QueryMode) -> Vec<Term>
```

Every term in `query`: `^a` is a prefix, `a$` a suffix, `^a$` the whole line, `'a` a
substring anywhere, `'a'` an exact word-boundary match, and anything else fuzzy unless `mode`
is `QueryMode.Exact`, which makes plain words substrings too. Tokens are scanned by [`fuzzy.next_query_token`](pkg-fuzzy.html#fuzzy-next_query_token), so `\ `
keeps a literal ASCII space inside the term (`foo\\ bar` becomes `foo\ bar`, while `\t`, `\|`,
and a trailing `\` stay literal). `!` negates the shape behind it: a bare `!a` is `fzf`'s
inverse-exact, `!'a` flips to inverse-fuzzy, and under `QueryMode.Exact` a positive `'a` flips back to
fuzzy. A term whose text is empty after its markers is dropped, so a query of only markers
matches every line. Matching `fzf` 0.75.0 (`src/pattern.go`), after stripping `!`, a trailing
`$` is stripped whenever `rest.len > 1` (including quoted terms such as `'foo$` and `'foo'$`,
while a lone `$` or `!$` stays literal `$`), and then paired quotes select `TermKind.Boundary`
only when `body.len > 2` before exactness inversion (so `''` and `''$` stay a single-quoted
literal `'`, while `'foo'`, `'foo'$`, `!'foo'`, and `!'foo'$` stay `Boundary` even under
`QueryMode.Exact` or `!`).

<div class="ref-item" id="fuzzy-requires_non_ascii"><a class="ref-name" href="#fuzzy-requires_non_ascii">fuzzy.requires_non_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood#L412" target="_blank" rel="noopener" title="fuzzy.requires_non_ascii on GitHub">pkg/fuzzy/fuzzy.blood ↗</a></div>

```blood sig
pub fn fuzzy.requires_non_ascii(s: [u8], fold: CaseFold) -> bool
```

True when `s` contains any valid non-ASCII scalar whose simple case-fold stays non-ASCII, or
any tagged malformed UTF-8 byte (such as `[0xff]`). Such a needle can never match a pure-ASCII
haystack.


## Trait implementations

<p class="ref-impls"><code id="fuzzy-Eq_for_ByteSpan">Eq for fuzzy.ByteSpan</code> <code id="fuzzy-Eq_for_CaseFold">Eq for fuzzy.CaseFold</code> <code id="fuzzy-Eq_for_QueryMode">Eq for fuzzy.QueryMode</code> <code id="fuzzy-Eq_for_QueryToken">Eq for fuzzy.QueryToken</code> <code id="fuzzy-Show_for_CaseFold">Show for fuzzy.CaseFold</code> <code id="fuzzy-Show_for_QueryMode">Show for fuzzy.QueryMode</code></p>


## Files

| File | Items |
|---|---|
| [pkg/fuzzy/fuzzy_query.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy_query.blood) | 15 |
| [pkg/fuzzy/fuzzy.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/fuzzy/fuzzy.blood) | 24 |
