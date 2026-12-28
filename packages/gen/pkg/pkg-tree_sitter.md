---
title: tree_sitter
description: Runs Tree-sitter grammars, with incremental edits. 248 public items.
---

```sh
blood pkg add tree_sitter
```

This page has the README from [pkg/tree_sitter](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/tree_sitter) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

An incremental GLR parser runtime for Tree-sitter ABI 14/15 `.bstb` v2 tables, building full concrete syntax trees for navigation, folding, structural editing, and syntax highlighting. Complements `pkg/syntax`, which is a lightweight, zero-allocation, line-oriented lexer for fast coloring without a tree.

**Status:** `alpha` · `deps: []` · zero `unsafe` · zero FFI · parsing and `query_new*_with_key` are pure; `query_new` / `query_new_bytes` need `std.sys.Random`

## Quick start

```blood show
fn parse_and_edit(table_bytes: [u8], old_src: [u8], new_src: [u8]) -> std.bytes.Bytes fails { tree_sitter.BadTable } {
    let lang = tree_sitter.load_language(table_bytes)?
    let p = tree_sitter.parser_new()
    let _ = tree_sitter.parser_set_scanner(mut p, lang)

    let tree = tree_sitter.parse_fresh(mut p, lang, old_src)
    let old_root = tree_sitter.tree_root(tree) ?? return std.bytes.Bytes.new()

    let edit = tree_sitter.InputEdit {
        start_byte: 4,
        old_end_byte: 5,
        new_end_byte: 7,
        start_point: tree_sitter.point_for_offset(old_src, 4),
        old_end_point: tree_sitter.point_for_offset(old_src, 5),
        new_end_point: tree_sitter.point_for_offset(new_src, 7),
    }
    let edited = tree_sitter.parser_edit_tree(mut p, mut tree, old_root, edit)
    // Persistent COW reparse keeps `old_root` intact in `tree`; use `parse_incremental`
    // instead when you no longer need prior snapshots and want suffix compaction.
    let new_root = tree_sitter.parse_incremental_from(mut p, mut tree, lang, new_src, edited)

    let out = std.bytes.Bytes.with_capacity(256)
    tree_sitter.write_sexp_root(tree, new_root, lang, mut out)
    out
}
```

## Supported vs Missing

| Area | Status | Notes |
|---|---|---|
| Full GLR split and merge | Supported | Flat deterministic stack (`det_stack`) promotes lazily to an arena-indexed GSS on shift/reduce or reduce/reduce conflicts and demotes once versions merge. |
| Dynamic precedence | Supported | Signed `i16` per-action `dynamic_precedence` with sparse parallel storage when a grammar uses it. |
| Tree-sitter ABI 14 & 15 tables | Supported | Compact `.bstb` v2 binary loader (`load_language`) with dense expansion under `DENSE_TABLE_LIMIT` and `small_parse_table` fallback. |
| Load-time & parse-time hardening | Supported | `MAX_LARGE_TABLE_CELLS` (16M) cap, incremental RLE decode with expansion-bound check, empty non-EOF start rejection, `O(n)` prefix-sum Unicode range and `small_parse_table` validation, and zero-width step progress guards (`MAX_ZERO_WIDTH_STEPS = 4096`). |
| Keyword lexing & reserved words | Supported | `keyword_capture_token` extraction, `keyword_lex` DFA, and ABI 15 `reserved_word_set_id` filtering. |
| `Point` (`TSPoint`) tracking | Supported | 32-byte `Node` with inline sparse `PointExtent` (zero overhead for single-line nodes), `point_add`/`point_sub`/`point_sat_sub`/`point_for_offset`, and `write_points_root`. |
| Persistent COW edits & reuse | Supported | `parser_edit_tree` clones only the edited spine; `parse_incremental_from` preserves prior roots, while `parse_incremental` compacts live suffixes. Day-Stout-Warren balancing keeps repetition spines balanced. |
| External scanner interface | Supported | `ExtScanner` dispatch with per-node serialized state across GLR forks, reuse, and compaction. |
| Upstream grammar parity | Supported | Verified byte-identical S-expressions against `libtree-sitter` on JSON (ABI 14), regex (ABI 15), C (ABI 15), and JavaScript (ABI 15). |
| `TSQuery` engine | Supported | Iterative `.scm` query compiler (`query_new` / `query_new_bytes` keyed via `std.sys.Random`, plus pure deterministic `query_new_with_key` / `query_new_bytes_with_key` taking a `std.crypto.SipKey`) and lazy `QueryCursor` matcher (`query_cursor_next_match` / `query_cursor_next_capture`) with explicit depth/table/match limits, byte/point/containing ranges, `query_disable_pattern` / `query_disable_capture`, and zero-dep predicate evaluation (`query_eval_predicates`, with caller-supplied `TextMatcher` and `PropertyProvider` hooks for regex and property predicates). |
| Minimum-cost error recovery | Missing | Uses deterministic panic-mode fallback rather than full minimum-cost repair. |
| Non-contiguous included ranges | Missing | Parses a single contiguous byte slice (`[u8]`). |
| UTF-16 input | Missing | Expects UTF-8 byte slices. |
| Bundled external scanners beyond JS | Missing | Only the pure-Blood JavaScript scanner is bundled; other grammars requiring external scanners return `false` from `parser_set_scanner`. |
| Runtime grammar compilation | Missing | Grammars must be pre-extracted into `.bstb` v2 tables ahead of time. |

## Choosing between `pkg/tree_sitter` and `pkg/syntax`

Use `pkg/tree_sitter` when you need a concrete syntax tree, named/field-indexed nodes, incremental reparsing after edits, code folding, or structural navigation. Use `pkg/syntax` when you only need fast, single-pass, line-oriented token tones for display.

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="tree_sitter-PropertyProvider"><a class="ref-name" href="#tree_sitter-PropertyProvider">tree_sitter.PropertyProvider</a><a class="ref-of" href="#of-tree_sitter-PropertyProvider">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2289" target="_blank" rel="noopener" title="tree_sitter.PropertyProvider on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub trait tree_sitter.PropertyProvider
```

Caller-supplied property oracle for `#is?` and `#is-not?` predicates.
`capture` carries the optional `@name` operand (e.g. `(#is? @x local)`).

<div class="ref-members" id="of-tree_sitter-PropertyProvider">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tree_sitter-PropertyProvider-has_property" data-of="tree_sitter.PropertyProvider"><a class="ref-name" href="#tree_sitter-PropertyProvider-has_property">tree_sitter.PropertyProvider.has_property</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2290" target="_blank" rel="noopener" title="tree_sitter.PropertyProvider.has_property on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
fn tree_sitter.PropertyProvider.has_property(s: Self, capture: std.Option<CaptureId>, key: [u8], value: std.Option<[u8]>) -> bool
```

</div>

<div class="ref-item" id="tree_sitter-TextMatcher"><a class="ref-name" href="#tree_sitter-TextMatcher">tree_sitter.TextMatcher</a><a class="ref-of" href="#of-tree_sitter-TextMatcher">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2272" target="_blank" rel="noopener" title="tree_sitter.TextMatcher on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub trait tree_sitter.TextMatcher
```

Caller-supplied regex matcher for `#match?`, `#not-match?`, `#any-match?`, `#any-not-match?`.
`regex_id` is the interned `StringId` in `Query`, allowing callers to pre-compile matchers
indexed by `regex_id.index()` before iterating. Matches are unanchored (substring search).

<div class="ref-members" id="of-tree_sitter-TextMatcher">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tree_sitter-TextMatcher-is_match" data-of="tree_sitter.TextMatcher"><a class="ref-name" href="#tree_sitter-TextMatcher-is_match">tree_sitter.TextMatcher.is_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2273" target="_blank" rel="noopener" title="tree_sitter.TextMatcher.is_match on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
fn tree_sitter.TextMatcher.is_match(mut s: Self, regex_id: StringId, text: [u8]) -> bool
```

</div>


## Structs

<div class="ref-item" id="tree_sitter-ActionEntry"><a class="ref-name" href="#tree_sitter-ActionEntry">tree_sitter.ActionEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L50" target="_blank" rel="noopener" title="tree_sitter.ActionEntry on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub struct tree_sitter.ActionEntry { start: u32, count: u8, reusable: u8 }
```

<div class="ref-item" id="tree_sitter-BadQuery"><a class="ref-name" href="#tree_sitter-BadQuery">tree_sitter.BadQuery</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L80" target="_blank" rel="noopener" title="tree_sitter.BadQuery on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub struct tree_sitter.BadQuery { offset: u32, kind: QueryErrorKind }
```

Compilation error with the 0-based byte offset in the query source.

<div class="ref-item" id="tree_sitter-BadTable"><a class="ref-name" href="#tree_sitter-BadTable">tree_sitter.BadTable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L111" target="_blank" rel="noopener" title="tree_sitter.BadTable on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub struct tree_sitter.BadTable { msg: str }
```

<div class="ref-item" id="tree_sitter-CaptureId"><a class="ref-name" href="#tree_sitter-CaptureId">tree_sitter.CaptureId</a><a class="ref-of" href="#of-tree_sitter-CaptureId">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L57" target="_blank" rel="noopener" title="tree_sitter.CaptureId on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub struct tree_sitter.CaptureId
```

Zero-based index of a distinct capture name within a `Query`.

<div class="ref-members" id="of-tree_sitter-CaptureId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tree_sitter-CaptureId-from_u32" data-of="tree_sitter.CaptureId"><a class="ref-name" href="#tree_sitter-CaptureId-from_u32">tree_sitter.CaptureId.from_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L161" target="_blank" rel="noopener" title="tree_sitter.CaptureId.from_u32 on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.CaptureId.from_u32(raw: u32) -> CaptureId
```

Construct a `CaptureId` from a raw `u32` index.

<div class="ref-item" id="tree_sitter-CaptureId-index" data-of="tree_sitter.CaptureId"><a class="ref-name" href="#tree_sitter-CaptureId-index">tree_sitter.CaptureId.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L149" target="_blank" rel="noopener" title="tree_sitter.CaptureId.index on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.CaptureId.index(id: CaptureId) -> u64
```

Return the numeric index of `id`.

<div class="ref-item" id="tree_sitter-CaptureId-raw_u32" data-of="tree_sitter.CaptureId"><a class="ref-name" href="#tree_sitter-CaptureId-raw_u32">tree_sitter.CaptureId.raw_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L155" target="_blank" rel="noopener" title="tree_sitter.CaptureId.raw_u32 on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.CaptureId.raw_u32(id: CaptureId) -> u32
```

Return the raw `u32` capture index.

</div>

<div class="ref-item" id="tree_sitter-CompactScratch"><a class="ref-name" href="#tree_sitter-CompactScratch">tree_sitter.CompactScratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L105" target="_blank" rel="noopener" title="tree_sitter.CompactScratch on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub struct tree_sitter.CompactScratch { remap: std.Vec<u32>, work: std.Vec<u32>, nodes: std.Vec<Node>, children: std.Vec<u32>, dp: std.Vec<i32> }
```

<div class="ref-item" id="tree_sitter-CowEditEntry"><a class="ref-name" href="#tree_sitter-CowEditEntry">tree_sitter.CowEditEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L124" target="_blank" rel="noopener" title="tree_sitter.CowEditEntry on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub struct tree_sitter.CowEditEntry { parent_child_slot: u64, node_id: u32, start_byte: u32, old_end_byte: u32, new_end_byte: u32, start_pt: Point, old_end_pt: Point, new_end_pt: Point }
```

<div class="ref-item" id="tree_sitter-ExtLexer"><a class="ref-name" href="#tree_sitter-ExtLexer">tree_sitter.ExtLexer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood#L33" target="_blank" rel="noopener" title="tree_sitter.ExtLexer on GitHub">pkg/tree_sitter/scanner.blood ↗</a></div>

```blood sig
pub struct tree_sitter.ExtLexer
```

<div class="ref-item" id="tree_sitter-ExtScanner"><a class="ref-name" href="#tree_sitter-ExtScanner">tree_sitter.ExtScanner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood#L59" target="_blank" rel="noopener" title="tree_sitter.ExtScanner on GitHub">pkg/tree_sitter/scanner.blood ↗</a></div>

```blood sig
pub struct tree_sitter.ExtScanner
```

<div class="ref-item" id="tree_sitter-ExtSpan"><a class="ref-name" href="#tree_sitter-ExtSpan">tree_sitter.ExtSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L83" target="_blank" rel="noopener" title="tree_sitter.ExtSpan on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub struct tree_sitter.ExtSpan { off: u32, len: u16 }
```

<div class="ref-item" id="tree_sitter-FieldMapEntry"><a class="ref-name" href="#tree_sitter-FieldMapEntry">tree_sitter.FieldMapEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L43" target="_blank" rel="noopener" title="tree_sitter.FieldMapEntry on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub struct tree_sitter.FieldMapEntry { field_id: u16, child_index: u8, inherited: u8 }
```

<div class="ref-item" id="tree_sitter-FieldMapSlice"><a class="ref-name" href="#tree_sitter-FieldMapSlice">tree_sitter.FieldMapSlice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L37" target="_blank" rel="noopener" title="tree_sitter.FieldMapSlice on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub struct tree_sitter.FieldMapSlice { index: u16, length: u16 }
```

<div class="ref-item" id="tree_sitter-Gss"><a class="ref-name" href="#tree_sitter-Gss">tree_sitter.Gss</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L74" target="_blank" rel="noopener" title="tree_sitter.Gss on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub struct tree_sitter.Gss { nodes: std.Vec<StackNode>, links: std.Vec<StackLink>, heads: std.Vec<StackHead>, slices: std.Vec<GssSlice>, slice_trees: std.Vec<u32>, .. }
```

- `links: std.Vec<StackLink>`: Flat stride-`MAX_LINK_COUNT` link table (`node_id * 8 + i`).

