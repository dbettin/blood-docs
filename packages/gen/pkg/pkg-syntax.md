---
title: syntax
description: A fast lexer for highlighting ten languages. 12 public items.
---

```sh
blood pkg add syntax
```

This page has the README from [pkg/syntax](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/syntax) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Zero-C, zero-allocation line-oriented syntax lexer (`namespace syntax`) for 13 languages: Blood, Rust, Swift, Kotlin, TypeScript/JS, Python, Shell, JSON, C, SQL, YAML/TOML, Diff, and plain text.

## Key exports (`syntax.blood`)

- `Lang`, `Tone`, `Run`, `Span` — language tags, highlight tones, and token spans
- `State`, `Lexer` — incremental line-oriented lexer state

## Tests

```sh
blood check pkg/syntax/
blood test pkg/syntax/
```

Use `start("generic")` for unlabeled code when a caller wants common keywords, quoted strings, numbers, and both `//` and `#` comments. Unknown names and empty hints still select plain text.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="syntax-Lexer"><a class="ref-name" href="#syntax-Lexer">syntax.Lexer</a><a class="ref-of" href="#of-syntax-Lexer">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood#L399" target="_blank" rel="noopener" title="syntax.Lexer on GitHub">pkg/syntax/syntax.blood ↗</a></div>

```blood sig
pub struct syntax.Lexer { language: Lang, .. }
```

A line lexer for one language, carrying all cross-line state (64 bytes, `Copy`, `Eq`).
Copy the full `Lexer` value (`let snap: Lexer = lexer`) to snapshot or restore a paused stream.

**WebScript brace & `/` contract:** To stay 64 bytes with zero heap allocation and without a
full expression parser, `{` opens a statement block after `;`/`{`/`}`, control headers,
declarations, and `switch` `case`/`default` `:` (up to 4 simultaneously active nested `case`
labels at `case_depth` 1..=14, `case_state` 1..=14, balancing up to 13 nested `?`/`:` ternaries
per label; a 14th nested `?` pops that label back to expression context instead of clamping,
while an unparenthesized TypeScript inline object-type
return annotation inside a `case` expression shares `:` with the `case` label; across nested
multiline templates, 12-bit `ext12` keeps the innermost label plus one enclosing `case_state == 1`
depth when the slot fits, and drops back to expression context when `hi_used > 19` (no
active 12-bit extra slot) if the active slot is in `.Decl`, a non-case pair (`pid >= 7`:
post-control-paren `.Stmt`, post-`const`/`let`/`var` or post-ASI-keyword `.Disallow`,
post-`for` `.CtrlKw`, or `.AfterDefault`), `case_state >= 4`, or `case_delta >= 5`; when a
suspended outer interpolation is paused inside `.Decl`/`.DeclType` with `angle_depth >= 2` or
`case_state >= 2` (or non-`.Decl` `case_state >= 8`); or when `hi_used >= 8` and the enclosing `WsCtx` falls outside the compact
`outer_ws` bounds (`.Disallow` with `paren >= 32 && brace >= 32` and either `>= 256`, `.Decl`
with `(paren >= 32 || brace >= 32)` and `(paren >= 128 || brace >= 128 || angle >= 8)`, or
`.Stmt`)). A line-start
`{` immediately after a value expression with no `;` (e.g. `x\n{} /re/`) is conservatively
treated as an expression/body brace so multiline `function`/`class` expression bodies, return
types, and heritage expressions (e.g. `class extends {Base}.Base\n{} / re/`) keep `/` as division.

<div class="ref-members" id="of-syntax-Lexer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="syntax-Lexer-reset" data-of="syntax.Lexer"><a class="ref-name" href="#syntax-Lexer-reset">syntax.Lexer.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood#L1532" target="_blank" rel="noopener" title="syntax.Lexer.reset on GitHub">pkg/syntax/syntax.blood ↗</a></div>

```blood sig
pub fn syntax.Lexer.reset(mut lexer: Lexer)
```

Resets all cross-line lexer state and companion metadata back to `.Normal`, keeping the
configured language and JSX/TSX mode (matching a fresh `start` call).