<div class="ref-item" id="tree_sitter-GssSlice"><a class="ref-name" href="#tree_sitter-GssSlice">tree_sitter.GssSlice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L62" target="_blank" rel="noopener" title="tree_sitter.GssSlice on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub struct tree_sitter.GssSlice { version: u32, start: u32, len: u32 }
```

<div class="ref-item" id="tree_sitter-InputEdit"><a class="ref-name" href="#tree_sitter-InputEdit">tree_sitter.InputEdit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L73" target="_blank" rel="noopener" title="tree_sitter.InputEdit on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub struct tree_sitter.InputEdit { start_byte: u32, old_end_byte: u32, new_end_byte: u32, start_point: Point, old_end_point: Point, new_end_point: Point }
```

<div class="ref-item" id="tree_sitter-Language"><a class="ref-name" href="#tree_sitter-Language">tree_sitter.Language</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L144" target="_blank" rel="noopener" title="tree_sitter.Language on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub struct tree_sitter.Language
```

<div class="ref-item" id="tree_sitter-LexDfa"><a class="ref-name" href="#tree_sitter-LexDfa">tree_sitter.LexDfa</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L94" target="_blank" rel="noopener" title="tree_sitter.LexDfa on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub struct tree_sitter.LexDfa
```

<div class="ref-item" id="tree_sitter-LexMode"><a class="ref-name" href="#tree_sitter-LexMode">tree_sitter.LexMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L65" target="_blank" rel="noopener" title="tree_sitter.LexMode on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub struct tree_sitter.LexMode { lex_state: u16, ext_lex_state: u16, reserved_word_set_id: u16 }
```

<div class="ref-item" id="tree_sitter-LexRange"><a class="ref-name" href="#tree_sitter-LexRange">tree_sitter.LexRange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L81" target="_blank" rel="noopener" title="tree_sitter.LexRange on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub struct tree_sitter.LexRange
```

<div class="ref-item" id="tree_sitter-LexState"><a class="ref-name" href="#tree_sitter-LexState">tree_sitter.LexState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L72" target="_blank" rel="noopener" title="tree_sitter.LexState on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub struct tree_sitter.LexState
```

<div class="ref-item" id="tree_sitter-Node"><a class="ref-name" href="#tree_sitter-Node">tree_sitter.Node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L43" target="_blank" rel="noopener" title="tree_sitter.Node on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub struct tree_sitter.Node
```

Strictly 32-byte CST node (2 nodes per 64-byte cache line).
For leaves without `FLAG_HAS_NEWLINE`, `children_start` stores the auxiliary word
(`ext_span_idx` when `FLAG_IS_EXT_LEAF`, `lookahead_char` when `FLAG_IS_ERROR`, else `NODE_NONE`).
For leaves with `FLAG_HAS_NEWLINE`, `tree.children[children_start..+4]` holds `PointExtent`,
followed by the optional 5th auxiliary word when `FLAG_IS_EXT_LEAF` or `FLAG_IS_ERROR` is set.

<div class="ref-item" id="tree_sitter-NoProperties"><a class="ref-name" href="#tree_sitter-NoProperties">tree_sitter.NoProperties</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2295" target="_blank" rel="noopener" title="tree_sitter.NoProperties on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub struct tree_sitter.NoProperties
```

Default `PropertyProvider` reporting all properties absent (`#is-not?` passes, `#is?` fails).

<div class="ref-item" id="tree_sitter-NoRegexMatcher"><a class="ref-name" href="#tree_sitter-NoRegexMatcher">tree_sitter.NoRegexMatcher</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2278" target="_blank" rel="noopener" title="tree_sitter.NoRegexMatcher on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub struct tree_sitter.NoRegexMatcher
```

Default `TextMatcher` returning `false` for every regex predicate when no regex engine is wired.

<div class="ref-item" id="tree_sitter-Parser"><a class="ref-name" href="#tree_sitter-Parser">tree_sitter.Parser</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/parser.blood#L45" target="_blank" rel="noopener" title="tree_sitter.Parser on GitHub">pkg/tree_sitter/parser.blood ↗</a></div>

```blood sig
pub struct tree_sitter.Parser { det_last_ext: u32, gss: Gss, scanner: ExtScanner, ext_buf: std.Vec<u8>, cache_token: u32, cache_pos: u32, cache_last_ext: u32, reuse_last_ext: u32, trailing_extras: std.Vec<u32>, trailing_extras2: std.Vec<u32>, tmp_children: std.Vec<u32>, bal_stack: std.Vec<u32>, rot_stack: std.Vec<u32>, edit_stack: std.Vec<CowEditEntry>, cmp_stack: std.Vec<u32>, cmp_left: std.Vec<u32>, cmp_right: std.Vec<u32>, cmp_rep: std.Vec<u32>, compact: CompactScratch, finished_tree: u32, accept_count: u32, last_reused_nodes: u64, last_lexed_tokens: u64, .. }
```

- `last_reused_nodes: u64`: Count of subtrees reused during the most recent parse.
- `last_lexed_tokens: u64`: Count of tokens freshly lexed during the most recent parse.

<div class="ref-item" id="tree_sitter-PatternId"><a class="ref-name" href="#tree_sitter-PatternId">tree_sitter.PatternId</a><a class="ref-of" href="#of-tree_sitter-PatternId">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L51" target="_blank" rel="noopener" title="tree_sitter.PatternId on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub struct tree_sitter.PatternId
```

Zero-based index of a compiled pattern within a `Query`.

<div class="ref-members" id="of-tree_sitter-PatternId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tree_sitter-PatternId-from_u16" data-of="tree_sitter.PatternId"><a class="ref-name" href="#tree_sitter-PatternId-from_u16">tree_sitter.PatternId.from_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L143" target="_blank" rel="noopener" title="tree_sitter.PatternId.from_u16 on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.PatternId.from_u16(raw: u16) -> PatternId
```

Construct a `PatternId` from a raw `u16` index.

<div class="ref-item" id="tree_sitter-PatternId-index" data-of="tree_sitter.PatternId"><a class="ref-name" href="#tree_sitter-PatternId-index">tree_sitter.PatternId.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L131" target="_blank" rel="noopener" title="tree_sitter.PatternId.index on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.PatternId.index(id: PatternId) -> u64
```

Return the numeric index of `id`.

<div class="ref-item" id="tree_sitter-PatternId-raw_u16" data-of="tree_sitter.PatternId"><a class="ref-name" href="#tree_sitter-PatternId-raw_u16">tree_sitter.PatternId.raw_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L137" target="_blank" rel="noopener" title="tree_sitter.PatternId.raw_u16 on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.PatternId.raw_u16(id: PatternId) -> u16
```

Return the raw `u16` pattern index.

</div>

<div class="ref-item" id="tree_sitter-Point"><a class="ref-name" href="#tree_sitter-Point">tree_sitter.Point</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L59" target="_blank" rel="noopener" title="tree_sitter.Point on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub struct tree_sitter.Point { row: u32, col: u32 }
```

<div class="ref-item" id="tree_sitter-PointExtent"><a class="ref-name" href="#tree_sitter-PointExtent">tree_sitter.PointExtent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L65" target="_blank" rel="noopener" title="tree_sitter.PointExtent on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub struct tree_sitter.PointExtent { pad_row: u32, pad_col: u32, size_row: u32, size_col: u32 }
```

<div class="ref-item" id="tree_sitter-Query"><a class="ref-name" href="#tree_sitter-Query">tree_sitter.Query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L388" target="_blank" rel="noopener" title="tree_sitter.Query on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub struct tree_sitter.Query
```

Compiled Tree-sitter query. Reusable across trees and cursors; mutate only via
`query_disable_pattern` and `query_disable_capture`.

<div class="ref-item" id="tree_sitter-QueryCapture"><a class="ref-name" href="#tree_sitter-QueryCapture">tree_sitter.QueryCapture</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L66" target="_blank" rel="noopener" title="tree_sitter.QueryCapture on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub struct tree_sitter.QueryCapture { node: QueryNode, capture: CaptureId }
```

One captured node within a `QueryMatch`.

<div class="ref-item" id="tree_sitter-QueryCaptureHit"><a class="ref-name" href="#tree_sitter-QueryCaptureHit">tree_sitter.QueryCaptureHit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L83" target="_blank" rel="noopener" title="tree_sitter.QueryCaptureHit on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub struct tree_sitter.QueryCaptureHit { info: QueryMatch, capture_index: u16 }
```

One capture returned in document order by `query_cursor_next_capture`.

<div class="ref-item" id="tree_sitter-QueryCursor"><a class="ref-name" href="#tree_sitter-QueryCursor">tree_sitter.QueryCursor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L195" target="_blank" rel="noopener" title="tree_sitter.QueryCursor on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub struct tree_sitter.QueryCursor
```

Reusable stateful cursor executing compiled `Query` objects against `Tree`s.
Holds no borrowed references; callers must pass the same `(q, tree, lang)` throughout an
`exec`..exhaustion run without clearing or compacting `tree`.

<div class="ref-item" id="tree_sitter-QueryMatch"><a class="ref-name" href="#tree_sitter-QueryMatch">tree_sitter.QueryMatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L74" target="_blank" rel="noopener" title="tree_sitter.QueryMatch on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub struct tree_sitter.QueryMatch { id: u32, pattern: PatternId, capture_count: u16, .. }
```

One completed (or definite in-progress) match returned by `query_cursor_next_match` or
wrapped inside `QueryCaptureHit`. Read its captures with `query_cursor_captures(c, m)`.

<div class="ref-item" id="tree_sitter-QueryNode"><a class="ref-name" href="#tree_sitter-QueryNode">tree_sitter.QueryNode</a><a class="ref-of" href="#of-tree_sitter-QueryNode">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L20" target="_blank" rel="noopener" title="tree_sitter.QueryNode on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub struct tree_sitter.QueryNode { id: u32, start_byte: u32, end_byte: u32, start_point: Point, end_point: Point, symbol: u16, alias_symbol: u16, flags: u16, .. }
```

Resolved, copyable handle to one visible CST node occurrence (analogous to C `TSNode`).
Valid while `tree` is not cleared or compacted (`parse_incremental_from` preserves frozen ids).

<div class="ref-members" id="of-tree_sitter-QueryNode">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tree_sitter-QueryNode-is_error" data-of="tree_sitter.QueryNode"><a class="ref-name" href="#tree_sitter-QueryNode-is_error">tree_sitter.QueryNode.is_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L53" target="_blank" rel="noopener" title="tree_sitter.QueryNode.is_error on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.QueryNode.is_error(n: QueryNode) -> bool
```

Return whether `n` is an `ERROR` node.

<div class="ref-item" id="tree_sitter-QueryNode-is_extra" data-of="tree_sitter.QueryNode"><a class="ref-name" href="#tree_sitter-QueryNode-is_extra">tree_sitter.QueryNode.is_extra</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L47" target="_blank" rel="noopener" title="tree_sitter.QueryNode.is_extra on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.QueryNode.is_extra(n: QueryNode) -> bool
```

Return whether `n` is an extra node (such as whitespace or a comment).

<div class="ref-item" id="tree_sitter-QueryNode-is_missing" data-of="tree_sitter.QueryNode"><a class="ref-name" href="#tree_sitter-QueryNode-is_missing">tree_sitter.QueryNode.is_missing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L41" target="_blank" rel="noopener" title="tree_sitter.QueryNode.is_missing on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.QueryNode.is_missing(n: QueryNode) -> bool
```

Return whether `n` is a synthetic `MISSING` node.

<div class="ref-item" id="tree_sitter-QueryNode-is_named" data-of="tree_sitter.QueryNode"><a class="ref-name" href="#tree_sitter-QueryNode-is_named">tree_sitter.QueryNode.is_named</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L35" target="_blank" rel="noopener" title="tree_sitter.QueryNode.is_named on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.QueryNode.is_named(n: QueryNode) -> bool
```

Return whether `n` is a named visible node (after applying any parent-assigned alias).

<div class="ref-item" id="tree_sitter-QueryNode-kind_symbol" data-of="tree_sitter.QueryNode"><a class="ref-name" href="#tree_sitter-QueryNode-kind_symbol">tree_sitter.QueryNode.kind_symbol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L60" target="_blank" rel="noopener" title="tree_sitter.QueryNode.kind_symbol on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.QueryNode.kind_symbol(n: QueryNode) -> u16
```

Return `n.alias_symbol` when aliased, or `n.symbol` otherwise (matches `ts_node_symbol`
prior to `public_symbol` canonicalization).

</div>

<div class="ref-item" id="tree_sitter-QueryProperty"><a class="ref-name" href="#tree_sitter-QueryProperty">tree_sitter.QueryProperty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L122" target="_blank" rel="noopener" title="tree_sitter.QueryProperty on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub struct tree_sitter.QueryProperty { kind: PropertyKind, key: StringId, value: std.Option<StringId>, capture: std.Option<CaptureId> }
```

Parsed `#set!`, `#is?`, or `#is-not?` property predicate entry.

<div class="ref-item" id="tree_sitter-StackHead"><a class="ref-name" href="#tree_sitter-StackHead">tree_sitter.StackHead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L39" target="_blank" rel="noopener" title="tree_sitter.StackHead on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub struct tree_sitter.StackHead { node: u32, node_count_at_last_error: u32, last_ext_token: u32, lookahead_paused: u32, status: u8 }
```

<div class="ref-item" id="tree_sitter-StackLink"><a class="ref-name" href="#tree_sitter-StackLink">tree_sitter.StackLink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L22" target="_blank" rel="noopener" title="tree_sitter.StackLink on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub struct tree_sitter.StackLink { node: u32, subtree: u32, is_pending: bool }
```

<div class="ref-item" id="tree_sitter-StackNode"><a class="ref-name" href="#tree_sitter-StackNode">tree_sitter.StackNode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L29" target="_blank" rel="noopener" title="tree_sitter.StackNode on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub struct tree_sitter.StackNode { state: u16, link_count: u16, pos: u32, error_cost: u32, node_count: u32, dyn_prec: i32 }
```

<div class="ref-item" id="tree_sitter-StringId"><a class="ref-name" href="#tree_sitter-StringId">tree_sitter.StringId</a><a class="ref-of" href="#of-tree_sitter-StringId">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L63" target="_blank" rel="noopener" title="tree_sitter.StringId on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub struct tree_sitter.StringId
```

Zero-based index of a distinct predicate string literal or operator within a `Query`.

<div class="ref-members" id="of-tree_sitter-StringId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tree_sitter-StringId-from_u32" data-of="tree_sitter.StringId"><a class="ref-name" href="#tree_sitter-StringId-from_u32">tree_sitter.StringId.from_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L179" target="_blank" rel="noopener" title="tree_sitter.StringId.from_u32 on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.StringId.from_u32(raw: u32) -> StringId
```

Construct a `StringId` from a raw `u32` index.

<div class="ref-item" id="tree_sitter-StringId-index" data-of="tree_sitter.StringId"><a class="ref-name" href="#tree_sitter-StringId-index">tree_sitter.StringId.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L167" target="_blank" rel="noopener" title="tree_sitter.StringId.index on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.StringId.index(id: StringId) -> u64
```

Return the numeric index of `id`.

<div class="ref-item" id="tree_sitter-StringId-raw_u32" data-of="tree_sitter.StringId"><a class="ref-name" href="#tree_sitter-StringId-raw_u32">tree_sitter.StringId.raw_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L173" target="_blank" rel="noopener" title="tree_sitter.StringId.raw_u32 on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.StringId.raw_u32(id: StringId) -> u32
```

Return the raw `u32` string index.

</div>

<div class="ref-item" id="tree_sitter-StrSpan"><a class="ref-name" href="#tree_sitter-StrSpan">tree_sitter.StrSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L106" target="_blank" rel="noopener" title="tree_sitter.StrSpan on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub struct tree_sitter.StrSpan { off: u32, len: u16 }
```

<div class="ref-item" id="tree_sitter-Tree"><a class="ref-name" href="#tree_sitter-Tree">tree_sitter.Tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L88" target="_blank" rel="noopener" title="tree_sitter.Tree on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub struct tree_sitter.Tree
```

<div class="ref-item" id="tree_sitter-TreeStats"><a class="ref-name" href="#tree_sitter-TreeStats">tree_sitter.TreeStats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L1541" target="_blank" rel="noopener" title="tree_sitter.TreeStats on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub struct tree_sitter.TreeStats { visible: u64, named: u64 }
```

<div class="ref-item" id="tree_sitter-Utf8Char"><a class="ref-name" href="#tree_sitter-Utf8Char">tree_sitter.Utf8Char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood#L4" target="_blank" rel="noopener" title="tree_sitter.Utf8Char on GitHub">pkg/tree_sitter/scanner.blood ↗</a></div>

```blood sig
pub struct tree_sitter.Utf8Char { cp: u32, width: u32, valid: bool }
```


## Enums

<div class="ref-item" id="tree_sitter-Action"><a class="ref-name" href="#tree_sitter-Action">tree_sitter.Action</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L57" target="_blank" rel="noopener" title="tree_sitter.Action on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub enum tree_sitter.Action { Shift { state: u16, extra: bool, repetition: bool }, Reduce { symbol: u16, child_count: u8, production_id: u16, dyn_prec: i16 }, Accept, Recover }
```

<div class="ref-item" id="tree_sitter-PropertyKind"><a class="ref-name" href="#tree_sitter-PropertyKind">tree_sitter.PropertyKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L114" target="_blank" rel="noopener" title="tree_sitter.PropertyKind on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub enum tree_sitter.PropertyKind { Set, AssertTrue, AssertFalse }
```

Directive kind extracted by `query_pattern_properties_into`.

<div class="ref-item" id="tree_sitter-Quantifier"><a class="ref-name" href="#tree_sitter-Quantifier">tree_sitter.Quantifier</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L96" target="_blank" rel="noopener" title="tree_sitter.Quantifier on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub enum tree_sitter.Quantifier { Zero, ZeroOrOne, ZeroOrMore, One, OneOrMore }
```

Static capture multiplicity for a `(PatternId, CaptureId)` pair (matches `TSQuantifier`).

<div class="ref-item" id="tree_sitter-QueryErrorKind"><a class="ref-name" href="#tree_sitter-QueryErrorKind">tree_sitter.QueryErrorKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L69" target="_blank" rel="noopener" title="tree_sitter.QueryErrorKind on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub enum tree_sitter.QueryErrorKind { Syntax, NodeType, Field, Capture, Structure, Language }
```

Category of error reported by `query_new` / `query_new_bytes`.

<div class="ref-item" id="tree_sitter-QueryPredicateStep"><a class="ref-name" href="#tree_sitter-QueryPredicateStep">tree_sitter.QueryPredicateStep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L106" target="_blank" rel="noopener" title="tree_sitter.QueryPredicateStep on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub enum tree_sitter.QueryPredicateStep { Done, Capture (CaptureId), Text (StringId) }
```

One element in a pattern's flat predicate stream (matches `TSQueryPredicateStep`).

<div class="ref-item" id="tree_sitter-ScannerKind"><a class="ref-name" href="#tree_sitter-ScannerKind">tree_sitter.ScannerKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood#L53" target="_blank" rel="noopener" title="tree_sitter.ScannerKind on GitHub">pkg/tree_sitter/scanner.blood ↗</a></div>

```blood sig
pub enum tree_sitter.ScannerKind { None, JavaScript }
```

<div class="ref-item" id="tree_sitter-SymbolType"><a class="ref-name" href="#tree_sitter-SymbolType">tree_sitter.SymbolType</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L87" target="_blank" rel="noopener" title="tree_sitter.SymbolType on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub enum tree_sitter.SymbolType { Regular, Anonymous, Supertype, Auxiliary }
```

Visibility/role classification of a grammar symbol (matches `TSSymbolType`).


## Functions

<div class="ref-item" id="tree_sitter-compact_scratch_new"><a class="ref-name" href="#tree_sitter-compact_scratch_new">tree_sitter.compact_scratch_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L113" target="_blank" rel="noopener" title="tree_sitter.compact_scratch_new on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.compact_scratch_new() -> CompactScratch
```

<div class="ref-item" id="tree_sitter-decode_utf8"><a class="ref-name" href="#tree_sitter-decode_utf8">tree_sitter.decode_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood#L20" target="_blank" rel="noopener" title="tree_sitter.decode_utf8 on GitHub">pkg/tree_sitter/scanner.blood ↗</a></div>

```blood sig
pub fn tree_sitter.decode_utf8(src: [u8], pos: u64) -> Utf8Char
```

<div class="ref-item" id="tree_sitter-dfa_range_action"><a class="ref-name" href="#tree_sitter-dfa_range_action">tree_sitter.dfa_range_action</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L1154" target="_blank" rel="noopener" title="tree_sitter.dfa_range_action on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub fn tree_sitter.dfa_range_action(dfa: LexDfa, ls: LexState, cp: u32) -> u16
```

<div class="ref-item" id="tree_sitter-ext_lexer_start"><a class="ref-name" href="#tree_sitter-ext_lexer_start">tree_sitter.ext_lexer_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood#L119" target="_blank" rel="noopener" title="tree_sitter.ext_lexer_start on GitHub">pkg/tree_sitter/scanner.blood ↗</a></div>

```blood sig
pub fn tree_sitter.ext_lexer_start(src: [u8], start_pos: u32) -> ExtLexer
```

<div class="ref-item" id="tree_sitter-ext_scanner_deserialize"><a class="ref-name" href="#tree_sitter-ext_scanner_deserialize">tree_sitter.ext_scanner_deserialize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood#L95" target="_blank" rel="noopener" title="tree_sitter.ext_scanner_deserialize on GitHub">pkg/tree_sitter/scanner.blood ↗</a></div>

```blood sig
pub fn tree_sitter.ext_scanner_deserialize(mut s: ExtScanner, _bytes: [u8])
```

<div class="ref-item" id="tree_sitter-ext_scanner_for_lang"><a class="ref-name" href="#tree_sitter-ext_scanner_for_lang">tree_sitter.ext_scanner_for_lang</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood#L63" target="_blank" rel="noopener" title="tree_sitter.ext_scanner_for_lang on GitHub">pkg/tree_sitter/scanner.blood ↗</a></div>

```blood sig
pub fn tree_sitter.ext_scanner_for_lang(lang: Language) -> ExtScanner
```

<div class="ref-item" id="tree_sitter-ext_scanner_is_supported"><a class="ref-name" href="#tree_sitter-ext_scanner_is_supported">tree_sitter.ext_scanner_is_supported</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood#L73" target="_blank" rel="noopener" title="tree_sitter.ext_scanner_is_supported on GitHub">pkg/tree_sitter/scanner.blood ↗</a></div>

```blood sig
pub fn tree_sitter.ext_scanner_is_supported(lang: Language) -> bool
```

<div class="ref-item" id="tree_sitter-ext_scanner_reset"><a class="ref-name" href="#tree_sitter-ext_scanner_reset">tree_sitter.ext_scanner_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood#L81" target="_blank" rel="noopener" title="tree_sitter.ext_scanner_reset on GitHub">pkg/tree_sitter/scanner.blood ↗</a></div>

```blood sig
pub fn tree_sitter.ext_scanner_reset(mut _s: ExtScanner)
```

<div class="ref-item" id="tree_sitter-ext_scanner_scan"><a class="ref-name" href="#tree_sitter-ext_scanner_scan">tree_sitter.ext_scanner_scan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood#L550" target="_blank" rel="noopener" title="tree_sitter.ext_scanner_scan on GitHub">pkg/tree_sitter/scanner.blood ↗</a></div>

```blood sig
pub fn tree_sitter.ext_scanner_scan(mut s: ExtScanner, lang: Language, ext_lex_state: u16, mut lex: ExtLexer, src: [u8]) -> bool
```

<div class="ref-item" id="tree_sitter-ext_scanner_serialize"><a class="ref-name" href="#tree_sitter-ext_scanner_serialize">tree_sitter.ext_scanner_serialize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood#L86" target="_blank" rel="noopener" title="tree_sitter.ext_scanner_serialize on GitHub">pkg/tree_sitter/scanner.blood ↗</a></div>

```blood sig
pub fn tree_sitter.ext_scanner_serialize(s: ExtScanner, mut buf: Vec<u8>)
```

<div class="ref-item" id="tree_sitter-gss_alloc_node"><a class="ref-name" href="#tree_sitter-gss_alloc_node">tree_sitter.gss_alloc_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L143" target="_blank" rel="noopener" title="tree_sitter.gss_alloc_node on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_alloc_node(mut g: Gss, tree: Tree, prev: u32, subtree: u32, is_pending: bool, state: u16) -> u32
```

<div class="ref-item" id="tree_sitter-gss_can_merge"><a class="ref-name" href="#tree_sitter-gss_can_merge">tree_sitter.gss_can_merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L414" target="_blank" rel="noopener" title="tree_sitter.gss_can_merge on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_can_merge(g: Gss, tree: Tree, v1: u32, v2: u32) -> bool
```

<div class="ref-item" id="tree_sitter-gss_clear"><a class="ref-name" href="#tree_sitter-gss_clear">tree_sitter.gss_clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L105" target="_blank" rel="noopener" title="tree_sitter.gss_clear on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_clear(mut g: Gss)
```

<div class="ref-item" id="tree_sitter-gss_error_cost"><a class="ref-name" href="#tree_sitter-gss_error_cost">tree_sitter.gss_error_cost</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L704" target="_blank" rel="noopener" title="tree_sitter.gss_error_cost on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_error_cost(g: Gss, version: u32) -> u32
```

<div class="ref-item" id="tree_sitter-gss_halt"><a class="ref-name" href="#tree_sitter-gss_halt">tree_sitter.gss_halt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L683" target="_blank" rel="noopener" title="tree_sitter.gss_halt on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_halt(mut g: Gss, version: u32)
```

<div class="ref-item" id="tree_sitter-gss_halted_count"><a class="ref-name" href="#tree_sitter-gss_halted_count">tree_sitter.gss_halted_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L692" target="_blank" rel="noopener" title="tree_sitter.gss_halted_count on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_halted_count(g: Gss) -> u32
```

<div class="ref-item" id="tree_sitter-gss_has_advanced_since_error"><a class="ref-name" href="#tree_sitter-gss_has_advanced_since_error">tree_sitter.gss_has_advanced_since_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L733" target="_blank" rel="noopener" title="tree_sitter.gss_has_advanced_since_error on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_has_advanced_since_error(g: Gss, tree: Tree, version: u32) -> bool
```

<div class="ref-item" id="tree_sitter-gss_merge"><a class="ref-name" href="#tree_sitter-gss_merge">tree_sitter.gss_merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L453" target="_blank" rel="noopener" title="tree_sitter.gss_merge on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_merge(mut g: Gss, tree: Tree, v1: u32, v2: u32) -> bool
```

<div class="ref-item" id="tree_sitter-gss_new"><a class="ref-name" href="#tree_sitter-gss_new">tree_sitter.gss_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L89" target="_blank" rel="noopener" title="tree_sitter.gss_new on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_new() -> Gss
```

<div class="ref-item" id="tree_sitter-gss_node_count_since_error"><a class="ref-name" href="#tree_sitter-gss_node_count_since_error">tree_sitter.gss_node_count_since_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L720" target="_blank" rel="noopener" title="tree_sitter.gss_node_count_since_error on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_node_count_since_error(mut g: Gss, version: u32) -> u32
```

<div class="ref-item" id="tree_sitter-gss_pause"><a class="ref-name" href="#tree_sitter-gss_pause">tree_sitter.gss_pause</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L673" target="_blank" rel="noopener" title="tree_sitter.gss_pause on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_pause(mut g: Gss, version: u32, lookahead: u32)
```

<div class="ref-item" id="tree_sitter-gss_pop_all"><a class="ref-name" href="#tree_sitter-gss_pop_all">tree_sitter.gss_pop_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L669" target="_blank" rel="noopener" title="tree_sitter.gss_pop_all on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_pop_all(mut g: Gss, tree: Tree, version: u32)
```