<div class="ref-item" id="syntax-Lexer-state" data-of="syntax.Lexer"><a class="ref-name" href="#syntax-Lexer-state">syntax.Lexer.state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood#L431" target="_blank" rel="noopener" title="syntax.Lexer.state on GitHub">pkg/syntax/syntax.blood ↗</a></div>

```blood sig
pub fn syntax.Lexer.state(lexer: Lexer) -> State
```

The cross-line construct the lexer is inside, such as a block comment. It's a summary, not a
checkpoint: see `State`.

</div>

<div class="ref-item" id="syntax-Run"><a class="ref-name" href="#syntax-Run">syntax.Run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood#L32" target="_blank" rel="noopener" title="syntax.Run on GitHub">pkg/syntax/syntax.blood ↗</a></div>

```blood sig
pub struct syntax.Run { end: u64, tone: Tone }
```

One lexed run on a line: the exclusive end byte offset and its tone.

<div class="ref-item" id="syntax-Span"><a class="ref-name" href="#syntax-Span">syntax.Span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood#L39" target="_blank" rel="noopener" title="syntax.Span on GitHub">pkg/syntax/syntax.blood ↗</a></div>

```blood sig
pub struct syntax.Span { start: u64, end: u64, tone: Tone }
```

A half-open `[start, end)` byte span on a line with its tone.


## Enums

<div class="ref-item" id="syntax-Lang"><a class="ref-name" href="#syntax-Lang">syntax.Lang</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood#L47" target="_blank" rel="noopener" title="syntax.Lang on GitHub">pkg/syntax/syntax.blood ↗</a></div>

```blood sig
pub enum syntax.Lang { Plain, Generic, Blood, Rust, Swift, Kotlin, WebScript, Python, Shell, Json, C, Sql, Config, Diff }
```

The supported highlighting languages.

<div class="ref-item" id="syntax-State"><a class="ref-name" href="#syntax-State">syntax.State</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood#L295" target="_blank" rel="noopener" title="syntax.State on GitHub">pkg/syntax/syntax.blood ↗</a></div>

```blood sig
pub enum syntax.State { Normal, BlockComment { depth: u64 }, LineComment, Template { depth: u8, in_block: bool, quote: u8, ws_prev: u8, ctrl_mask: u32, braces: [u16; 8], parens: [u8; 8] }, ShellSub { depth: u8, cont_word: bool, frames: [u8; 30] }, Heredoc { hash: u64, len: u16, strip_tabs: bool, delim: [u8; 21] }, HeredocPending { hash: u64, len: u16, strip_tabs: bool, delim: [u8; 21] }, TripleDouble, TripleSingle, QuoteDouble, QuoteSingle, QuoteAnsiC, RawString { hashes: u64 }, DiffHunk { old_rem: u64, new_rem: u64 } }
```

Inspectable summary of the active cross-line lexing construct (40 bytes, 32-byte payload).

**Checkpoint contract:** `State` alone is NOT a complete incremental checkpoint. To stay at
64 bytes, `Lexer` stores companion cross-line metadata in private fields (`ws`, `tpl_block`,
`flags`, and suspended `Template` `.Decl` depths / `for`-header spill bits in `next_fp`/`next_at`).
Incremental callers must copy and compare the full `Lexer` value: `a.state() == b.state()`
doesn't mean that both lexers go on the same way.