<div class="ref-item" id="tree_sitter-gss_pop_count"><a class="ref-name" href="#tree_sitter-gss_pop_count">tree_sitter.gss_pop_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L646" target="_blank" rel="noopener" title="tree_sitter.gss_pop_count on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_pop_count(mut g: Gss, tree: Tree, version: u32, count: u32)
```

<div class="ref-item" id="tree_sitter-gss_pop_pending"><a class="ref-name" href="#tree_sitter-gss_pop_pending">tree_sitter.gss_pop_pending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L650" target="_blank" rel="noopener" title="tree_sitter.gss_pop_pending on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_pop_pending(mut g: Gss, tree: Tree, version: u32)
```

<div class="ref-item" id="tree_sitter-gss_push"><a class="ref-name" href="#tree_sitter-gss_push">tree_sitter.gss_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L173" target="_blank" rel="noopener" title="tree_sitter.gss_push on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_push(mut g: Gss, tree: Tree, version: u32, subtree: u32, is_pending: bool, state: u16)
```

<div class="ref-item" id="tree_sitter-gss_remove_version"><a class="ref-name" href="#tree_sitter-gss_remove_version">tree_sitter.gss_remove_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L432" target="_blank" rel="noopener" title="tree_sitter.gss_remove_version on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_remove_version(mut g: Gss, version: u32)
```

<div class="ref-item" id="tree_sitter-gss_renumber_version"><a class="ref-name" href="#tree_sitter-gss_renumber_version">tree_sitter.gss_renumber_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L436" target="_blank" rel="noopener" title="tree_sitter.gss_renumber_version on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_renumber_version(mut g: Gss, v1: u32, v2: u32)
```

<div class="ref-item" id="tree_sitter-gss_swap_versions"><a class="ref-name" href="#tree_sitter-gss_swap_versions">tree_sitter.gss_swap_versions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L445" target="_blank" rel="noopener" title="tree_sitter.gss_swap_versions on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub fn tree_sitter.gss_swap_versions(mut g: Gss, v1: u32, v2: u32)
```

<div class="ref-item" id="tree_sitter-hidden_vis_child_count"><a class="ref-name" href="#tree_sitter-hidden_vis_child_count">tree_sitter.hidden_vis_child_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L334" target="_blank" rel="noopener" title="tree_sitter.hidden_vis_child_count on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.hidden_vis_child_count(tree: Tree, n: Node) -> u32
```

<div class="ref-item" id="tree_sitter-lang_abi_version"><a class="ref-name" href="#tree_sitter-lang_abi_version">tree_sitter.lang_abi_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L199" target="_blank" rel="noopener" title="tree_sitter.lang_abi_version on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_abi_version(lang: Language) -> u32
```

Return the Tree-sitter ABI version of `lang` (14 or 15).

<div class="ref-item" id="tree_sitter-lang_action_entry"><a class="ref-name" href="#tree_sitter-lang_action_entry">tree_sitter.lang_action_entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L1082" target="_blank" rel="noopener" title="tree_sitter.lang_action_entry on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_action_entry(lang: Language, state: u16, symbol: u16) -> ActionEntry
```

<div class="ref-item" id="tree_sitter-lang_ext_valid"><a class="ref-name" href="#tree_sitter-lang_ext_valid">tree_sitter.lang_ext_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L1197" target="_blank" rel="noopener" title="tree_sitter.lang_ext_valid on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_ext_valid(lang: Language, ext_lex_state: u16, tok_idx: u16) -> bool
```

<div class="ref-item" id="tree_sitter-lang_field_count"><a class="ref-name" href="#tree_sitter-lang_field_count">tree_sitter.lang_field_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L298" target="_blank" rel="noopener" title="tree_sitter.lang_field_count on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_field_count(lang: Language) -> u32
```

Return the number of named fields in `lang` (excluding slot 0).

<div class="ref-item" id="tree_sitter-lang_field_id_for_name"><a class="ref-name" href="#tree_sitter-lang_field_id_for_name">tree_sitter.lang_field_id_for_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L311" target="_blank" rel="noopener" title="tree_sitter.lang_field_id_for_name on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_field_id_for_name(lang: Language, name: [u8]) -> Option<u16>
```

Look up a 1-based field id by `name` (matches `ts_language_field_id_for_name`).

<div class="ref-item" id="tree_sitter-lang_field_name"><a class="ref-name" href="#tree_sitter-lang_field_name">tree_sitter.lang_field_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L303" target="_blank" rel="noopener" title="tree_sitter.lang_field_name on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_field_name(lang: Language, id: u16) -> Option<[u8]> from { lang }
```

Return the field name bytes for 1-based `id`, or `.None` if `id == 0` or out of range.

<div class="ref-item" id="tree_sitter-lang_has_actions"><a class="ref-name" href="#tree_sitter-lang_has_actions">tree_sitter.lang_has_actions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L1092" target="_blank" rel="noopener" title="tree_sitter.lang_has_actions on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_has_actions(lang: Language, state: u16, symbol: u16) -> bool
```

<div class="ref-item" id="tree_sitter-lang_is_reserved_word"><a class="ref-name" href="#tree_sitter-lang_is_reserved_word">tree_sitter.lang_is_reserved_word</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L1101" target="_blank" rel="noopener" title="tree_sitter.lang_is_reserved_word on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_is_reserved_word(lang: Language, state: u16, symbol: u16) -> bool
```

<div class="ref-item" id="tree_sitter-lang_lookup"><a class="ref-name" href="#tree_sitter-lang_lookup">tree_sitter.lang_lookup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L1073" target="_blank" rel="noopener" title="tree_sitter.lang_lookup on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_lookup(lang: Language, state: u16, symbol: u16) -> u16
```

<div class="ref-item" id="tree_sitter-lang_name"><a class="ref-name" href="#tree_sitter-lang_name">tree_sitter.lang_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L205" target="_blank" rel="noopener" title="tree_sitter.lang_name on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_name(lang: Language) -> [u8] from { lang }
```

Return the grammar's UTF-8 name bytes.

<div class="ref-item" id="tree_sitter-lang_name_eq"><a class="ref-name" href="#tree_sitter-lang_name_eq">tree_sitter.lang_name_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L1033" target="_blank" rel="noopener" title="tree_sitter.lang_name_eq on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_name_eq(lang: Language, expected: str) -> bool
```

<div class="ref-item" id="tree_sitter-lang_next_state"><a class="ref-name" href="#tree_sitter-lang_next_state">tree_sitter.lang_next_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L1140" target="_blank" rel="noopener" title="tree_sitter.lang_next_state on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_next_state(lang: Language, state: u16, symbol: u16) -> u16
```

<div class="ref-item" id="tree_sitter-lang_symbol_count"><a class="ref-name" href="#tree_sitter-lang_symbol_count">tree_sitter.lang_symbol_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L211" target="_blank" rel="noopener" title="tree_sitter.lang_symbol_count on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_symbol_count(lang: Language) -> u32
```

Return `symbol_count + alias_count` (matches `ts_language_symbol_count`).

<div class="ref-item" id="tree_sitter-lang_symbol_for_name"><a class="ref-name" href="#tree_sitter-lang_symbol_for_name">tree_sitter.lang_symbol_for_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L277" target="_blank" rel="noopener" title="tree_sitter.lang_symbol_for_name on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_symbol_for_name(lang: Language, name: [u8], is_named: bool) -> Option<u16>
```

Look up a visible or supertype symbol by `(name, is_named)`, returning the lowest-index
canonical symbol id (matches `ts_language_symbol_for_name`).

<div class="ref-item" id="tree_sitter-lang_symbol_name"><a class="ref-name" href="#tree_sitter-lang_symbol_name">tree_sitter.lang_symbol_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L230" target="_blank" rel="noopener" title="tree_sitter.lang_symbol_name on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_symbol_name(lang: Language, sym: u16) -> Option<[u8]> from { lang }
```

Return the decoded name bytes of `sym`, including `"ERROR"` and `"_ERROR"`.

<div class="ref-item" id="tree_sitter-lang_symbol_type"><a class="ref-name" href="#tree_sitter-lang_symbol_type">tree_sitter.lang_symbol_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L262" target="_blank" rel="noopener" title="tree_sitter.lang_symbol_type on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.lang_symbol_type(lang: Language, sym: u16) -> SymbolType
```

Return the `SymbolType` of `sym` (matches `ts_language_symbol_type`).

<div class="ref-item" id="tree_sitter-leaf_aux"><a class="ref-name" href="#tree_sitter-leaf_aux">tree_sitter.leaf_aux</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L293" target="_blank" rel="noopener" title="tree_sitter.leaf_aux on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.leaf_aux(tree: Tree, n: Node) -> u32
```

<div class="ref-item" id="tree_sitter-load_language"><a class="ref-name" href="#tree_sitter-load_language">tree_sitter.load_language</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L872" target="_blank" rel="noopener" title="tree_sitter.load_language on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub fn tree_sitter.load_language(data: [u8]) -> Language fails { BadTable }
```

<div class="ref-item" id="tree_sitter-node_child_count"><a class="ref-name" href="#tree_sitter-node_child_count">tree_sitter.node_child_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L274" target="_blank" rel="noopener" title="tree_sitter.node_child_count on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_child_count(tree: Tree, n: Node) -> u32
```

<div class="ref-item" id="tree_sitter-node_children_start"><a class="ref-name" href="#tree_sitter-node_children_start">tree_sitter.node_children_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L283" target="_blank" rel="noopener" title="tree_sitter.node_children_start on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_children_start(n: Node) -> u64
```

<div class="ref-item" id="tree_sitter-node_depends_on_col"><a class="ref-name" href="#tree_sitter-node_depends_on_col">tree_sitter.node_depends_on_col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L259" target="_blank" rel="noopener" title="tree_sitter.node_depends_on_col on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_depends_on_col(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_dyn_prec"><a class="ref-name" href="#tree_sitter-node_dyn_prec">tree_sitter.node_dyn_prec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L353" target="_blank" rel="noopener" title="tree_sitter.node_dyn_prec on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_dyn_prec(tree: Tree, id: u32) -> i32
```