- `LineComment`: Inside a C `//` line comment continued across a physical line via a trailing `\`.
- `Template { depth: u8, in_block: bool, r#quote: u8, ws_prev: u8, ctrl_mask: u32, braces: [u16; 8], parens: [u8; 8] }`: Inside a WebScript template literal: `depth` in `1..=SYNTAX_TEMPLATE_MAX_DEPTH`; `braces[depth - 1]` is the active `${...}` brace nesting where `0` means template text and `SYNTAX_TEMPLATE_BRACE_OVERFLOW` is a sticky overflow sentinel; `in_block` tracks an open `/*...*/` comment inside `${...}`; `quote` holds `34` or `39` for a backslash-continued string literal; `ws_prev` is an opaque packed byte holding the deepest active interpolation's context (`0x80 | angle_depth` for `.Decl` `0..=127`, `0..=11` for the 12 non-`.Decl` `(WsPrev, aux_tag)` pairs, and `12..=116` for `case_state` `1..=3` × `case_delta` `0..=4` × 7 case-reachable pairs; outer suspended interpolation slots pack into `Lexer.next_fp` using `0x80 | angle_depth` for `.Decl`, `99..=126` for `.Decl` with `angle_depth` `0..=1` and live `case_state == 1`, and `1..=98` for non-`.Decl` `case` anchors); `ctrl_mask` low 24 bits and `parens` pack suspended control-parenthesis bits across all active interpolation levels (with 16-bit `block_mask` in `Lexer.tpl_block`), while `ctrl_mask` bits 24..31 (8 bits), unused `Lexer.next_fp` outer-slot bytes (8..=56 bits), and up to 31 bits in `Lexer.next_at` bits 0..30 pack the concatenated `for` header bitmask (up to 47 bits when all 7 outer interpolation slots are active, and up to 64 bits when 4 or fewer outer slots are active; bits beyond this bound are truncated, matching the 24-bit `ctrl_mask` and 16-bit `block_mask` caps). Unused upper bits of `Lexer.next_at[0..30]` carry active-slot 12-bit `extra` in bits 19..30 whenever `hi_used <= 19`, plus the enclosing 12-bit `WsCtx.ext` in bits 7..18 when `hi_used <= 7`. For `hi_used >= 8` (including all 47 `for_bits`), enclosing `WsCtx.ext` compacts into `Lexer.ws.packed` via unused `WsPrev` tags `1, 3, 4, 5, 7` (see `syntax_tpl_pack_outer_ws`; when `hi_used >= 8`, `ext` is dropped only for `.Disallow` with `p >= 32 && b >= 32 && (p >= 256 || b >= 256)`, or `.Decl` with `(p >= 32 || b >= 32) && (p >= 128 || b >= 128 || angle_depth >= 8)`). In `.Blood` mode, reused when paused inside a multiline `${...}` hole (`ws_prev` holds the per-level `"""` bitmask; `quote` is `0` none, `1` `b"`/`c"`, or `2` raw; `Lexer.ws` holds a nested raw string's `#` count). Nesting past `SYNTAX_TEMPLATE_MAX_DEPTH` resets to `.Normal` at EOL, matching `syntax_shell_scan`.
- `ShellSub { depth: u8, cont_word: bool, frames: [u8; 30] }`: Inside an unclosed shell `$(...)` or `${...}` substitution (or an outer double-quoted string paused inside a nested substitution), storing up to `SYNTAX_SHELL_SAVE_DEPTH` frames packed as kind, active quote, and command-position, plus `cont_word` when the preceding line ended with a word-continuing trailing backslash.
- `Heredoc { hash: u64, len: u16, strip_tabs: bool, delim: [u8; 21] }`: Inside a shell heredoc body (`<<EOF`, `<<-EOF`, `<<'EOF'`, `<<"EOF"`). Stores the full 64-bit FNV-1a hash (mixed with byte length), exact length (clamped at `0xFFFF`), tab-stripping flag (`<<-`), and the first `SYNTAX_HEREDOC_INLINE_LEN` bytes of the unquoted delimiter for collision-free matching on standard delimiters (32-byte payload).
- `HeredocPending { hash: u64, len: u16, strip_tabs: bool, delim: [u8; 21] }`: Deferred shell heredoc whose opening line ended with an unescaped trailing backslash `\`. Subsequent physical lines still lex as normal shell code until a line ends without `\`, at which point it transitions into `State.Heredoc` (32-byte payload).
- `QuoteAnsiC`: Inside a Bash ANSI-C single-quoted string (`$'...'`), where backslashes escape `'`.
- `DiffHunk { old_rem: u64, new_rem: u64 }`: Inside a unified diff hunk with remaining old/new line counts from `@@ -a,b +c,d @@`.

<div class="ref-item" id="syntax-Tone"><a class="ref-name" href="#syntax-Tone">syntax.Tone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood#L10" target="_blank" rel="noopener" title="syntax.Tone on GitHub">pkg/syntax/syntax.blood ↗</a></div>

```blood sig
pub enum syntax.Tone { Plain, Space, Keyword, StringLit, Comment, Number, Type, Function, Property, Parameter, Variable, Constant, Operator, Punctuation, Addition, Deletion, Info }
```

The visual token class a byte span carries.


## Functions

<div class="ref-item" id="syntax-lang_from_name"><a class="ref-name" href="#syntax-lang_from_name">syntax.lang_from_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood#L998" target="_blank" rel="noopener" title="syntax.lang_from_name on GitHub">pkg/syntax/syntax.blood ↗</a></div>

```blood sig
pub fn syntax.lang_from_name(name: str) -> Lang
```

Map a language name or common alias to its lexer language, case-insensitively.
`"generic"` selects the opt-in `Lang.Generic` mode; unknown names return `Lang.Plain`.
Note: `jsonc` and `json5` intentionally alias strict `Lang.Json` (no comment syntax).

<div class="ref-item" id="syntax-lex_line"><a class="ref-name" href="#syntax-lex_line">syntax.lex_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood#L2400" target="_blank" rel="noopener" title="syntax.lex_line on GitHub">pkg/syntax/syntax.blood ↗</a></div>

```blood sig
pub fn syntax.lex_line(mut lexer: Lexer, line: str, mut out: Vec<Span>)
```

Lex one line into `out` as contiguous, strictly increasing spans, clearing `out` first.
The scanner itself allocates zero heap bytes; the caller-owned `out: Vec<Span>` grows only if
the caller did not pre-reserve capacity for emitted spans. Shares a per-line failed WebScript
regex lookahead budget of `line.len()` (each failed probe deducts its scanned bytes, and the
active probe stops when the budget reaches zero), so pathological incomplete probes stay
strictly O(n) while valid regexes whose body and closing `/` fit within the remaining budget
scan intact.

<div class="ref-item" id="syntax-next"><a class="ref-name" href="#syntax-next">syntax.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood#L1827" target="_blank" rel="noopener" title="syntax.next on GitHub">pkg/syntax/syntax.blood ↗</a></div>

```blood sig
pub fn syntax.next(mut lexer: Lexer, line: str, start_at: u64) -> Run
```

Lex the next run from `line` at or after byte offset `start_at` (zero heap allocation).

Contiguous sequential calls (including starting at offset `0` of the next line after reaching
EOL) preserve cross-line WebScript `WsCtx` and Shell state:
- **Lines `<= 1024` bytes (`SYNTAX_REGEX_NEXT_CAP`):** WebScript verifies the full line with a
  32-bit FNV-1a fingerprint (top 32 bits of `next_fp` hold `WsCtx.ext`); Shell verifies
  `bytes[0..at]` with a 64-bit fingerprint and replays `0..at` on mismatch or unescaped `<<`,
  `((`, `))` straddling `at` for replayable line entries (`.Normal`, `.QuoteDouble`,
  `.QuoteSingle`, `.QuoteAnsiC`). Non-replayable entries (`SH_ENTRY_OTHER`, e.g. lines resuming
  from `State.ShellSub`, and `SH_ENTRY_NOFP` fresh continuations past `1024`) clear pending
  heredoc/arithmetic state on mismatch and cannot replay `0..at` on ambiguous `))` straddles,
  while still updating unescaped straddling `<<` and `((` directly.
- **Lines `> 1024` bytes:** WebScript packs an exact 11-bit lookahead span `ahead`
  (`1..=1024`), a 16-bit XOR-folded FNV-1a window tag over `(n, bytes[max(0, at - 2)..at + ahead])`
  (covering `</`/`??` lookbehind, at least `4` boundary bytes, and the furthest byte read by
  any prior failed regex probe or JSX `</` scan), and a 21-bit running FNV-1a consumed-prefix
  hash over `(n, bytes[0..at])` across `tpl_block` and `next_fp[0..31]`. Every entry verifies
  the 16-bit window tag in `O(ahead)` (rejecting length changes, suffix edits, and ABA splices
  before running `syntax_next_inner`), verifies `consumed_fp` on every call with `at <= 1024`,
  and verifies `consumed_fp` once at EOL when the final run started past `1024`. Tracked calls
  keep using `WsCtx` for `/` (avoiding unverified backward reads into `0..at` and matching
  `lex_line` on unchanged long lines); any rejected, skipped, or past-EOF (including
  UTF-8-aligned-to-EOF or `start_at > 0` on an empty line) mid-line cursor marks the lexer as
  mismatched until the next line-start (`at == 0`) or `lex_line`, preserving completed-line
  cursors while resetting `WsCtx` and
  suppressing newly opened multiline states from leaking across lines. Shell (64-bit) advances
  a running FNV-1a prefix hash over `bytes[0..at]`, verified on every call with `at <= 1024`
  and once at EOL past `1024`.
- **WebScript `WsCtx` bounds:** within the fixed 64-byte `Lexer` (alongside 12-bit
  `ctrl_mask`/`block_mask` and 15-bit `for_mask`), 32-bit `WsCtx.ext` stacks up to 4
  simultaneously active nested `switch` `case` labels (`case_depth` `1..=14`, `case_state`
  `1..=14`, balancing up to 13 nested `?`/`:` ternaries per label; a 14th nested `?` pops that
  label conservatively instead of clamping). All 4 labels survive plain top-level multiline
  templates losslessly; nested `${...}` templates compact the innermost label plus one enclosing
  `case_state == 1` depth into 12-bit `ext12` when the slot fits, and fall back to the innermost
  label (`case_state` `1..=3`, `case_delta` `0..=4`) when `hi_used > 19`.
- **Non-cached mid-line calls:** invalidate the cursor; WebScript replays `0..start_at` when
  `<= 1024` bytes and otherwise runs a bounded backward probe (disallowing regex when unknown).
- **Shell heredoc bound:** within the fixed 64-byte `Lexer`, at most one pending heredoc is
  tracked per logical command line, and a heredoc opener combined with an unclosed multiline
  quoted argument on the same line is not retained across the quote break.

Use `lex_line` for single-pass O(n) lexing with a shared `line.len()` probe budget and no
per-call fingerprinting.

<div class="ref-item" id="syntax-start"><a class="ref-name" href="#syntax-start">syntax.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood#L1519" target="_blank" rel="noopener" title="syntax.start on GitHub">pkg/syntax/syntax.blood ↗</a></div>

```blood sig
pub fn syntax.start(language: str) -> Lexer
```

Start lexing a line stream for the named language.
JSX closing-tag disambiguation (`</tag>`) is enabled only for `jsx` and `tsx` (not `js`/`ts`).


## Trait implementations

<p class="ref-impls"><code id="syntax-Eq_for_BloodInner">Eq for syntax.BloodInner</code> <code id="syntax-Eq_for_BloodQuoteKind">Eq for syntax.BloodQuoteKind</code> <code id="syntax-Eq_for_Lang">Eq for syntax.Lang</code> <code id="syntax-Eq_for_Lexer">Eq for syntax.Lexer</code> <code id="syntax-Eq_for_QuoteMode">Eq for syntax.QuoteMode</code> <code id="syntax-Eq_for_Run">Eq for syntax.Run</code> <code id="syntax-Eq_for_Span">std.Eq for syntax.Span</code> <code id="syntax-Eq_for_State">Eq for syntax.State</code> <code id="syntax-Eq_for_Tone">std.Eq for syntax.Tone</code> <code id="syntax-Eq_for_WsCtx">Eq for syntax.WsCtx</code> <code id="syntax-Eq_for_WsPacked">Eq for syntax.WsPacked</code> <code id="syntax-Eq_for_WsPrev">Eq for syntax.WsPrev</code> <code id="syntax-Eq_for_WsRegexProbe">Eq for syntax.WsRegexProbe</code> <code id="syntax-Show_for_Span">std.Show for syntax.Span</code> <code id="syntax-Show_for_Tone">std.Show for syntax.Tone</code></p>


## Files

| File | Items |
|---|---|
| [pkg/syntax/syntax.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax.blood) | 12 |
| [pkg/syntax/syntax/quotes.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax/quotes.blood) | 0 |
| [pkg/syntax/syntax/webscript.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax/webscript.blood) | 0 |
| [pkg/syntax/syntax/ws_probe.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/syntax/syntax/ws_probe.blood) | 0 |