<div class="ref-item" id="tree_sitter-node_has_changes"><a class="ref-name" href="#tree_sitter-node_has_changes">tree_sitter.node_has_changes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L219" target="_blank" rel="noopener" title="tree_sitter.node_has_changes on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_has_changes(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_has_error"><a class="ref-name" href="#tree_sitter-node_has_error">tree_sitter.node_has_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L239" target="_blank" rel="noopener" title="tree_sitter.node_has_error on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_has_error(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_has_ext_token"><a class="ref-name" href="#tree_sitter-node_has_ext_token">tree_sitter.node_has_ext_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L249" target="_blank" rel="noopener" title="tree_sitter.node_has_ext_token on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_has_ext_token(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_is_error"><a class="ref-name" href="#tree_sitter-node_is_error">tree_sitter.node_is_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L224" target="_blank" rel="noopener" title="tree_sitter.node_is_error on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_is_error(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_is_ext_leaf"><a class="ref-name" href="#tree_sitter-node_is_ext_leaf">tree_sitter.node_is_ext_leaf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L254" target="_blank" rel="noopener" title="tree_sitter.node_is_ext_leaf on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_is_ext_leaf(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_is_extra"><a class="ref-name" href="#tree_sitter-node_is_extra">tree_sitter.node_is_extra</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L214" target="_blank" rel="noopener" title="tree_sitter.node_is_extra on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_is_extra(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_is_fragile"><a class="ref-name" href="#tree_sitter-node_is_fragile">tree_sitter.node_is_fragile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L234" target="_blank" rel="noopener" title="tree_sitter.node_is_fragile on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_is_fragile(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_is_keyword"><a class="ref-name" href="#tree_sitter-node_is_keyword">tree_sitter.node_is_keyword</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L244" target="_blank" rel="noopener" title="tree_sitter.node_is_keyword on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_is_keyword(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_is_missing"><a class="ref-name" href="#tree_sitter-node_is_missing">tree_sitter.node_is_missing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L229" target="_blank" rel="noopener" title="tree_sitter.node_is_missing on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_is_missing(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_is_named"><a class="ref-name" href="#tree_sitter-node_is_named">tree_sitter.node_is_named</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L209" target="_blank" rel="noopener" title="tree_sitter.node_is_named on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_is_named(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_is_repetition"><a class="ref-name" href="#tree_sitter-node_is_repetition">tree_sitter.node_is_repetition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L264" target="_blank" rel="noopener" title="tree_sitter.node_is_repetition on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_is_repetition(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_is_visible"><a class="ref-name" href="#tree_sitter-node_is_visible">tree_sitter.node_is_visible</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L204" target="_blank" rel="noopener" title="tree_sitter.node_is_visible on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_is_visible(n: Node) -> bool
```

<div class="ref-item" id="tree_sitter-node_point_extent"><a class="ref-name" href="#tree_sitter-node_point_extent">tree_sitter.node_point_extent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L341" target="_blank" rel="noopener" title="tree_sitter.node_point_extent on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_point_extent(tree: Tree, n: Node) -> PointExtent
```

<div class="ref-item" id="tree_sitter-node_total_bytes"><a class="ref-name" href="#tree_sitter-node_total_bytes">tree_sitter.node_total_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L269" target="_blank" rel="noopener" title="tree_sitter.node_total_bytes on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.node_total_bytes(n: Node) -> u32
```

<div class="ref-item" id="tree_sitter-parse_fresh"><a class="ref-name" href="#tree_sitter-parse_fresh">tree_sitter.parse_fresh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/parser.blood#L2249" target="_blank" rel="noopener" title="tree_sitter.parse_fresh on GitHub">pkg/tree_sitter/parser.blood ↗</a></div>

```blood sig
pub fn tree_sitter.parse_fresh(mut p: Parser, lang: Language, src: [u8]) -> Tree
```

Fresh parse of `src` into a newly allocated flat-arena `Tree`.

<div class="ref-item" id="tree_sitter-parse_incremental"><a class="ref-name" href="#tree_sitter-parse_incremental">tree_sitter.parse_incremental</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/parser.blood#L2275" target="_blank" rel="noopener" title="tree_sitter.parse_incremental on GitHub">pkg/tree_sitter/parser.blood ↗</a></div>

```blood sig
pub fn tree_sitter.parse_incremental(mut p: Parser, mut tree: Tree, lang: Language, src: [u8], edited_root: u32, live_hint: u64)
```

Incremental reparse updating `tree.root` when the caller no longer retains prior snapshots
(equivalent to C's `next = parse(tree); ts_tree_delete(tree); tree = next;`).

<div class="ref-item" id="tree_sitter-parse_incremental_from"><a class="ref-name" href="#tree_sitter-parse_incremental_from">tree_sitter.parse_incremental_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/parser.blood#L2260" target="_blank" rel="noopener" title="tree_sitter.parse_incremental_from on GitHub">pkg/tree_sitter/parser.blood ↗</a></div>

```blood sig
pub fn tree_sitter.parse_incremental_from(mut p: Parser, mut tree: Tree, lang: Language, src: [u8], edited_root: u32) -> u32
```

Incremental reparse reusing untouched subtrees from `edited_root`, keeping any previous
persistent root untouched in `tree` (returns the new root id; does not compact or clear).

<div class="ref-item" id="tree_sitter-parser_edit_tree"><a class="ref-name" href="#tree_sitter-parser_edit_tree">tree_sitter.parser_edit_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/parser.blood#L2234" target="_blank" rel="noopener" title="tree_sitter.parser_edit_tree on GitHub">pkg/tree_sitter/parser.blood ↗</a></div>

```blood sig
pub fn tree_sitter.parser_edit_tree(mut p: Parser, mut tree: Tree, old_root: u32, edit: InputEdit) -> u32
```

Apply a persistent copy-on-write edit to `old_root` reusing `p`'s internal edit stack.
`old_root` and all its descendants remain completely immutable; returns the edited root id.

<div class="ref-item" id="tree_sitter-parser_new"><a class="ref-name" href="#tree_sitter-parser_new">tree_sitter.parser_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/parser.blood#L78" target="_blank" rel="noopener" title="tree_sitter.parser_new on GitHub">pkg/tree_sitter/parser.blood ↗</a></div>

```blood sig
pub fn tree_sitter.parser_new() -> Parser
```

<div class="ref-item" id="tree_sitter-parser_root_child_count"><a class="ref-name" href="#tree_sitter-parser_root_child_count">tree_sitter.parser_root_child_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/parser.blood#L2239" target="_blank" rel="noopener" title="tree_sitter.parser_root_child_count on GitHub">pkg/tree_sitter/parser.blood ↗</a></div>

```blood sig
pub fn tree_sitter.parser_root_child_count(mut p: Parser, tree: Tree, lang: Language) -> u32
```

Count direct visible children of `tree.root` reusing `p`'s scratch buffer.

<div class="ref-item" id="tree_sitter-parser_set_scanner"><a class="ref-name" href="#tree_sitter-parser_set_scanner">tree_sitter.parser_set_scanner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/parser.blood#L111" target="_blank" rel="noopener" title="tree_sitter.parser_set_scanner on GitHub">pkg/tree_sitter/parser.blood ↗</a></div>

```blood sig
pub fn tree_sitter.parser_set_scanner(mut p: Parser, lang: Language) -> bool
```

<div class="ref-item" id="tree_sitter-point_add"><a class="ref-name" href="#tree_sitter-point_add">tree_sitter.point_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L177" target="_blank" rel="noopener" title="tree_sitter.point_add on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.point_add(a: Point, b: Point) -> Point
```

<div class="ref-item" id="tree_sitter-point_for_offset"><a class="ref-name" href="#tree_sitter-point_for_offset">tree_sitter.point_for_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L1607" target="_blank" rel="noopener" title="tree_sitter.point_for_offset on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.point_for_offset(src: [u8], offset: u32) -> Point
```

<div class="ref-item" id="tree_sitter-point_sat_sub"><a class="ref-name" href="#tree_sitter-point_sat_sub">tree_sitter.point_sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L195" target="_blank" rel="noopener" title="tree_sitter.point_sat_sub on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.point_sat_sub(a_bytes: u32, a_pt: Point, b_bytes: u32, b_pt: Point) -> Point
```

<div class="ref-item" id="tree_sitter-point_sub"><a class="ref-name" href="#tree_sitter-point_sub">tree_sitter.point_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L186" target="_blank" rel="noopener" title="tree_sitter.point_sub on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.point_sub(a: Point, b: Point) -> Point
```

<div class="ref-item" id="tree_sitter-point_zero"><a class="ref-name" href="#tree_sitter-point_zero">tree_sitter.point_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L172" target="_blank" rel="noopener" title="tree_sitter.point_zero on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.point_zero() -> Point
```

<div class="ref-item" id="tree_sitter-query_capture_count"><a class="ref-name" href="#tree_sitter-query_capture_count">tree_sitter.query_capture_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2420" target="_blank" rel="noopener" title="tree_sitter.query_capture_count on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_capture_count(q: Query) -> u32
```

Return the number of distinct capture names in `q`.

<div class="ref-item" id="tree_sitter-query_capture_index_for_name"><a class="ref-name" href="#tree_sitter-query_capture_index_for_name">tree_sitter.query_capture_index_for_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2436" target="_blank" rel="noopener" title="tree_sitter.query_capture_index_for_name on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_capture_index_for_name(q: Query, name: [u8]) -> Option<CaptureId>
```

Look up the `CaptureId` for `name` (without the leading `@`).

<div class="ref-item" id="tree_sitter-query_capture_name"><a class="ref-name" href="#tree_sitter-query_capture_name">tree_sitter.query_capture_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2431" target="_blank" rel="noopener" title="tree_sitter.query_capture_name on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_capture_name(q: Query, id: CaptureId) -> [u8] from { q }
```

Return the name bytes of capture `id` (without the leading `@`).

<div class="ref-item" id="tree_sitter-query_capture_quantifier"><a class="ref-name" href="#tree_sitter-query_capture_quantifier">tree_sitter.query_capture_quantifier</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2447" target="_blank" rel="noopener" title="tree_sitter.query_capture_quantifier on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_capture_quantifier(q: Query, pat: PatternId, cap: CaptureId) -> Quantifier
```

Return the static quantifier of `cap` within `pat`.

<div class="ref-item" id="tree_sitter-query_cursor_captures"><a class="ref-name" href="#tree_sitter-query_cursor_captures">tree_sitter.query_cursor_captures</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2125" target="_blank" rel="noopener" title="tree_sitter.query_cursor_captures on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_captures(c: QueryCursor, m: QueryMatch) -> [QueryCapture] from { c }
```

Return the borrowed capture slice for `m`, valid until the next `next_match`, `next_capture`,
or `exec` call on `c`.

<div class="ref-item" id="tree_sitter-query_cursor_did_exceed_match_limit"><a class="ref-name" href="#tree_sitter-query_cursor_did_exceed_match_limit">tree_sitter.query_cursor_did_exceed_match_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2114" target="_blank" rel="noopener" title="tree_sitter.query_cursor_did_exceed_match_limit on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_did_exceed_match_limit(c: QueryCursor) -> bool
```

Return whether `c` evicted an in-progress match due to `match_limit` during the latest run.

<div class="ref-item" id="tree_sitter-query_cursor_exec"><a class="ref-name" href="#tree_sitter-query_cursor_exec">tree_sitter.query_cursor_exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2014" target="_blank" rel="noopener" title="tree_sitter.query_cursor_exec on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_exec(mut c: QueryCursor, tree: Tree, root_id: u32)
```

Begin iterating matches rooted at `root_id` (assumed at tree root offset `0`; use
`query_cursor_exec_at` for a non-root `QueryNode` so coordinates remain absolute).

<div class="ref-item" id="tree_sitter-query_cursor_exec_at"><a class="ref-name" href="#tree_sitter-query_cursor_exec_at">tree_sitter.query_cursor_exec_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2041" target="_blank" rel="noopener" title="tree_sitter.query_cursor_exec_at on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_exec_at(mut c: QueryCursor, tree: Tree, node: QueryNode)
```

Begin iterating matches rooted at `node`, preserving its absolute byte/point position and alias.

<div class="ref-item" id="tree_sitter-query_cursor_exec_root"><a class="ref-name" href="#tree_sitter-query_cursor_exec_root">tree_sitter.query_cursor_exec_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2036" target="_blank" rel="noopener" title="tree_sitter.query_cursor_exec_root on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_exec_root(mut c: QueryCursor, tree: Tree)
```

Begin iterating matches starting at `tree`'s root node.

<div class="ref-item" id="tree_sitter-query_cursor_match_limit"><a class="ref-name" href="#tree_sitter-query_cursor_match_limit">tree_sitter.query_cursor_match_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2108" target="_blank" rel="noopener" title="tree_sitter.query_cursor_match_limit on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_match_limit(c: QueryCursor) -> u32
```

Return the active match limit for `c`.

<div class="ref-item" id="tree_sitter-query_cursor_new"><a class="ref-name" href="#tree_sitter-query_cursor_new">tree_sitter.query_cursor_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L1961" target="_blank" rel="noopener" title="tree_sitter.query_cursor_new on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_new() -> QueryCursor
```

Allocate a new reusable `QueryCursor` with unbounded range, depth, and match limit.

<div class="ref-item" id="tree_sitter-query_cursor_next_capture"><a class="ref-name" href="#tree_sitter-query_cursor_next_capture">tree_sitter.query_cursor_next_capture</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2195" target="_blank" rel="noopener" title="tree_sitter.query_cursor_next_capture on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_next_capture(mut c: QueryCursor, q: Query, tree: Tree, lang: Language) -> Option<QueryCaptureHit>
```

Return the next capture ordered by `(start_byte, pattern_index, discovery_order)`
(matches `ts_query_cursor_next_capture`).
Each match retains at most `65,535` captures (`std.u16.MAX`). Zero-width captures whose end
lies at `included_range.start` (including `0..0` under the default range) are skipped, matching
`query.c:3642-3645` and `4794-4802` (while `query_cursor_next_match` retains them).

<div class="ref-item" id="tree_sitter-query_cursor_next_match"><a class="ref-name" href="#tree_sitter-query_cursor_next_match">tree_sitter.query_cursor_next_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2171" target="_blank" rel="noopener" title="tree_sitter.query_cursor_next_match on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_next_match(mut c: QueryCursor, q: Query, tree: Tree, lang: Language) -> Option<QueryMatch>
```

Return the next completed match in FIFO discovery order (matches `ts_query_cursor_next_match`).
Each match retains at most `65,535` captures (`std.u16.MAX`).

<div class="ref-item" id="tree_sitter-query_cursor_remove_match"><a class="ref-name" href="#tree_sitter-query_cursor_remove_match">tree_sitter.query_cursor_remove_match</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2136" target="_blank" rel="noopener" title="tree_sitter.query_cursor_remove_match on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_remove_match(mut c: QueryCursor, match_id: u32)
```

Remove a pending or in-progress match with `match_id` so none of its remaining captures yield.

<div class="ref-item" id="tree_sitter-query_cursor_set_byte_range"><a class="ref-name" href="#tree_sitter-query_cursor_set_byte_range">tree_sitter.query_cursor_set_byte_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2079" target="_blank" rel="noopener" title="tree_sitter.query_cursor_set_byte_range on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_set_byte_range(mut c: QueryCursor, start: u32, end: u32) -> bool
```

Restrict returned matches/captures to intersect `[start, end)`. Passing `end == 0` removes
the upper bound (`std.u32.MAX`). Returns `false` if `start > end`.

<div class="ref-item" id="tree_sitter-query_cursor_set_containing_byte_range"><a class="ref-name" href="#tree_sitter-query_cursor_set_containing_byte_range">tree_sitter.query_cursor_set_containing_byte_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2090" target="_blank" rel="noopener" title="tree_sitter.query_cursor_set_containing_byte_range on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_set_containing_byte_range(mut c: QueryCursor, start: u32, end: u32) -> bool
```

Restrict matching nodes to lie completely within `[start, end)`. Passing `end == 0` unbounds.

<div class="ref-item" id="tree_sitter-query_cursor_set_containing_point_range"><a class="ref-name" href="#tree_sitter-query_cursor_set_containing_point_range">tree_sitter.query_cursor_set_containing_point_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2095" target="_blank" rel="noopener" title="tree_sitter.query_cursor_set_containing_point_range on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_set_containing_point_range(mut c: QueryCursor, start: Point, end: Point) -> bool
```

Restrict matching nodes to lie completely within `[start, end)`. Passing `end == (0, 0)` unbounds.

<div class="ref-item" id="tree_sitter-query_cursor_set_match_limit"><a class="ref-name" href="#tree_sitter-query_cursor_set_match_limit">tree_sitter.query_cursor_set_match_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2102" target="_blank" rel="noopener" title="tree_sitter.query_cursor_set_match_limit on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_set_match_limit(mut c: QueryCursor, limit: u32)
```

Set the maximum number of simultaneous in-progress/pending capture lists tracked by `c`.
When finite, total in-progress states added or copied without captures are also capped at `limit * 64 + 64` (clamped to
`1_048_576`) to prevent unbounded memory growth on uncaptured branching queries.

<div class="ref-item" id="tree_sitter-query_cursor_set_max_start_depth"><a class="ref-name" href="#tree_sitter-query_cursor_set_max_start_depth">tree_sitter.query_cursor_set_max_start_depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2119" target="_blank" rel="noopener" title="tree_sitter.query_cursor_set_max_start_depth on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_set_max_start_depth(mut c: QueryCursor, depth: Option<u32>)
```

Cap the visible depth at which new patterns may begin (`Some(0)` matches only at the root).

<div class="ref-item" id="tree_sitter-query_cursor_set_point_range"><a class="ref-name" href="#tree_sitter-query_cursor_set_point_range">tree_sitter.query_cursor_set_point_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2085" target="_blank" rel="noopener" title="tree_sitter.query_cursor_set_point_range on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_cursor_set_point_range(mut c: QueryCursor, start: Point, end: Point) -> bool
```

Restrict returned matches/captures to intersect `[start, end)`. Passing `end == (0, 0)` removes
the upper bound. Returns `false` if `start > end`.

<div class="ref-item" id="tree_sitter-query_disable_capture"><a class="ref-name" href="#tree_sitter-query_disable_capture">tree_sitter.query_disable_capture</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2529" target="_blank" rel="noopener" title="tree_sitter.query_disable_capture on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_disable_capture(mut q: Query, name: [u8])
```

Remove capture `name` from all steps while keeping existing `CaptureId` indices stable.

<div class="ref-item" id="tree_sitter-query_disable_pattern"><a class="ref-name" href="#tree_sitter-query_disable_pattern">tree_sitter.query_disable_pattern</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2513" target="_blank" rel="noopener" title="tree_sitter.query_disable_pattern on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_disable_pattern(mut q: Query, pat: PatternId)
```

Disable `pat` so future cursor executions skip it with zero runtime dispatch cost.

<div class="ref-item" id="tree_sitter-query_eval_exact_predicates"><a class="ref-name" href="#tree_sitter-query_eval_exact_predicates">tree_sitter.query_eval_exact_predicates</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2570" target="_blank" rel="noopener" title="tree_sitter.query_eval_exact_predicates on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_eval_exact_predicates(q: Query, pat: PatternId, captures: [QueryCapture], src: [u8]) -> bool
```

Evaluate exact and property-less predicates (`NoRegexMatcher` + `NoProperties`).

<div class="ref-item" id="tree_sitter-query_eval_predicates"><a class="ref-name" href="#tree_sitter-query_eval_predicates">tree_sitter.query_eval_predicates</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2444" target="_blank" rel="noopener" title="tree_sitter.query_eval_predicates on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_eval_predicates<M: TextMatcher, P: PropertyProvider>(q: Query, pat: PatternId, captures: [QueryCapture], src: [u8], mut matcher: M, props: P) -> bool
```

Evaluate all standard predicates attached to `pat` (`#eq?`, `#not-eq?`, `#any-eq?`,
`#any-not-eq?`, `#match?`, `#not-match?`, `#any-match?`, `#any-not-match?`, `#any-of?`,
`#not-any-of?`, `#is?`, `#is-not?`). Directives such as `#set!`, `#strip!`, `#offset!`, and
`#select-adjacent!` are ignored here and remain accessible via `query_predicates_for_pattern`.

Universal (`all`) predicates require every captured node (or every pair in `c1 x c2` for
capture-to-capture `#eq?` / `#not-eq?`) to satisfy the condition, returning `true` vacuously
when 0 nodes or pairs exist. Existential (`any-*`) predicates require at least one captured
node (or at least one pair in `c1 x c2`) to satisfy the condition, returning `false` when no
node/pair matches (including empty captures). Note: this intentionally differs from pinned
Rust `tree-sitter @ dd909459` (`lib/binding_rust/lib.rs:3536-3590`), which zips capture lists
in lockstep with an equal-length check for `EqCapture` and returns `true` at the end of
`EqString` / `MatchString` / equal-length `EqCapture` when no element matches.

Known predicates with invalid arity or operand kinds return `false` (fail closed). Nodes whose
byte span lies outside `src` resolve to the empty slice `""` without trapping.

<div class="ref-item" id="tree_sitter-query_eval_text_predicates"><a class="ref-name" href="#tree_sitter-query_eval_text_predicates">tree_sitter.query_eval_text_predicates</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood#L2559" target="_blank" rel="noopener" title="tree_sitter.query_eval_text_predicates on GitHub">pkg/tree_sitter/query_cursor.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_eval_text_predicates<M: TextMatcher>(q: Query, pat: PatternId, captures: [QueryCapture], src: [u8], mut matcher: M) -> bool
```

Evaluate predicates using `matcher` and `NoProperties` (`#is-not?` passes, `#is?` fails).

<div class="ref-item" id="tree_sitter-query_is_pattern_non_local"><a class="ref-name" href="#tree_sitter-query_is_pattern_non_local">tree_sitter.query_is_pattern_non_local</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2504" target="_blank" rel="noopener" title="tree_sitter.query_is_pattern_non_local on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_is_pattern_non_local(q: Query, pat: PatternId) -> bool
```

Return whether `pat` may span multiple sibling nodes across a range boundary.
Conservatively returns `!is_rooted` (regardless of disable state, matching
`ts_query_is_pattern_non_local`; static reachability analysis is deferred).

<div class="ref-item" id="tree_sitter-query_is_pattern_rooted"><a class="ref-name" href="#tree_sitter-query_is_pattern_rooted">tree_sitter.query_is_pattern_rooted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2492" target="_blank" rel="noopener" title="tree_sitter.query_is_pattern_rooted on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_is_pattern_rooted(q: Query, pat: PatternId) -> bool
```

Return whether every entry branch of `pat` has a single root node.

<div class="ref-item" id="tree_sitter-query_new"><a class="ref-name" href="#tree_sitter-query_new">tree_sitter.query_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2397" target="_blank" rel="noopener" title="tree_sitter.query_new on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_new(lang: Language, src: str) -> Query needs { std.sys.Random } fails { BadQuery, std.sys.IoError }
```

Compile a `.scm` query string against `lang`, drawing a fresh 128-bit `SipKey` from
[`std.sys.Random`](std-rand.html#std-sys-Random) to key temporary intern and symbol-canonicalization tables.
For deterministic compilation or callers without [`std.sys.Random`](std-rand.html#std-sys-Random), use `query_new_with_key`.

<div class="ref-item" id="tree_sitter-query_new_bytes"><a class="ref-name" href="#tree_sitter-query_new_bytes">tree_sitter.query_new_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2382" target="_blank" rel="noopener" title="tree_sitter.query_new_bytes on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_new_bytes(lang: Language, src: [u8]) -> Query needs { std.sys.Random } fails { BadQuery, std.sys.IoError }
```

Compile a UTF-8 `.scm` query byte slice against `lang`, drawing a fresh 128-bit `SipKey`
from [`std.sys.Random`](std-rand.html#std-sys-Random) to key temporary intern and symbol-canonicalization tables.
For deterministic compilation or callers without [`std.sys.Random`](std-rand.html#std-sys-Random), use
`query_new_bytes_with_key`.

<div class="ref-item" id="tree_sitter-query_new_bytes_with_key"><a class="ref-name" href="#tree_sitter-query_new_bytes_with_key">tree_sitter.query_new_bytes_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2154" target="_blank" rel="noopener" title="tree_sitter.query_new_bytes_with_key on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_new_bytes_with_key(lang: Language, src: [u8], key: std.crypto.SipKey) -> Query fails { BadQuery }
```

Compile a UTF-8 `.scm` query byte slice against `lang` using an explicit 128-bit `SipKey`
for temporary intern and symbol-canonicalization tables (deterministic; requires no
capabilities).

<div class="ref-item" id="tree_sitter-query_new_with_key"><a class="ref-name" href="#tree_sitter-query_new_with_key">tree_sitter.query_new_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2389" target="_blank" rel="noopener" title="tree_sitter.query_new_with_key on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_new_with_key(lang: Language, src: str, key: std.crypto.SipKey) -> Query fails { BadQuery }
```

Compile a `.scm` query string against `lang` using an explicit 128-bit `SipKey`
(deterministic; requires no capabilities).

<div class="ref-item" id="tree_sitter-query_pattern_byte_range"><a class="ref-name" href="#tree_sitter-query_pattern_byte_range">tree_sitter.query_pattern_byte_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2482" target="_blank" rel="noopener" title="tree_sitter.query_pattern_byte_range on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_pattern_byte_range(q: Query, pat: PatternId) -> (u32, u32)
```

Return `(start_byte, end_byte)` of `pat` in the original query source.

<div class="ref-item" id="tree_sitter-query_pattern_count"><a class="ref-name" href="#tree_sitter-query_pattern_count">tree_sitter.query_pattern_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2414" target="_blank" rel="noopener" title="tree_sitter.query_pattern_count on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_pattern_count(q: Query) -> u32
```

Return the number of compiled patterns in `q`.

<div class="ref-item" id="tree_sitter-query_pattern_properties_into"><a class="ref-name" href="#tree_sitter-query_pattern_properties_into">tree_sitter.query_pattern_properties_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2563" target="_blank" rel="noopener" title="tree_sitter.query_pattern_properties_into on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_pattern_properties_into(q: Query, pat: PatternId, mut out: Vec<QueryProperty>)
```

Append all valid `#set!`, `#is?`, and `#is-not?` property directives for `pat` into `out`.
Matches Rust `tree-sitter` `parse_property`: requires 1–3 arguments, at most one capture, and
1–2 string arguments (`key` and optional `value`); malformed directives are skipped.

<div class="ref-item" id="tree_sitter-query_predicates_for_pattern"><a class="ref-name" href="#tree_sitter-query_predicates_for_pattern">tree_sitter.query_predicates_for_pattern</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2471" target="_blank" rel="noopener" title="tree_sitter.query_predicates_for_pattern on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_predicates_for_pattern(q: Query, pat: PatternId) -> [QueryPredicateStep] from { q }
```

Return the raw predicate step slice attached to `pat`.

<div class="ref-item" id="tree_sitter-query_public_symbol"><a class="ref-name" href="#tree_sitter-query_public_symbol">tree_sitter.query_public_symbol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2408" target="_blank" rel="noopener" title="tree_sitter.query_public_symbol on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_public_symbol(q: Query, sym: u16) -> u16
```

Return the canonical public symbol id synthesized for `sym` (matches `ts_language_public_symbol`).

<div class="ref-item" id="tree_sitter-query_string_count"><a class="ref-name" href="#tree_sitter-query_string_count">tree_sitter.query_string_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2426" target="_blank" rel="noopener" title="tree_sitter.query_string_count on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_string_count(q: Query) -> u32
```

Return the number of distinct predicate string values in `q`.

<div class="ref-item" id="tree_sitter-query_string_value"><a class="ref-name" href="#tree_sitter-query_string_value">tree_sitter.query_string_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L2466" target="_blank" rel="noopener" title="tree_sitter.query_string_value on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.query_string_value(q: Query, id: StringId) -> [u8] from { q }
```

Return the decoded bytes of predicate string `id`.

<div class="ref-item" id="tree_sitter-tree_clear"><a class="ref-name" href="#tree_sitter-tree_clear">tree_sitter.tree_clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L159" target="_blank" rel="noopener" title="tree_sitter.tree_clear on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_clear(mut tree: Tree)
```

<div class="ref-item" id="tree_sitter-tree_clone_leaf_extra"><a class="ref-name" href="#tree_sitter-tree_clone_leaf_extra">tree_sitter.tree_clone_leaf_extra</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L537" target="_blank" rel="noopener" title="tree_sitter.tree_clone_leaf_extra on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_clone_leaf_extra(mut tree: Tree, leaf_id: u32, extra: bool) -> u32
```

<div class="ref-item" id="tree_sitter-tree_clone_leaf_symbol"><a class="ref-name" href="#tree_sitter-tree_clone_leaf_symbol">tree_sitter.tree_clone_leaf_symbol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L552" target="_blank" rel="noopener" title="tree_sitter.tree_clone_leaf_symbol on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_clone_leaf_symbol(mut tree: Tree, lang: Language, leaf_id: u32, new_sym: u16) -> u32
```

<div class="ref-item" id="tree_sitter-tree_compact"><a class="ref-name" href="#tree_sitter-tree_compact">tree_sitter.tree_compact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L1484" target="_blank" rel="noopener" title="tree_sitter.tree_compact on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_compact(mut tree: Tree, live_hint: u64)
```

Compact reachable nodes from `tree.root` into fresh arena buffers so long sequences
of incremental edits keep memory strictly O(live nodes).

<div class="ref-item" id="tree_sitter-tree_compact_suffix"><a class="ref-name" href="#tree_sitter-tree_compact_suffix">tree_sitter.tree_compact_suffix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L1513" target="_blank" rel="noopener" title="tree_sitter.tree_compact_suffix on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_compact_suffix(mut tree: Tree, mut sc: CompactScratch)
```

Generational L1/L2-hot suffix compaction: compacts only nodes `>= base_nodes` and
children `>= base_children`, reusing `sc` with zero heap allocations once warmed.
Caller must ensure no snapshot root older than `tree.root` is retained and
`tree.ext_spans.len() == tree.base_ext_spans`.

<div class="ref-item" id="tree_sitter-tree_compare"><a class="ref-name" href="#tree_sitter-tree_compare">tree_sitter.tree_compare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L1242" target="_blank" rel="noopener" title="tree_sitter.tree_compare on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_compare(tree: Tree, left_root: u32, right_root: u32, mut pair_stack: Vec<u32>, mut left_items: Vec<u32>, mut right_items: Vec<u32>, mut rep_work: Vec<u32>) -> i32
```

Lexicographic structural comparison matching `ts_subtree_compare` (including repetition flattening).
Returns -1 if `left` wins (earlier), 1 if `right` wins, 0 if identical.

<div class="ref-item" id="tree_sitter-tree_edit_cow_with"><a class="ref-name" href="#tree_sitter-tree_edit_cow_with">tree_sitter.tree_edit_cow_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L1026" target="_blank" rel="noopener" title="tree_sitter.tree_edit_cow_with on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_edit_cow_with(mut tree: Tree, mut stack: Vec<CowEditEntry>, old_root: u32, edit: InputEdit) -> u32
```

Persistent copy-on-write edit of `old_root`, matching `ts_tree_copy` + `ts_subtree_edit`
(including `TSPoint` extents and column-dependent invalidation).
All nodes reachable from `old_root` remain completely immutable; returns the new root id.

<div class="ref-item" id="tree_sitter-tree_ext_span_of"><a class="ref-name" href="#tree_sitter-tree_ext_span_of">tree_sitter.tree_ext_span_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L381" target="_blank" rel="noopener" title="tree_sitter.tree_ext_span_of on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_ext_span_of(tree: Tree, ext_leaf_id: u32) -> u32
```

<div class="ref-item" id="tree_sitter-tree_ext_state_eq"><a class="ref-name" href="#tree_sitter-tree_ext_state_eq">tree_sitter.tree_ext_state_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L409" target="_blank" rel="noopener" title="tree_sitter.tree_ext_state_eq on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_ext_state_eq(tree: Tree, a_id: u32, b_id: u32) -> bool
```

<div class="ref-item" id="tree_sitter-tree_ext_state_eq_bytes"><a class="ref-name" href="#tree_sitter-tree_ext_state_eq_bytes">tree_sitter.tree_ext_state_eq_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L394" target="_blank" rel="noopener" title="tree_sitter.tree_ext_state_eq_bytes on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_ext_state_eq_bytes(tree: Tree, ext_leaf_id: u32, bytes: [u8]) -> bool
```

<div class="ref-item" id="tree_sitter-tree_freeze_base"><a class="ref-name" href="#tree_sitter-tree_freeze_base">tree_sitter.tree_freeze_base</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L153" target="_blank" rel="noopener" title="tree_sitter.tree_freeze_base on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_freeze_base(mut tree: Tree)
```

<div class="ref-item" id="tree_sitter-tree_last_external_token"><a class="ref-name" href="#tree_sitter-tree_last_external_token">tree_sitter.tree_last_external_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L433" target="_blank" rel="noopener" title="tree_sitter.tree_last_external_token on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_last_external_token(tree: Tree, node_id: u32) -> u32
```

<div class="ref-item" id="tree_sitter-tree_new"><a class="ref-name" href="#tree_sitter-tree_new">tree_sitter.tree_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L137" target="_blank" rel="noopener" title="tree_sitter.tree_new on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_new(node_cap: u64, child_cap: u64, has_dyn_prec: bool) -> Tree
```

<div class="ref-item" id="tree_sitter-tree_new_error_leaf"><a class="ref-name" href="#tree_sitter-tree_new_error_leaf">tree_sitter.tree_new_error_leaf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L493" target="_blank" rel="noopener" title="tree_sitter.tree_new_error_leaf on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_new_error_leaf(mut tree: Tree, parse_state: u16, pad_bytes: u32, size_bytes: u32, lookahead_bytes: u32, lookahead_char: u32, pe: PointExtent) -> u32
```

<div class="ref-item" id="tree_sitter-tree_new_leaf"><a class="ref-name" href="#tree_sitter-tree_new_leaf">tree_sitter.tree_new_leaf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L476" target="_blank" rel="noopener" title="tree_sitter.tree_new_leaf on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_new_leaf(mut tree: Tree, lang: Language, symbol: u16, parse_state: u16, pad_bytes: u32, size_bytes: u32, lookahead_bytes: u32, pe: PointExtent, extra_flags: u16, ext_span_idx: u32) -> u32
```

<div class="ref-item" id="tree_sitter-tree_new_node"><a class="ref-name" href="#tree_sitter-tree_new_node">tree_sitter.tree_new_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L861" target="_blank" rel="noopener" title="tree_sitter.tree_new_node on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_new_node(mut tree: Tree, lang: Language, symbol: u16, production_id: u16, parse_state: u16, children_start: u32, child_count: u32, extra_flags: u16, dyn_prec_delta: i32) -> u32
```

<div class="ref-item" id="tree_sitter-tree_root"><a class="ref-name" href="#tree_sitter-tree_root">tree_sitter.tree_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L189" target="_blank" rel="noopener" title="tree_sitter.tree_root on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_root(tree: Tree) -> Option<u32>
```

Return the root node id of `tree`, or `.None` when empty.

<div class="ref-item" id="tree_sitter-tree_stats"><a class="ref-name" href="#tree_sitter-tree_stats">tree_sitter.tree_stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L1547" target="_blank" rel="noopener" title="tree_sitter.tree_stats on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_stats(tree: Tree, lang: Language) -> TreeStats
```

Count visible and named CST nodes matching `ts_tree_cursor` traversal in C libtree-sitter.

<div class="ref-item" id="tree_sitter-tree_store_ext_state"><a class="ref-name" href="#tree_sitter-tree_store_ext_state">tree_sitter.tree_store_ext_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L364" target="_blank" rel="noopener" title="tree_sitter.tree_store_ext_state on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_store_ext_state(mut tree: Tree, bytes: [u8]) -> u32 requires bytes.len() <= std.u16.MAX.to_u64() && (bytes.len() == 0u64 || (tree.ext_blob.len() <= std.u32.MAX_U64 - bytes.len() && tree.ext_spans.len() < NODE_NONE.to_u64()))
```

Appends non-empty serialized external-scanner state to `tree.ext_blob` and returns its
`tree.ext_spans` index, or `NODE_NONE` when `bytes` is empty. Guards against `ExtSpan.len`
(`u16`) truncation, `ExtSpan.off` (`u32`) overflow, and `NODE_NONE` span-index aliasing.

<div class="ref-item" id="tree_sitter-tree_summarize_node"><a class="ref-name" href="#tree_sitter-tree_summarize_node">tree_sitter.tree_summarize_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L836" target="_blank" rel="noopener" title="tree_sitter.tree_summarize_node on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_summarize_node(mut tree: Tree, lang: Language, node_id: u32)
```

<div class="ref-item" id="tree_sitter-tree_visible_child_count_with"><a class="ref-name" href="#tree_sitter-tree_visible_child_count_with">tree_sitter.tree_visible_child_count_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L1316" target="_blank" rel="noopener" title="tree_sitter.tree_visible_child_count_with on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub fn tree_sitter.tree_visible_child_count_with(tree: Tree, lang: Language, node_id: u32, mut work: Vec<u32>) -> u32
```

Count direct visible children of `node_id` (descending through hidden nodes, matching `ts_node_child_count`).

<div class="ref-item" id="tree_sitter-write_points_root"><a class="ref-name" href="#tree_sitter-write_points_root">tree_sitter.write_points_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/sexp.blood#L230" target="_blank" rel="noopener" title="tree_sitter.write_points_root on GitHub">pkg/tree_sitter/sexp.blood ↗</a></div>

```blood sig
pub fn tree_sitter.write_points_root(tree: Tree, root: u32, lang: Language, mut out: std.bytes.Bytes)
```

Emit `<type> <srow>:<scol>-<erow>:<ecol>\n` for every named visible node using 0-based row and byte-column points.

<div class="ref-item" id="tree_sitter-write_sexp"><a class="ref-name" href="#tree_sitter-write_sexp">tree_sitter.write_sexp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/sexp.blood#L205" target="_blank" rel="noopener" title="tree_sitter.write_sexp on GitHub">pkg/tree_sitter/sexp.blood ↗</a></div>

```blood sig
pub fn tree_sitter.write_sexp(tree: Tree, lang: Language, mut out: std.bytes.Bytes)
```

<div class="ref-item" id="tree_sitter-write_sexp_root"><a class="ref-name" href="#tree_sitter-write_sexp_root">tree_sitter.write_sexp_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/sexp.blood#L111" target="_blank" rel="noopener" title="tree_sitter.write_sexp_root on GitHub">pkg/tree_sitter/sexp.blood ↗</a></div>

```blood sig
pub fn tree_sitter.write_sexp_root(tree: Tree, root: u32, lang: Language, mut out: std.bytes.Bytes)
```

Format `root` as a single-line S-expression matching C `ts_node_string(root)`.


## Constants

<div class="ref-item" id="tree_sitter-CHILD_COUNT_WIDE"><a class="ref-name" href="#tree_sitter-CHILD_COUNT_WIDE">tree_sitter.CHILD_COUNT_WIDE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L7" target="_blank" rel="noopener" title="tree_sitter.CHILD_COUNT_WIDE on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.CHILD_COUNT_WIDE: u16
```

Sentinel stored in `Node.child_count` when a node has >= 65,535 children;
the exact `u32` count is stored at `tree.children[node.children_start]`,
followed immediately by the child node ids.

<div class="ref-item" id="tree_sitter-ERROR_COST_PER_RECOVERY"><a class="ref-name" href="#tree_sitter-ERROR_COST_PER_RECOVERY">tree_sitter.ERROR_COST_PER_RECOVERY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L9" target="_blank" rel="noopener" title="tree_sitter.ERROR_COST_PER_RECOVERY on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub const tree_sitter.ERROR_COST_PER_RECOVERY: u32
```

<div class="ref-item" id="tree_sitter-ERROR_COST_PER_SKIPPED_TREE"><a class="ref-name" href="#tree_sitter-ERROR_COST_PER_SKIPPED_TREE">tree_sitter.ERROR_COST_PER_SKIPPED_TREE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L10" target="_blank" rel="noopener" title="tree_sitter.ERROR_COST_PER_SKIPPED_TREE on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub const tree_sitter.ERROR_COST_PER_SKIPPED_TREE: u32
```

<div class="ref-item" id="tree_sitter-FLAG_DEPENDS_ON_COL"><a class="ref-name" href="#tree_sitter-FLAG_DEPENDS_ON_COL">tree_sitter.FLAG_DEPENDS_ON_COL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L20" target="_blank" rel="noopener" title="tree_sitter.FLAG_DEPENDS_ON_COL on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_DEPENDS_ON_COL: u16
```

<div class="ref-item" id="tree_sitter-FLAG_EXT_STATE_CHANGED"><a class="ref-name" href="#tree_sitter-FLAG_EXT_STATE_CHANGED">tree_sitter.FLAG_EXT_STATE_CHANGED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L26" target="_blank" rel="noopener" title="tree_sitter.FLAG_EXT_STATE_CHANGED on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_EXT_STATE_CHANGED: u16
```

<div class="ref-item" id="tree_sitter-FLAG_EXTRA"><a class="ref-name" href="#tree_sitter-FLAG_EXTRA">tree_sitter.FLAG_EXTRA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L11" target="_blank" rel="noopener" title="tree_sitter.FLAG_EXTRA on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_EXTRA: u16
```

<div class="ref-item" id="tree_sitter-FLAG_FRAGILE"><a class="ref-name" href="#tree_sitter-FLAG_FRAGILE">tree_sitter.FLAG_FRAGILE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L32" target="_blank" rel="noopener" title="tree_sitter.FLAG_FRAGILE on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_FRAGILE: u16
```

<div class="ref-item" id="tree_sitter-FLAG_FRAGILE_LEFT"><a class="ref-name" href="#tree_sitter-FLAG_FRAGILE_LEFT">tree_sitter.FLAG_FRAGILE_LEFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L15" target="_blank" rel="noopener" title="tree_sitter.FLAG_FRAGILE_LEFT on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_FRAGILE_LEFT: u16
```

<div class="ref-item" id="tree_sitter-FLAG_FRAGILE_RIGHT"><a class="ref-name" href="#tree_sitter-FLAG_FRAGILE_RIGHT">tree_sitter.FLAG_FRAGILE_RIGHT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L27" target="_blank" rel="noopener" title="tree_sitter.FLAG_FRAGILE_RIGHT on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_FRAGILE_RIGHT: u16
```

<div class="ref-item" id="tree_sitter-FLAG_HAS_CHANGES"><a class="ref-name" href="#tree_sitter-FLAG_HAS_CHANGES">tree_sitter.FLAG_HAS_CHANGES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L12" target="_blank" rel="noopener" title="tree_sitter.FLAG_HAS_CHANGES on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_HAS_CHANGES: u16
```

<div class="ref-item" id="tree_sitter-FLAG_HAS_ERROR"><a class="ref-name" href="#tree_sitter-FLAG_HAS_ERROR">tree_sitter.FLAG_HAS_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L16" target="_blank" rel="noopener" title="tree_sitter.FLAG_HAS_ERROR on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_HAS_ERROR: u16
```

<div class="ref-item" id="tree_sitter-FLAG_HAS_EXT_TOKEN"><a class="ref-name" href="#tree_sitter-FLAG_HAS_EXT_TOKEN">tree_sitter.FLAG_HAS_EXT_TOKEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L18" target="_blank" rel="noopener" title="tree_sitter.FLAG_HAS_EXT_TOKEN on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_HAS_EXT_TOKEN: u16
```

<div class="ref-item" id="tree_sitter-FLAG_HAS_NEWLINE"><a class="ref-name" href="#tree_sitter-FLAG_HAS_NEWLINE">tree_sitter.FLAG_HAS_NEWLINE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L25" target="_blank" rel="noopener" title="tree_sitter.FLAG_HAS_NEWLINE on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_HAS_NEWLINE: u16
```

When set, a 4-`u32` `PointExtent` (pad_row, pad_col, size_row, size_col) is stored in
`tree.children` (at `children_start` for leaves, or immediately after child ids for
internal nodes). Nodes without this flag have single-line extents `(0, pad_bytes)` and
`(0, size_bytes)` with zero extra storage.

<div class="ref-item" id="tree_sitter-FLAG_HAS_VIS_COUNT"><a class="ref-name" href="#tree_sitter-FLAG_HAS_VIS_COUNT">tree_sitter.FLAG_HAS_VIS_COUNT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L31" target="_blank" rel="noopener" title="tree_sitter.FLAG_HAS_VIS_COUNT on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_HAS_VIS_COUNT: u16
```

When set on a hidden internal node, one extra `u32` holding its cached visible
child count is stored in `tree.children` right after its children (and after any
4-word `PointExtent` suffix when `FLAG_HAS_NEWLINE` is also set).

<div class="ref-item" id="tree_sitter-FLAG_IS_ERROR"><a class="ref-name" href="#tree_sitter-FLAG_IS_ERROR">tree_sitter.FLAG_IS_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L13" target="_blank" rel="noopener" title="tree_sitter.FLAG_IS_ERROR on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_IS_ERROR: u16
```

<div class="ref-item" id="tree_sitter-FLAG_IS_EXT_LEAF"><a class="ref-name" href="#tree_sitter-FLAG_IS_EXT_LEAF">tree_sitter.FLAG_IS_EXT_LEAF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L19" target="_blank" rel="noopener" title="tree_sitter.FLAG_IS_EXT_LEAF on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_IS_EXT_LEAF: u16
```

<div class="ref-item" id="tree_sitter-FLAG_IS_KEYWORD"><a class="ref-name" href="#tree_sitter-FLAG_IS_KEYWORD">tree_sitter.FLAG_IS_KEYWORD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L17" target="_blank" rel="noopener" title="tree_sitter.FLAG_IS_KEYWORD on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_IS_KEYWORD: u16
```

<div class="ref-item" id="tree_sitter-FLAG_IS_MISSING"><a class="ref-name" href="#tree_sitter-FLAG_IS_MISSING">tree_sitter.FLAG_IS_MISSING</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L14" target="_blank" rel="noopener" title="tree_sitter.FLAG_IS_MISSING on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_IS_MISSING: u16
```

<div class="ref-item" id="tree_sitter-FLAG_NAMED"><a class="ref-name" href="#tree_sitter-FLAG_NAMED">tree_sitter.FLAG_NAMED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L10" target="_blank" rel="noopener" title="tree_sitter.FLAG_NAMED on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_NAMED: u16
```

<div class="ref-item" id="tree_sitter-FLAG_VISIBLE"><a class="ref-name" href="#tree_sitter-FLAG_VISIBLE">tree_sitter.FLAG_VISIBLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L9" target="_blank" rel="noopener" title="tree_sitter.FLAG_VISIBLE on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.FLAG_VISIBLE: u16
```

<div class="ref-item" id="tree_sitter-GSS_NONE"><a class="ref-name" href="#tree_sitter-GSS_NONE">tree_sitter.GSS_NONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L3" target="_blank" rel="noopener" title="tree_sitter.GSS_NONE on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub const tree_sitter.GSS_NONE: u32
```

<div class="ref-item" id="tree_sitter-LEX_NO_ACCEPT"><a class="ref-name" href="#tree_sitter-LEX_NO_ACCEPT">tree_sitter.LEX_NO_ACCEPT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L13" target="_blank" rel="noopener" title="tree_sitter.LEX_NO_ACCEPT on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub const tree_sitter.LEX_NO_ACCEPT: u16
```

<div class="ref-item" id="tree_sitter-LEX_NO_TRANS"><a class="ref-name" href="#tree_sitter-LEX_NO_TRANS">tree_sitter.LEX_NO_TRANS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L9" target="_blank" rel="noopener" title="tree_sitter.LEX_NO_TRANS on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub const tree_sitter.LEX_NO_TRANS: u16
```

<div class="ref-item" id="tree_sitter-LEX_SKIP_FLAG"><a class="ref-name" href="#tree_sitter-LEX_SKIP_FLAG">tree_sitter.LEX_SKIP_FLAG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L11" target="_blank" rel="noopener" title="tree_sitter.LEX_SKIP_FLAG on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub const tree_sitter.LEX_SKIP_FLAG: u16
```

<div class="ref-item" id="tree_sitter-LEX_STATE_MASK"><a class="ref-name" href="#tree_sitter-LEX_STATE_MASK">tree_sitter.LEX_STATE_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L12" target="_blank" rel="noopener" title="tree_sitter.LEX_STATE_MASK on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub const tree_sitter.LEX_STATE_MASK: u16
```

<div class="ref-item" id="tree_sitter-LEX_USE_RANGES"><a class="ref-name" href="#tree_sitter-LEX_USE_RANGES">tree_sitter.LEX_USE_RANGES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L10" target="_blank" rel="noopener" title="tree_sitter.LEX_USE_RANGES on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub const tree_sitter.LEX_USE_RANGES: u16
```

<div class="ref-item" id="tree_sitter-MAX_COST_DIFFERENCE"><a class="ref-name" href="#tree_sitter-MAX_COST_DIFFERENCE">tree_sitter.MAX_COST_DIFFERENCE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L11" target="_blank" rel="noopener" title="tree_sitter.MAX_COST_DIFFERENCE on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub const tree_sitter.MAX_COST_DIFFERENCE: u32
```

<div class="ref-item" id="tree_sitter-MAX_ITERATOR_COUNT"><a class="ref-name" href="#tree_sitter-MAX_ITERATOR_COUNT">tree_sitter.MAX_ITERATOR_COUNT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L7" target="_blank" rel="noopener" title="tree_sitter.MAX_ITERATOR_COUNT on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub const tree_sitter.MAX_ITERATOR_COUNT: u64
```

<div class="ref-item" id="tree_sitter-MAX_LINK_COUNT"><a class="ref-name" href="#tree_sitter-MAX_LINK_COUNT">tree_sitter.MAX_LINK_COUNT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L6" target="_blank" rel="noopener" title="tree_sitter.MAX_LINK_COUNT on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub const tree_sitter.MAX_LINK_COUNT: u64
```

<div class="ref-item" id="tree_sitter-MAX_VERSION_COUNT"><a class="ref-name" href="#tree_sitter-MAX_VERSION_COUNT">tree_sitter.MAX_VERSION_COUNT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L4" target="_blank" rel="noopener" title="tree_sitter.MAX_VERSION_COUNT on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub const tree_sitter.MAX_VERSION_COUNT: u32
```

<div class="ref-item" id="tree_sitter-MAX_VERSION_COUNT_OVERFLOW"><a class="ref-name" href="#tree_sitter-MAX_VERSION_COUNT_OVERFLOW">tree_sitter.MAX_VERSION_COUNT_OVERFLOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L5" target="_blank" rel="noopener" title="tree_sitter.MAX_VERSION_COUNT_OVERFLOW on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub const tree_sitter.MAX_VERSION_COUNT_OVERFLOW: u32
```

<div class="ref-item" id="tree_sitter-META_NAMED"><a class="ref-name" href="#tree_sitter-META_NAMED">tree_sitter.META_NAMED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L16" target="_blank" rel="noopener" title="tree_sitter.META_NAMED on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub const tree_sitter.META_NAMED: u8
```

<div class="ref-item" id="tree_sitter-META_SUPERTYPE"><a class="ref-name" href="#tree_sitter-META_SUPERTYPE">tree_sitter.META_SUPERTYPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood#L8" target="_blank" rel="noopener" title="tree_sitter.META_SUPERTYPE on GitHub">pkg/tree_sitter/query.blood ↗</a></div>

```blood sig
pub const tree_sitter.META_SUPERTYPE: u8
```

Symbol metadata bit identifying a hidden supertype node in `Language.symbol_meta`.

<div class="ref-item" id="tree_sitter-META_VISIBLE"><a class="ref-name" href="#tree_sitter-META_VISIBLE">tree_sitter.META_VISIBLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L15" target="_blank" rel="noopener" title="tree_sitter.META_VISIBLE on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub const tree_sitter.META_VISIBLE: u8
```

<div class="ref-item" id="tree_sitter-NODE_NONE"><a class="ref-name" href="#tree_sitter-NODE_NONE">tree_sitter.NODE_NONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood#L3" target="_blank" rel="noopener" title="tree_sitter.NODE_NONE on GitHub">pkg/tree_sitter/tree.blood ↗</a></div>

```blood sig
pub const tree_sitter.NODE_NONE: u32
```

<div class="ref-item" id="tree_sitter-STATE_ERROR"><a class="ref-name" href="#tree_sitter-STATE_ERROR">tree_sitter.STATE_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L6" target="_blank" rel="noopener" title="tree_sitter.STATE_ERROR on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub const tree_sitter.STATE_ERROR: u16
```

<div class="ref-item" id="tree_sitter-STATE_NONE"><a class="ref-name" href="#tree_sitter-STATE_NONE">tree_sitter.STATE_NONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L7" target="_blank" rel="noopener" title="tree_sitter.STATE_NONE on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub const tree_sitter.STATE_NONE: u16
```

<div class="ref-item" id="tree_sitter-STATUS_ACTIVE"><a class="ref-name" href="#tree_sitter-STATUS_ACTIVE">tree_sitter.STATUS_ACTIVE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L13" target="_blank" rel="noopener" title="tree_sitter.STATUS_ACTIVE on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub const tree_sitter.STATUS_ACTIVE: u8
```

<div class="ref-item" id="tree_sitter-STATUS_HALTED"><a class="ref-name" href="#tree_sitter-STATUS_HALTED">tree_sitter.STATUS_HALTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L15" target="_blank" rel="noopener" title="tree_sitter.STATUS_HALTED on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub const tree_sitter.STATUS_HALTED: u8
```

<div class="ref-item" id="tree_sitter-STATUS_PAUSED"><a class="ref-name" href="#tree_sitter-STATUS_PAUSED">tree_sitter.STATUS_PAUSED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood#L14" target="_blank" rel="noopener" title="tree_sitter.STATUS_PAUSED on GitHub">pkg/tree_sitter/gss.blood ↗</a></div>

```blood sig
pub const tree_sitter.STATUS_PAUSED: u8
```

<div class="ref-item" id="tree_sitter-SYM_EOF"><a class="ref-name" href="#tree_sitter-SYM_EOF">tree_sitter.SYM_EOF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L3" target="_blank" rel="noopener" title="tree_sitter.SYM_EOF on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub const tree_sitter.SYM_EOF: u16
```

<div class="ref-item" id="tree_sitter-SYM_ERROR"><a class="ref-name" href="#tree_sitter-SYM_ERROR">tree_sitter.SYM_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L4" target="_blank" rel="noopener" title="tree_sitter.SYM_ERROR on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub const tree_sitter.SYM_ERROR: u16
```

<div class="ref-item" id="tree_sitter-SYM_ERROR_REPEAT"><a class="ref-name" href="#tree_sitter-SYM_ERROR_REPEAT">tree_sitter.SYM_ERROR_REPEAT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood#L5" target="_blank" rel="noopener" title="tree_sitter.SYM_ERROR_REPEAT on GitHub">pkg/tree_sitter/table.blood ↗</a></div>

```blood sig
pub const tree_sitter.SYM_ERROR_REPEAT: u16
```


## Trait implementations

<p class="ref-impls"><code id="tree_sitter-Eq_for_BadQuery">Eq for tree_sitter.BadQuery</code> <code id="tree_sitter-Eq_for_CaptureId">Eq for tree_sitter.CaptureId</code> <code id="tree_sitter-Eq_for_ParseKind">Eq for tree_sitter.ParseKind</code> <code id="tree_sitter-Eq_for_PatternId">Eq for tree_sitter.PatternId</code> <code id="tree_sitter-Eq_for_PropertyKind">Eq for tree_sitter.PropertyKind</code> <code id="tree_sitter-Eq_for_QcStep">Eq for tree_sitter.QcStep</code> <code id="tree_sitter-Eq_for_Quantifier">Eq for tree_sitter.Quantifier</code> <code id="tree_sitter-Eq_for_QueryCaptureHit">Eq for tree_sitter.QueryCaptureHit</code> <code id="tree_sitter-Eq_for_QueryErrorKind">Eq for tree_sitter.QueryErrorKind</code> <code id="tree_sitter-Eq_for_QueryMatch">Eq for tree_sitter.QueryMatch</code> <code id="tree_sitter-Eq_for_QueryPredicateStep">Eq for tree_sitter.QueryPredicateStep</code> <code id="tree_sitter-Eq_for_QueryProperty">Eq for tree_sitter.QueryProperty</code> <code id="tree_sitter-Eq_for_StringId">Eq for tree_sitter.StringId</code> <code id="tree_sitter-Eq_for_SymbolType">Eq for tree_sitter.SymbolType</code> <code id="tree_sitter-Hash_for_CaptureId">Hash for tree_sitter.CaptureId</code> <code id="tree_sitter-Hash_for_PatternId">Hash for tree_sitter.PatternId</code> <code id="tree_sitter-Hash_for_StringId">Hash for tree_sitter.StringId</code> <code id="tree_sitter-Ord_for_CaptureId">Ord for tree_sitter.CaptureId</code> <code id="tree_sitter-Ord_for_PatternId">Ord for tree_sitter.PatternId</code> <code id="tree_sitter-Ord_for_StringId">Ord for tree_sitter.StringId</code> <code id="tree_sitter-PropertyProvider_for_NoProperties">PropertyProvider for tree_sitter.NoProperties</code> <code id="tree_sitter-Show_for_BadQuery">Show for tree_sitter.BadQuery</code> <code id="tree_sitter-Show_for_CaptureId">Show for tree_sitter.CaptureId</code> <code id="tree_sitter-Show_for_PatternId">Show for tree_sitter.PatternId</code> <code id="tree_sitter-Show_for_PropertyKind">Show for tree_sitter.PropertyKind</code> <code id="tree_sitter-Show_for_Quantifier">Show for tree_sitter.Quantifier</code> <code id="tree_sitter-Show_for_QueryErrorKind">Show for tree_sitter.QueryErrorKind</code> <code id="tree_sitter-Show_for_StringId">Show for tree_sitter.StringId</code> <code id="tree_sitter-Show_for_SymbolType">Show for tree_sitter.SymbolType</code> <code id="tree_sitter-TextMatcher_for_NoRegexMatcher">TextMatcher for tree_sitter.NoRegexMatcher</code></p>


## Files

| File | Items |
|---|---|
| [pkg/tree_sitter/gss.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/gss.blood) | 34 |
| [pkg/tree_sitter/parser.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/parser.blood) | 8 |
| [pkg/tree_sitter/query_cursor.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query_cursor.blood) | 35 |
| [pkg/tree_sitter/query.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/query.blood) | 50 |
| [pkg/tree_sitter/scanner.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/scanner.blood) | 12 |
| [pkg/tree_sitter/sexp.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/sexp.blood) | 3 |
| [pkg/tree_sitter/table.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/table.blood) | 32 |
| [pkg/tree_sitter/tree.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/tree_sitter/tree.blood) | 74 |
