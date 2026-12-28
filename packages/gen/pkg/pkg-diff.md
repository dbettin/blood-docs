---
title: diff
description: Diffs, patches and three-way merges. 151 public items.
---

```sh
blood pkg add diff
```

This page has the README from [pkg/diff](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/diff) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

`pkg/diff` compares bytes, writes unified patches, applies one file's patch, and matches edits in
pure Blood with `caps: []`. `apps/bdiff` handles files, directories, and terminal output.

```blood show
let old = "port = 8000\n"
let new = "port = 8080\n"
let patch = diff.format_unified(old, new, "before", "after", 3)
let rebuilt = diff.apply_unified(old, patch)?
assert rebuilt.view_of().eq(new)
```

## Public API

| Call | Result |
| --- | --- |
| `diff_lines(a, b)` | Maximal `Equal`, `Delete`, and `Insert` runs. |
| `stats(edits)`, `group_hunks(edits, context)` | Counts; owned hunks with ranges. |
| `format_unified` / `format_unified_raw` | Unified patch from UTF-8 or byte labels; zero bytes when identical. |
| `apply_unified(base, patch)` | Exact-context single-file applier; fails with `PatchError`. |
| `patch_rows(patch)` | Zero-copy cursor over unified patches. |
| `compare(a, b, options, context)` | `Comparison` with script; stream `Section`s via `next`, plus `changed`, `visible_stats`. |
| `same_lines(a, b, options)` | Case/space-folding comparison without a script. |
| `Differ.new(move base)` | Reusable base and scratch: `update`, `edits`, `original`. |
| `jsdiff_runs`, `jsdiff_patch` | `diff@8.0.4`-compatible runs and patch formatting. |
| `edit_matches`, `edit_apply` | Exact LF, Unicode, and trailing-whitespace matching; preserves region line endings. |

`Options` selects `space` (`.Exact`, `.Trailing`, `.Change`, `.All`), `ignore_case` (ASCII-only),
`ignore_blank`, and `algorithm` (`.Standard`, `.Minimal`). Zero-based offsets; `Edit` has
`op`, `a_start`, `a_len`, `b_start`, `b_len`, covering both inputs in order.

## Limits

`apply_unified` checks context and deleted lines byte for byte and never writes partial output.
`PatchError` is `NotAPatch` (no line field), or `BadHunk`, `Mismatch`, or `MultiFile` (a second
`--- ` or `diff --git ` header) with 0-based patch line `at`. Formatting then applying round trips
exactly for differing inputs, including CRLF and missing newlines; identical inputs emit zero bytes,
which `apply_unified` rejects with `NotAPatch` (skip applying empty patches). Ignore flags describe only visible changes; use
exact comparison for round trips and `Comparison.changed(a, b)` to settle `ignore_blank`.

Standard bounds search work and may tie differently from `diff_lines`; `.Minimal` searches
shortest and can take quadratic time. Large ranges fall back to replacement. `patch_rows` `raw`
spans include trailing newlines and partition the patch; `label`, `section`, and `text` omit
markers and newlines.

## C ABI

```sh
blood build pkg/diff --cdylib --target wasm32-unknown-unknown -o libblood_diff.wasm
blood build pkg/diff --cdylib -o libblood_diff.so --emit-header blood_diff.h
```

Ten exports: `blood_diff_abi_version`, `blood_diff_unified`, `blood_diff_patch`,
`blood_diff_lines`, `blood_edit_find`, `blood_edit_replace`, `blood_differ_new`,
`blood_differ_lines`, `blood_differ_unified`, `blood_differ_free`.
`blood_diff_abi_version()` returns `1`. `blood_diff_unified` writes jsdiff-compatible unified patches
(one-shot header flags are separate from `blood_differ_unified`); `blood_diff_patch` prepends a
little-endian 16-byte counts header; `blood_diff_lines` prepends a little-endian 16-byte header
before 40-byte runs;
`blood_edit_find` returns spans and matched tier; `blood_edit_replace` returns the replaced file.

Writers return the total byte length needed and write `min(total, cap)`; pass `cap == 0` to size.
Lengths exceeding `INT64_MAX` (`std.i64.MAX`), packed-total overflow, or overflowing 32-bit header fields return
`-1` (`BDIFF_ERR_OVERFLOW`). Malformed UTF-8 is compared as opaque bytes.

- **Slices:** `(NULL, 0)` is the only legal null (sizing probe). `(NULL, n)` for `n > 0` or an
  impossible length is rejected before entering Blood: the native trap firewall returns `0`
  (which collides with a valid 0-byte writer length), while freestanding `wasm32` traps. Nonempty
  slices must be live and output must be disjoint from inputs.
- **JS/Bun callers:** Use `BigInt` for handles and writer results in Wasm and `bun:ffi`. JavaScript
  strings are UTF-16; `Buffer.from(text, "utf8")` replaces unpaired surrogates (`0xD800..0xDFFF`)
  with 3-byte `U+FFFD`, shifting returned byte offsets and spans. Reject or pass through unpaired
  surrogates before encoding and convert returned byte offsets back to UTF-16 indices (for example, `bytes.subarray(0, offset).toString("utf8").length` for valid UTF-8 on a character boundary).

`blood_differ_new(base, len)` copies the base once and returns an opaque `uint64_t` handle (0 on
failure); the base can be released immediately. Updates, labels, and output are borrowed for the
call; reuse retains indexes, scratch, and buffers. Serialize calls. `blood_differ_lines` and
`blood_differ_unified` take `flags = 0` or `BDIFF_MINIMAL` (1); bad flags or an invalid, stale,
or busy handle return `-2` (`BDIFF_ERR_INVALID`) without writing. `blood_differ_free` ignores
zero, invalid, busy, and freed handles; busy handles still need freeing.

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="diff-Comparison"><a class="ref-name" href="#diff-Comparison">diff.Comparison</a><a class="ref-of" href="#of-diff-Comparison">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L373" target="_blank" rel="noopener" title="diff.Comparison on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub struct diff.Comparison { left: std.Vec<u64>, right: std.Vec<u64>, edits: std.Vec<Edit>, opts: Options }
```

The complete line index and edit script, ready for one or more renderers.
Only offsets survive the search: all bytes still belong to the caller.
In particular, normalized comparison never leaks normalized text into a patch.

<div class="ref-members" id="of-diff-Comparison">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="diff-Comparison-changed" data-of="diff.Comparison"><a class="ref-name" href="#diff-Comparison-changed">diff.Comparison.changed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L581" target="_blank" rel="noopener" title="diff.Comparison.changed on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub fn diff.Comparison.changed(c: Comparison, a: [u8], b: [u8]) -> bool
```

<div class="ref-item" id="diff-Comparison-next" data-of="diff.Comparison"><a class="ref-name" href="#diff-Comparison-next">diff.Comparison.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L570" target="_blank" rel="noopener" title="diff.Comparison.next on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub fn diff.Comparison.next(c: Comparison, a: [u8], b: [u8], context: u64, mut at: u64) -> Option<Section>
```

Advance over one reportable hunk without materializing it. Use context
zero for normal format, ed or a yes/no question.

<div class="ref-item" id="diff-Comparison-visible_stats" data-of="diff.Comparison"><a class="ref-name" href="#diff-Comparison-visible_stats">diff.Comparison.visible_stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L589" target="_blank" rel="noopener" title="diff.Comparison.visible_stats on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub fn diff.Comparison.visible_stats(c: Comparison, a: [u8], b: [u8]) -> Stats
```

Count the changes the reader will see, before adding display context.
An ignored deletion still belongs to the unchanged baseline; ignoring
an insertion does not grow it. Blank lines inside a visible change count.

</div>

<div class="ref-item" id="diff-Differ"><a class="ref-name" href="#diff-Differ">diff.Differ</a><a class="ref-of" href="#of-diff-Differ">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/differ.blood#L6" target="_blank" rel="noopener" title="diff.Differ on GitHub">pkg/diff/differ.blood ↗</a></div>

```blood sig
pub struct diff.Differ
```

An owned, immutable base and reusable storage for comparisons against
successive revisions. Only the base survives as text. The caller keeps
the revision and can discard it immediately after consuming the edits.

<div class="ref-members" id="of-diff-Differ">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="diff-Differ-edits" data-of="diff.Differ"><a class="ref-name" href="#diff-Differ-edits">diff.Differ.edits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/differ.blood#L52" target="_blank" rel="noopener" title="diff.Differ.edits on GitHub">pkg/diff/differ.blood ↗</a></div>

```blood sig
pub fn diff.Differ.edits(d: Differ) -> [Edit]
```

Borrow the most recent script. Consume it before refreshing the differ.

<div class="ref-item" id="diff-Differ-new" data-of="diff.Differ"><a class="ref-name" href="#diff-Differ-new">diff.Differ.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/differ.blood#L29" target="_blank" rel="noopener" title="diff.Differ.new on GitHub">pkg/diff/differ.blood ↗</a></div>

```blood sig
pub fn diff.Differ.new(move base: Vec<u8>) -> Differ
```

Transfer the original file without copying it. Reserve for a similarly
sized revision and a bounded edit trace before the first comparison.

<div class="ref-item" id="diff-Differ-original" data-of="diff.Differ"><a class="ref-name" href="#diff-Differ-original">diff.Differ.original</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/differ.blood#L48" target="_blank" rel="noopener" title="diff.Differ.original on GitHub">pkg/diff/differ.blood ↗</a></div>

```blood sig
pub fn diff.Differ.original(d: Differ) -> [u8]
```

<div class="ref-item" id="diff-Differ-update" data-of="diff.Differ"><a class="ref-name" href="#diff-Differ-update">diff.Differ.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/differ.blood#L57" target="_blank" rel="noopener" title="diff.Differ.update on GitHub">pkg/diff/differ.blood ↗</a></div>

```blood sig
pub fn diff.Differ.update(mut d: Differ, revision: [u8], algorithm: Algorithm)
```

No hashing is necessary on a sparse edit. On the first dense edit
intern the base once. Subsequent revisions only reset occurrence counts,
probe the table and make a working copy of the base IDs, never its bytes.

</div>

<div class="ref-item" id="diff-Edit"><a class="ref-name" href="#diff-Edit">diff.Edit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/diff.blood#L15" target="_blank" rel="noopener" title="diff.Edit on GitHub">pkg/diff/diff.blood ↗</a></div>

```blood sig
pub struct diff.Edit { op: EditOp, a_start: u64, a_len: u64, b_start: u64, b_len: u64 }
```

One maximal run of the same edit. `a_len` lines of A at 0-based line `a_start` are kept or
dropped, and `b_len` lines of B at `b_start` are kept or added: a `Delete` has `b_len == 0`
and an `Insert` has `a_len == 0`, so `a_len` and `b_len` sum to each side's line count.

<div class="ref-item" id="diff-Hunk"><a class="ref-name" href="#diff-Hunk">diff.Hunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/diff.blood#L25" target="_blank" rel="noopener" title="diff.Hunk on GitHub">pkg/diff/diff.blood ↗</a></div>

```blood sig
pub struct diff.Hunk { a_start: u64, a_count: u64, b_start: u64, b_count: u64, edits: std.Vec<Edit> }
```

A unified hunk: one change group with its context, and the 1-based starts the `@@` header
prints. A side with no lines in the hunk starts at the line before it, as `diff -u` writes it.

<div class="ref-item" id="diff-HunkHeader"><a class="ref-name" href="#diff-HunkHeader">diff.HunkHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L18" target="_blank" rel="noopener" title="diff.HunkHeader on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub struct diff.HunkHeader { a_start: u64, a_count: u64, b_start: u64, b_count: u64 }
```

One parsed `@@` header: the 1-based starts and the line counts it names, so a renderer reads
a patch's own counts instead of scanning the same digits a second time.

<div class="ref-item" id="diff-JsDiff"><a class="ref-name" href="#diff-JsDiff">diff.JsDiff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/jsdiff.blood#L25" target="_blank" rel="noopener" title="diff.JsDiff on GitHub">pkg/diff/jsdiff.blood ↗</a></div>

```blood sig
pub struct diff.JsDiff { runs: std.Vec<Edit>, exact: bool }
```

A jsdiff-compatible diff: the runs in jsdiff's own order, and whether the exact search
answered them. `exact == false` means the budget ran out and the bounded patience-Myers
diff supplied a valid script instead (same round trip, not the same tie-break).

<div class="ref-item" id="diff-JsPatch"><a class="ref-name" href="#diff-JsPatch">diff.JsPatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/jsdiff.blood#L31" target="_blank" rel="noopener" title="diff.JsPatch on GitHub">pkg/diff/jsdiff.blood ↗</a></div>

```blood sig
pub struct diff.JsPatch { patch: std.bytes.Bytes, additions: u64, deletions: u64, hunks: u64 }
```

What a formatted jsdiff patch is: its bytes and the counts `fileDiff` reports.

<div class="ref-item" id="diff-Lines"><a class="ref-name" href="#diff-Lines">diff.Lines</a><a class="ref-of" href="#of-diff-Lines">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L7" target="_blank" rel="noopener" title="diff.Lines on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub struct diff.Lines
```

A file split into lines. `starts[i]` is line `i`'s first byte and `starts[n]` is the file's
length, so line `i` is `[starts[i], starts[i + 1])` and its trailing `\n`, when it has one, is
part of the line. A last line without a newline therefore stays different from the same text
with one, which is what `diff` reports.

<div class="ref-members" id="of-diff-Lines">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="diff-Lines-len" data-of="diff.Lines"><a class="ref-name" href="#diff-Lines-len">diff.Lines.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L15" target="_blank" rel="noopener" title="diff.Lines.len on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub fn diff.Lines.len(l: Lines) -> u64
```

<div class="ref-item" id="diff-Lines-same" data-of="diff.Lines"><a class="ref-name" href="#diff-Lines-same">diff.Lines.same</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L51" target="_blank" rel="noopener" title="diff.Lines.same on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub fn diff.Lines.same(l: Lines, a: [u8], i: u64, other: Lines, b: [u8], j: u64) -> bool
```

Whether line `i` of `l` is byte-identical to line `j` of `other`.

</div>

<div class="ref-item" id="diff-MatchSet"><a class="ref-name" href="#diff-MatchSet">diff.MatchSet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L30" target="_blank" rel="noopener" title="diff.MatchSet on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub struct diff.MatchSet { spans: std.Vec<MatchSpan>, tier: MatchTier }
```

Every span `edit.ts` would replace, and the pass that found them.

<div class="ref-item" id="diff-MatchSpan"><a class="ref-name" href="#diff-MatchSpan">diff.MatchSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L15" target="_blank" rel="noopener" title="diff.MatchSpan on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub struct diff.MatchSpan { start: u64, end: u64 }
```

One matched span, in the source's own bytes.

<div class="ref-item" id="diff-Merge3Options"><a class="ref-name" href="#diff-Merge3Options">diff.Merge3Options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/merge3.blood#L11" target="_blank" rel="noopener" title="diff.Merge3Options on GitHub">pkg/diff/merge3.blood ↗</a></div>

```blood sig
pub struct diff.Merge3Options { marker_size: u64, style: ConflictStyle, base_label: str, ours_label: str, theirs_label: str, union_lists: bool, eol: str }
```

One 3-way line merge's knobs: the marker width (Git's `%L`), the style, the labels Git hands
a driver, and whether a one-line list conflict may resolve by set union.

- `marker_size: u64`: `0` means 7, and anything over 64 counts as 64.
- `union_lists: bool`: Resolve a 1-line list conflict (`@derive(Eq, Show)`, `needs { a, b }`) by union when the prefix, the suffix and every element are pure atoms. The caller re-parses the result.
- `eol: str`: Optional explicit EOL (`\r\n` or `\n`) for conflict markers and synthesized line breaks. Empty means auto-detect from `ours` / `base` / `theirs`.

<div class="ref-item" id="diff-Merge3Out"><a class="ref-name" href="#diff-Merge3Out">diff.Merge3Out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/merge3.blood#L27" target="_blank" rel="noopener" title="diff.Merge3Out on GitHub">pkg/diff/merge3.blood ↗</a></div>

```blood sig
pub struct diff.Merge3Out { bytes: std.bytes.Bytes, conflicts: u64 }
```

A merged file's bytes and how many hunks conflicted.

<div class="ref-item" id="diff-Options"><a class="ref-name" href="#diff-Options">diff.Options</a><a class="ref-of" href="#of-diff-Options">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L15" target="_blank" rel="noopener" title="diff.Options on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub struct diff.Options { space: Space, ignore_case: bool, ignore_blank: bool, algorithm: Algorithm }
```

<div class="ref-members" id="of-diff-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="diff-Options-normalizes" data-of="diff.Options"><a class="ref-name" href="#diff-Options-normalizes">diff.Options.normalizes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L22" target="_blank" rel="noopener" title="diff.Options.normalizes on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub fn diff.Options.normalizes(o: Options) -> bool
```

</div>

<div class="ref-item" id="diff-PatchRows"><a class="ref-name" href="#diff-PatchRows">diff.PatchRows</a><a class="ref-of" href="#of-diff-PatchRows">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L109" target="_blank" rel="noopener" title="diff.PatchRows on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub struct diff.PatchRows
```

Zero-copy, pull-based cursor over the display rows of a unified patch (including multi-file
`git diff` output and arbitrary preamble text). Copy a cursor to bookmark and rewind.

The cursor borrows the caller's `[u8]` slice without copying or allocating; do not use it after
the underlying slice's storage is freed or mutated.

<div class="ref-members" id="of-diff-PatchRows">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="diff-PatchRows-next" data-of="diff.PatchRows"><a class="ref-name" href="#diff-PatchRows-next">diff.PatchRows.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L135" target="_blank" rel="noopener" title="diff.PatchRows.next on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub fn diff.PatchRows.next(mut r: PatchRows) -> Option<PatchRow>
```

Advances `r` by one physical line and classifies it, returning `.None` at EOF and on every
subsequent call. Allocates no heap memory and never traps on truncated or malformed input.

</div>

<div class="ref-item" id="diff-Presentation"><a class="ref-name" href="#diff-Presentation">diff.Presentation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/render.blood#L6" target="_blank" rel="noopener" title="diff.Presentation on GitHub">pkg/diff/render.blood ↗</a></div>

```blood sig
pub struct diff.Presentation { color: bool, expand_tabs: bool, initial_tab: bool, suppress_blank_empty: bool }
```

Text decoration is applied as lines are emitted, before their newline.
A marker that follows an unterminated line is never part of that line.

<div class="ref-item" id="diff-Rows"><a class="ref-name" href="#diff-Rows">diff.Rows</a><a class="ref-of" href="#of-diff-Rows">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/render.blood#L79" target="_blank" rel="noopener" title="diff.Rows on GitHub">pkg/diff/render.blood ↗</a></div>

```blood sig
pub struct diff.Rows
```

A resumable run of original lines. `offset` counts input bytes in the
current line, so a single enormous line can cross many output buffers
without repeating its prefix, color, or end-of-file marker.

<div class="ref-members" id="of-diff-Rows">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="diff-Rows-new" data-of="diff.Rows"><a class="ref-name" href="#diff-Rows-new">diff.Rows.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/render.blood#L86" target="_blank" rel="noopener" title="diff.Rows.new on GitHub">pkg/diff/render.blood ↗</a></div>

```blood sig
pub fn diff.Rows.new() -> Rows
```

Returns a fresh `Rows` cursor at the start of a line run.

<div class="ref-item" id="diff-Rows-push" data-of="diff.Rows"><a class="ref-name" href="#diff-Rows-push">diff.Rows.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/render.blood#L175" target="_blank" rel="noopener" title="diff.Rows.push on GitHub">pkg/diff/render.blood ↗</a></div>

```blood sig
pub fn diff.Rows.push(mut w: Rows, mut out: std.bytes.Bytes, d: [u8], starts: [u64], from: u64, to: u64, prefix: str, ink: Ink, p: Presentation, limit: u64) -> bool
```

Append lines [from, to). Drain `out` and resume on false. `limit` is a
soft byte cap: a prefix, tab stop or EOF marker may cross the boundary.
An empty prefix copies script data, without adding newlines or markers.

</div>

<div class="ref-item" id="diff-Section"><a class="ref-name" href="#diff-Section">diff.Section</a><a class="ref-of" href="#of-diff-Section">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L519" target="_blank" rel="noopener" title="diff.Section on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub struct diff.Section { from: u64, to: u64, a0: u64, a1: u64, b0: u64, b1: u64 }
```

A half-open range of edits and the lines it covers, with context trimmed
at each edge. Starts stay zero-based; the renderer owns display numbering.

<div class="ref-members" id="of-diff-Section">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="diff-Section-part" data-of="diff.Section"><a class="ref-name" href="#diff-Section-part">diff.Section.part</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L606" target="_blank" rel="noopener" title="diff.Section.part on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub fn diff.Section.part(s: Section, edits: [Edit], k: u64) -> Edit
```

<div class="ref-item" id="diff-Section-parts" data-of="diff.Section"><a class="ref-name" href="#diff-Section-parts">diff.Section.parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L602" target="_blank" rel="noopener" title="diff.Section.parts on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub fn diff.Section.parts(s: Section) -> u64
```

The first and last parts are the clipped context, possibly empty.
All other parts directly index the original edit vector.

</div>

<div class="ref-item" id="diff-Span"><a class="ref-name" href="#diff-Span">diff.Span</a><a class="ref-of" href="#of-diff-Span">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L27" target="_blank" rel="noopener" title="diff.Span on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub struct diff.Span { start: u64, end: u64 }
```

Half-open byte span `[start, end)` into the patch slice passed to `patch_rows`.

<div class="ref-members" id="of-diff-Span">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="diff-Span-is_empty" data-of="diff.Span"><a class="ref-name" href="#diff-Span-is_empty">diff.Span.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L40" target="_blank" rel="noopener" title="diff.Span.is_empty on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub fn diff.Span.is_empty(span: Span) -> bool
```

Whether `span` covers zero bytes.

<div class="ref-item" id="diff-Span-len" data-of="diff.Span"><a class="ref-name" href="#diff-Span-len">diff.Span.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L34" target="_blank" rel="noopener" title="diff.Span.len on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub fn diff.Span.len(span: Span) -> u64
```

Byte length of `span` (`0` when `span.start >= span.end`).

<div class="ref-item" id="diff-Span-slice" data-of="diff.Span"><a class="ref-name" href="#diff-Span-slice">diff.Span.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L46" target="_blank" rel="noopener" title="diff.Span.slice on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub fn diff.Span.slice(span: Span, data: [u8]) -> [u8]
```

Borrow `data[span.start..span.end]`, returning an empty slice when out of bounds.

</div>

<div class="ref-item" id="diff-SplitRegion"><a class="ref-name" href="#diff-SplitRegion">diff.SplitRegion</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match/align.blood#L13" target="_blank" rel="noopener" title="diff.SplitRegion on GitHub">pkg/diff/edit_match/align.blood ↗</a></div>

```blood sig
pub struct diff.SplitRegion { starts: std.Vec<u64>, text_ends: std.Vec<u64>, endings: std.Vec<MatchSpan> }
```

A region split at `\r?\n`: line `i`'s text is `starts[i]..text_ends[i]`, and `endings[i]` is
its own `\r\n` or `\n` (empty for a last line the region did not end with).

<div class="ref-item" id="diff-Stats"><a class="ref-name" href="#diff-Stats">diff.Stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/diff.blood#L35" target="_blank" rel="noopener" title="diff.Stats on GitHub">pkg/diff/diff.blood ↗</a></div>

```blood sig
pub struct diff.Stats { added: u64, deleted: u64, equal: u64 }
```

How many lines each side gained, lost and kept.

<div class="ref-item" id="diff-Unified"><a class="ref-name" href="#diff-Unified">diff.Unified</a><a class="ref-of" href="#of-diff-Unified">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/render.blood#L264" target="_blank" rel="noopener" title="diff.Unified on GitHub">pkg/diff/render.blood ↗</a></div>

```blood sig
pub struct diff.Unified
```

One unified hunk. Step zero emits the header, then each step consumes
one edit or its clipped context. No caller has to collect whole hunks.

<div class="ref-members" id="of-diff-Unified">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="diff-Unified-new" data-of="diff.Unified"><a class="ref-name" href="#diff-Unified-new">diff.Unified.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/render.blood#L270" target="_blank" rel="noopener" title="diff.Unified.new on GitHub">pkg/diff/render.blood ↗</a></div>

```blood sig
pub fn diff.Unified.new() -> Unified
```

Returns a fresh `Unified` hunk writer starting at the `@@` header.

<div class="ref-item" id="diff-Unified-push" data-of="diff.Unified"><a class="ref-name" href="#diff-Unified-push">diff.Unified.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/render.blood#L272" target="_blank" rel="noopener" title="diff.Unified.push on GitHub">pkg/diff/render.blood ↗</a></div>

```blood sig
pub fn diff.Unified.push(mut w: Unified, mut out: std.bytes.Bytes, a: [u8], b: [u8], c: Comparison, h: Section, base: u64, p: Presentation, limit: u64) -> bool
```

</div>

<div class="ref-item" id="diff-Window"><a class="ref-name" href="#diff-Window">diff.Window</a><a class="ref-of" href="#of-diff-Window">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L474" target="_blank" rel="noopener" title="diff.Window on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub struct diff.Window
```

A complete-line view enclosing all byte changes and up to `context`
extra lines per side. `base` counts omitted lines (not bytes); `lead` and
`trail` count common lines kept inside the window before/after the change.

<div class="ref-members" id="of-diff-Window">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="diff-Window-a_end" data-of="diff.Window"><a class="ref-name" href="#diff-Window-a_end">diff.Window.a_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L482" target="_blank" rel="noopener" title="diff.Window.a_end on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub fn diff.Window.a_end(w: Window) -> u64
```

End of the retained bytes in the first input.

<div class="ref-item" id="diff-Window-b_end" data-of="diff.Window"><a class="ref-name" href="#diff-Window-b_end">diff.Window.b_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L486" target="_blank" rel="noopener" title="diff.Window.b_end on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub fn diff.Window.b_end(w: Window) -> u64
```

End of the retained bytes in the second input.

<div class="ref-item" id="diff-Window-base" data-of="diff.Window"><a class="ref-name" href="#diff-Window-base">diff.Window.base</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L490" target="_blank" rel="noopener" title="diff.Window.base on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub fn diff.Window.base(w: Window) -> u64
```

Number of common lines before the retained window.

<div class="ref-item" id="diff-Window-start" data-of="diff.Window"><a class="ref-name" href="#diff-Window-start">diff.Window.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L478" target="_blank" rel="noopener" title="diff.Window.start on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub fn diff.Window.start(w: Window) -> u64
```

First byte retained in each input.

</div>


## Enums

<div class="ref-item" id="diff-Algorithm"><a class="ref-name" href="#diff-Algorithm">diff.Algorithm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L12" target="_blank" rel="noopener" title="diff.Algorithm on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub enum diff.Algorithm { Standard, Minimal }
```

The default filters likely noise and bounds the search on a difficult
rewrite. Minimal keeps every candidate and searches to the true meeting
point (possibly quadratic, as with `diff -d`).

<div class="ref-item" id="diff-ConflictStyle"><a class="ref-name" href="#diff-ConflictStyle">diff.ConflictStyle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/merge3.blood#L7" target="_blank" rel="noopener" title="diff.ConflictStyle on GitHub">pkg/diff/merge3.blood ↗</a></div>

```blood sig
pub enum diff.ConflictStyle { Merge, Diff3, Zdiff3 }
```

How a conflicting hunk renders: `Merge` writes only `<<<<<<<` / `=======` / `>>>>>>>`,
`Diff3` adds the `|||||||` base section, and `Zdiff3` peels the lines both sides already
agree on out of the hunk before marking what is left.

<div class="ref-item" id="diff-EditOp"><a class="ref-name" href="#diff-EditOp">diff.EditOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/diff.blood#L5" target="_blank" rel="noopener" title="diff.EditOp on GitHub">pkg/diff/diff.blood ↗</a></div>

```blood sig
pub enum diff.EditOp { Equal, Delete, Insert }
```

What one edit does: keep both sides, drop a run of A's lines, or add a run of B's.

<div class="ref-item" id="diff-Ending"><a class="ref-name" href="#diff-Ending">diff.Ending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match/align.blood#L6" target="_blank" rel="noopener" title="diff.Ending on GitHub">pkg/diff/edit_match/align.blood ↗</a></div>

```blood sig
pub enum diff.Ending { Lf, Crlf }
```

Which line ending a region uses.

<div class="ref-item" id="diff-Ink"><a class="ref-name" href="#diff-Ink">diff.Ink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/render.blood#L14" target="_blank" rel="noopener" title="diff.Ink on GitHub">pkg/diff/render.blood ↗</a></div>

```blood sig
pub enum diff.Ink { Plain, Header, Range, Removed, Added }
```

<div class="ref-item" id="diff-MatchTier"><a class="ref-name" href="#diff-MatchTier">diff.MatchTier</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L22" target="_blank" rel="noopener" title="diff.MatchTier on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub enum diff.MatchTier { Exact, Unicode, Trailing, None }
```

Which pass of `matchView` answered.

<div class="ref-item" id="diff-NoNewlineTarget"><a class="ref-name" href="#diff-NoNewlineTarget">diff.NoNewlineTarget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L52" target="_blank" rel="noopener" title="diff.NoNewlineTarget on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub enum diff.NoNewlineTarget { Context, Add, Delete, Unknown }
```

Which preceding hunk row a `\ No newline at end of file` marker qualifies.

<div class="ref-item" id="diff-PatchError"><a class="ref-name" href="#diff-PatchError">diff.PatchError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L7" target="_blank" rel="noopener" title="diff.PatchError on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub enum diff.PatchError { NotAPatch, BadHunk { at: u64 }, Mismatch { at: u64 }, MultiFile { at: u64 } }
```

Why a patch could not be applied: it holds no hunk, a hunk header does not parse, or a
context or deleted line does not match the file at the line the header named. Every `at`
field is the 0-based patch line index where the error occurred.

- `MultiFile { at: u64 }`: A second `--- ` or `diff --git ` header: one file's hunks cannot be applied to another.

<div class="ref-item" id="diff-PatchRow"><a class="ref-name" href="#diff-PatchRow">diff.PatchRow</a><a class="ref-of" href="#of-diff-PatchRow">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L66" target="_blank" rel="noopener" title="diff.PatchRow on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub enum diff.PatchRow { OldFile { label: Span, raw: Span }, NewFile { label: Span, raw: Span }, HunkHeader { header: HunkHeader, section: Span, raw: Span }, Context { old_line: u64, new_line: u64, text: Span, raw: Span }, Add { new_line: u64, text: Span, raw: Span }, Delete { old_line: u64, text: Span, raw: Span }, NoNewline { target: NoNewlineTarget, raw: Span }, Meta { text: Span, raw: Span } }
```

One display-oriented row yielded by `PatchRows`.

`raw` covers the line's exact original bytes in the input slice, including its trailing
`\r\n` or `\n` when present, so yielded rows partition `0..patch.len()` without gaps or
overlaps. `label`, `section`, and `text` omit the row's leading marker (when any) and any
trailing `\r\n` or `\n` (a bare `\r` without `\n` is kept).

- `OldFile { label: Span, raw: Span }`: A `--- ` or `---\t` old-file header outside an active hunk. `label` follows the 4-byte prefix.
- `NewFile { label: Span, raw: Span }`: A `+++ ` or `+++\t` new-file header outside an active hunk. `label` follows the 4-byte prefix.
- `HunkHeader { header: HunkHeader, section: Span, raw: Span }`: A `@@ -A[,N] +B[,M] @@` header parsed with `hunk_header`. `section` holds the optional heading after the closing `@@`, skipping at most one separating space or tab.
- `Context { old_line: u64, new_line: u64, text: Span, raw: Span }`: An unchanged hunk line (prefixed with `' '`, or a bare empty line inside a hunk). `old_line` and `new_line` are 1-based and saturate at `std.u64.MAX`.
- `Add { new_line: u64, text: Span, raw: Span }`: An added hunk line (prefixed with `'+'`). `new_line` is 1-based and saturates at `std.u64.MAX`.
- `Delete { old_line: u64, text: Span, raw: Span }`: A deleted hunk line (prefixed with `'-'`). `old_line` is 1-based and saturates at `std.u64.MAX`.
- `NoNewline { target: NoNewlineTarget, raw: Span }`: A `\ ` missing-newline marker inside a hunk or immediately following its last body line.
- `Meta { text: Span, raw: Span }`: Any other line outside an active hunk: `diff --git`, `index`, mode or rename lines, binary notices, preamble text, unparseable `@@` lines, or trailing lines after a completed hunk.

<div class="ref-members" id="of-diff-PatchRow">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="diff-PatchRow-raw" data-of="diff.PatchRow"><a class="ref-name" href="#diff-PatchRow-raw">diff.PatchRow.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L90" target="_blank" rel="noopener" title="diff.PatchRow.raw on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub fn diff.PatchRow.raw(row: PatchRow) -> Span
```

The full input span `raw` (including any trailing `\r\n` or `\n`) covered by `row`.

</div>

<div class="ref-item" id="diff-Space"><a class="ref-name" href="#diff-Space">diff.Space</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L6" target="_blank" rel="noopener" title="diff.Space on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub enum diff.Space { Exact, Trailing, Change, All }
```

How to compare horizontal and vertical whitespace *within* a line.
Change keeps leading whitespace significant, but not its amount.


## Functions

<div class="ref-item" id="diff-abi_edit_find"><a class="ref-name" href="#diff-abi_edit_find">diff.abi_edit_find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L257" target="_blank" rel="noopener" title="diff.abi_edit_find on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.abi_edit_find(source: [u8], search: [u8], mut out: [u8]) -> i64
```

Every place `edit.ts`'s `matchView` would replace `search` in `source`: the 8-byte header
(`count`, `tier`) and one 16-byte record per span (`start`, `end`) in source bytes. Tier `0`
is the exact LF view, `1` the typographic quote/dash/space normalization, `2` the
whitespace-trimmed line block, and `3` no match. A short buffer gets the first `cap` bytes,
so a `(NULL, 0)` sizing probe returns the length without touching memory.

This is the *ordinary* edit's view. The one edit whose spans depend on both strings is the
endings-only pair (`oldString` and `newString` that differ only in `\r`), which `edit.ts`
answers by searching the raw bytes for `oldString` with nothing normalized; `blood_edit_replace`
holds that pair and applies it, so ask it when the two strings differ only in `\r`.

<div class="ref-item" id="diff-abi_edit_replace"><a class="ref-name" href="#diff-abi_edit_replace">diff.abi_edit_replace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L326" target="_blank" rel="noopener" title="diff.abi_edit_replace on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.abi_edit_replace(source: [u8], search: [u8], replacement: [u8], flags: u32, mut out: [u8]) -> i64
```

`source` with every match of `search` replaced by `replacement`, exactly as `edit.ts` builds
it: the same matched spans, the same line-ending preservation inside the replaced regions.

<div class="ref-item" id="diff-abi_lines"><a class="ref-name" href="#diff-abi_lines">diff.abi_lines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L207" target="_blank" rel="noopener" title="diff.abi_lines on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.abi_lines(old: [u8], new: [u8], mut out: [u8]) -> i64
```

The structured line script: a 16-byte header (`runs`, exact flag, additions, deletions) and one
40-byte record per maximal run (`op`, `a_start`, `a_len`, `b_start`, `b_len`), all little-endian.
`op` is `0` keep, `1` delete, `2` insert. A short buffer gets the first `cap` bytes.

<div class="ref-item" id="diff-abi_patch"><a class="ref-name" href="#diff-abi_patch">diff.abi_patch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L185" target="_blank" rel="noopener" title="diff.abi_patch on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.abi_patch(file_a: [u8], file_b: [u8], old: [u8], new: [u8], hdr_a: [u8], hdr_b: [u8], context: u32, flags: u32, mut out: [u8]) -> i64
```

The fused `fileDiff` call: a 16-byte header (`additions`, `deletions`, `hunks`, `patch length`)
and the patch, in one crossing. A short buffer gets the first `cap` bytes of that answer.

<div class="ref-item" id="diff-abi_unified"><a class="ref-name" href="#diff-abi_unified">diff.abi_unified</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L177" target="_blank" rel="noopener" title="diff.abi_unified on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.abi_unified(file_a: [u8], file_b: [u8], old: [u8], new: [u8], hdr_a: [u8], hdr_b: [u8], context: u32, flags: u32, mut out: [u8]) -> i64
```

The unified patch `jsdiff 8.0.4` writes for `old` -> `new`: byte for byte when the search stays
inside its exact budget, and a bounded, round-trip-exact replacement when a pathological
rewrite would have made Myers quadratic. `flags` selects the header block, `context` the
unchanged lines each hunk keeps (jsdiff's default is 4).

<div class="ref-item" id="diff-abi_version"><a class="ref-name" href="#diff-abi_version">diff.abi_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L97" target="_blank" rel="noopener" title="diff.abi_version on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.abi_version() -> u32
```

<div class="ref-item" id="diff-advance_lines"><a class="ref-name" href="#diff-advance_lines">diff.advance_lines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L448" target="_blank" rel="noopener" title="diff.advance_lines on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub fn diff.advance_lines(d: [u8], pos: u64, context: u64) -> u64
```

Advances up to `context` complete lines forward from `pos`.

<div class="ref-item" id="diff-align_lines"><a class="ref-name" href="#diff-align_lines">diff.align_lines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match/align.blood#L127" target="_blank" rel="noopener" title="diff.align_lines on GitHub">pkg/diff/edit_match/align.blood ↗</a></div>

```blood sig
pub fn diff.align_lines(reg: [u8], before: SplitRegion, after: [u8], after_ranges: SplitRegion) -> Vec<i64>
```

`alignLines`: for each line of the replacement, the region line it keeps or takes the place of,
by the same longest-common-subsequence walk and the same `>=` tie (the old side advances first).
Lines are interned into 32-bit IDs via `key_hash` buckets confirmed once per line with
`key_same`, so both walks compare single integers and the table is four bytes a cell.

<div class="ref-item" id="diff-apply_unified"><a class="ref-name" href="#diff-apply_unified">diff.apply_unified</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L455" target="_blank" rel="noopener" title="diff.apply_unified on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub fn diff.apply_unified(base: [u8], patch: [u8]) -> std.bytes.Bytes fails { PatchError }
```

Rebuilds `base` with `patch` applied. Every context and deleted line is compared byte for byte
against the line the header names, so a patch that does not fit its file is refused by name
rather than producing a file that is silently wrong.

<div class="ref-item" id="diff-ascii_range"><a class="ref-name" href="#diff-ascii_range">diff.ascii_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L671" target="_blank" rel="noopener" title="diff.ascii_range on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.ascii_range(d: [u8], from: u64, to: u64) -> bool
```

Whether every byte in `d[from..to]` is ASCII, so no typographic mapping can apply: the hot
case for source code, and eight bytes at a time the cheap one to test.

<div class="ref-item" id="diff-c_differ_free"><a class="ref-name" href="#diff-c_differ_free">diff.c_differ_free</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L455" target="_blank" rel="noopener" title="diff.c_differ_free on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.c_differ_free(handle: u64)
```

As with other registry handles, the caller serializes free with updates.

<div class="ref-item" id="diff-c_differ_lines"><a class="ref-name" href="#diff-c_differ_lines">diff.c_differ_lines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L427" target="_blank" rel="noopener" title="diff.c_differ_lines on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.c_differ_lines(handle: u64, revision: [u8], flags: u32, mut out: [u8]) -> i64
```

Same packed header and 40-byte records as blood_diff_lines.

<div class="ref-item" id="diff-c_differ_new"><a class="ref-name" href="#diff-c_differ_new">diff.c_differ_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L411" target="_blank" rel="noopener" title="diff.c_differ_new on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.c_differ_new(base: [u8]) -> u64
```

The registry owns the bytes after this call, including on wasm32.

<div class="ref-item" id="diff-c_differ_unified"><a class="ref-name" href="#diff-c_differ_unified">diff.c_differ_unified</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L437" target="_blank" rel="noopener" title="diff.c_differ_unified on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.c_differ_unified(handle: u64, revision: [u8], old_label: [u8], new_label: [u8], context: u32, flags: u32, mut out: [u8]) -> i64
```

The two file labels select the ---/+++ header pair, with empty suffixes.

<div class="ref-item" id="diff-c_edit_find"><a class="ref-name" href="#diff-c_edit_find">diff.c_edit_find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L359" target="_blank" rel="noopener" title="diff.c_edit_find on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.c_edit_find(source: [u8], search: [u8], mut out: [u8]) -> i64
```

Every span `edit.ts` would replace: 8-byte header (`count`, `tier`), then 16-byte spans.

<div class="ref-item" id="diff-c_edit_replace"><a class="ref-name" href="#diff-c_edit_replace">diff.c_edit_replace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L365" target="_blank" rel="noopener" title="diff.c_edit_replace on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.c_edit_replace(source: [u8], search: [u8], replacement: [u8], flags: u32, mut out: [u8]) -> i64
```

`source` with every fuzzy match replaced, byte for byte what `edit.ts` commits.

<div class="ref-item" id="diff-c_lines"><a class="ref-name" href="#diff-c_lines">diff.c_lines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L353" target="_blank" rel="noopener" title="diff.c_lines on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.c_lines(old: [u8], new: [u8], mut out: [u8]) -> i64
```

The structured line script: 16-byte header, then 40-byte runs.

<div class="ref-item" id="diff-c_patch"><a class="ref-name" href="#diff-c_patch">diff.c_patch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L346" target="_blank" rel="noopener" title="diff.c_patch on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.c_patch(file_a: [u8], file_b: [u8], old: [u8], new: [u8], hdr_a: [u8], hdr_b: [u8], context: u32, flags: u32, mut out: [u8]) -> i64
```

`fileDiff` in one crossing: header (additions, deletions, hunks, patch length) then the patch.

<div class="ref-item" id="diff-c_unified"><a class="ref-name" href="#diff-c_unified">diff.c_unified</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L339" target="_blank" rel="noopener" title="diff.c_unified on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.c_unified(file_a: [u8], file_b: [u8], old: [u8], new: [u8], hdr_a: [u8], hdr_b: [u8], context: u32, flags: u32, mut out: [u8]) -> i64
```

The unified patch `diff@8.0.4` writes. Returns its length and writes `min(len, cap)` bytes.

<div class="ref-item" id="diff-c_version"><a class="ref-name" href="#diff-c_version">diff.c_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L335" target="_blank" rel="noopener" title="diff.c_version on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub fn diff.c_version() -> u32
```

ABI version (`1`).

<div class="ref-item" id="diff-cascade"><a class="ref-name" href="#diff-cascade">diff.cascade</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L623" target="_blank" rel="noopener" title="diff.cascade on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.cascade(source: [u8], view: [u8], needle: [u8], has_cr: bool) -> MatchSet
```

The three passes over one LF view: exact, typographic, then trailing-whitespace lines. A source
with no mappable codepoint skips the middle pass entirely, which is the common case for code
and the difference between four regex passes per line and one hash pass over the file.

<div class="ref-item" id="diff-compare"><a class="ref-name" href="#diff-compare">diff.compare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L465" target="_blank" rel="noopener" title="diff.compare on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub fn diff.compare(a: [u8], b: [u8], opts: Options, context: u64) -> Comparison
```

Compare with the boundary tie-break used for `context` lines of output.
The line index is retained, but the table and both frontiers die here.

<div class="ref-item" id="diff-compare_pretrimmed"><a class="ref-name" href="#diff-compare_pretrimmed">diff.compare_pretrimmed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L503" target="_blank" rel="noopener" title="diff.compare_pretrimmed on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub fn diff.compare_pretrimmed(a: [u8], b: [u8], opts: Options, w: Window, context: u64) -> Comparison
```

Compare slices already clipped by `w = window(full_a, full_b, context_gap(context))`,
preserving the exact `head`/`tail` immovable edge horizons so `slide` never pushes a
mid-file insertion/deletion past its trailing or leading context lines.

<div class="ref-item" id="diff-conflict_block"><a class="ref-name" href="#diff-conflict_block">diff.conflict_block</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/merge3.blood#L594" target="_blank" rel="noopener" title="diff.conflict_block on GitHub">pkg/diff/merge3.blood ↗</a></div>

```blood sig
pub fn diff.conflict_block(base: [u8], ours: [u8], theirs: [u8], opts: Merge3Options) -> Merge3Out
```

A conflict block around three whole slices, the shape a caller uses when it must give up on a
finer merge and keep every byte of both sides.

<div class="ref-item" id="diff-contains_crlf"><a class="ref-name" href="#diff-contains_crlf">diff.contains_crlf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match/align.blood#L30" target="_blank" rel="noopener" title="diff.contains_crlf on GitHub">pkg/diff/edit_match/align.blood ↗</a></div>

```blood sig
pub fn diff.contains_crlf(d: [u8]) -> bool
```

Whether `d` holds a `\r\n`: the scan jumps carriage return to carriage return.

<div class="ref-item" id="diff-context_gap"><a class="ref-name" href="#diff-context_gap">diff.context_gap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/diff.blood#L578" target="_blank" rel="noopener" title="diff.context_gap on GitHub">pkg/diff/diff.blood ↗</a></div>

```blood sig
pub fn diff.context_gap(context: u64) -> u64
```

<div class="ref-item" id="diff-copy_bytes"><a class="ref-name" href="#diff-copy_bytes">diff.copy_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L781" target="_blank" rel="noopener" title="diff.copy_bytes on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.copy_bytes(d: [u8]) -> std.bytes.Bytes
```

<div class="ref-item" id="diff-diff_lines"><a class="ref-name" href="#diff-diff_lines">diff.diff_lines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/diff.blood#L126" target="_blank" rel="noopener" title="diff.diff_lines on GitHub">pkg/diff/diff.blood ↗</a></div>

```blood sig
pub fn diff.diff_lines(a: [u8], b: [u8]) -> Vec<Edit>
```

The line edits between two byte strings, in order, each run maximal. Prefix and suffix lines
that agree are compared as raw bytes and skipped first, so the usual one-edit-in-a-big-file
case never hashes the unchanged edges or reaches the search.

<div class="ref-item" id="diff-edit_apply"><a class="ref-name" href="#diff-edit_apply">diff.edit_apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L814" target="_blank" rel="noopener" title="diff.edit_apply on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.edit_apply(source: [u8], search: [u8], replacement: [u8], all: bool) -> std.bytes.Bytes
```

The replaced file, exactly as `edit.ts` builds it: the selected matches only (`all` or the
first), and each replaced region keeping the source's own line endings.

A `search` and `replacement` that differ only in `\r` take the other branch entirely: they ask
to change the line endings themselves, so the pair applies to the exact bytes, `oldString` is
found in the source as written, and `newString` is written back verbatim.

<div class="ref-item" id="diff-edit_matches"><a class="ref-name" href="#diff-edit_matches">diff.edit_matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L663" target="_blank" rel="noopener" title="diff.edit_matches on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.edit_matches(source: [u8], search: [u8]) -> MatchSet
```

`matchView`'s cascade over `source`, answering spans in the source's own byte offsets (CRLF
included). Both `blood_edit_find` and `blood_edit_replace` read this.

<div class="ref-item" id="diff-end_ink"><a class="ref-name" href="#diff-end_ink">diff.end_ink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/render.blood#L28" target="_blank" rel="noopener" title="diff.end_ink on GitHub">pkg/diff/render.blood ↗</a></div>

```blood sig
pub fn diff.end_ink(mut out: std.bytes.Bytes, ink: Ink)
```

<div class="ref-item" id="diff-ending_of"><a class="ref-name" href="#diff-ending_of">diff.ending_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match/align.blood#L43" target="_blank" rel="noopener" title="diff.ending_of on GitHub">pkg/diff/edit_match/align.blood ↗</a></div>

```blood sig
pub fn diff.ending_of(d: [u8], fallback: Ending) -> Ending
```

`lineEnding`: the dominant ending of `d`, or `fallback` when there is none or they tie.

<div class="ref-item" id="diff-estimate_jsdiff_bytes"><a class="ref-name" href="#diff-estimate_jsdiff_bytes">diff.estimate_jsdiff_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/jsdiff.blood#L430" target="_blank" rel="noopener" title="diff.estimate_jsdiff_bytes on GitHub">pkg/diff/jsdiff.blood ↗</a></div>

```blood sig
pub fn diff.estimate_jsdiff_bytes(la: Lines, lb: Lines, runs: [Edit], flags: u32, file_a: [u8], file_b: [u8], hdr_a: [u8], hdr_b: [u8], context: u64) -> u64
```

Upper bound on `jsdiff_patch`'s output: the header block, every changed line's bytes, and a
generous allowance for context lines, so the buffer is allocated once.

<div class="ref-item" id="diff-expand_endings"><a class="ref-name" href="#diff-expand_endings">diff.expand_endings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match/align.blood#L270" target="_blank" rel="noopener" title="diff.expand_endings on GitHub">pkg/diff/edit_match/align.blood ↗</a></div>

```blood sig
pub fn diff.expand_endings(replacement: [u8], e: Ending) -> std.bytes.Bytes
```

`replacement.replaceAll("\n", ending)`.

<div class="ref-item" id="diff-find_all"><a class="ref-name" href="#diff-find_all">diff.find_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L141" target="_blank" rel="noopener" title="diff.find_all on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.find_all(hay: [u8], needle: [u8]) -> Vec<MatchSpan>
```

Every non-overlapping occurrence of `needle` in `hay` (`String.prototype.indexOf` at each step).
`std.bytes.find` probes the needle's two rarest bytes at their own distance, so a needle whose
first byte is everywhere (`"` or `space`) still costs one probe per candidate pair rather
than a stop at every one of them.

<div class="ref-item" id="diff-find_line_occurrences"><a class="ref-name" href="#diff-find_line_occurrences">diff.find_line_occurrences</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L381" target="_blank" rel="noopener" title="diff.find_line_occurrences on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.find_line_occurrences(view: [u8], search: [u8]) -> Vec<MatchSpan>
```

`findLineOccurrences`: every line block whose lines match the search's after normalization and
right trimming, dropping candidates that overlap one already taken. The keys are hashes, so a
miss costs one hash pass and integer compares, never a regex chain per candidate line.

<div class="ref-item" id="diff-find_normalized"><a class="ref-name" href="#diff-find_normalized">diff.find_normalized</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L436" target="_blank" rel="noopener" title="diff.find_normalized on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.find_normalized(view: [u8], needle: [u8]) -> Vec<MatchSpan>
```

Every match of the normalized `needle` in `view`, in the view's own bytes, without ever
building the normalized file: one vector pass to the next place a match could start, then a
word compare. This is `findOccurrences(normalizeForMatch(view), normalizeForMatch(search))`
at one pass over the source instead of a 5 MiB copy, a second search of it, and a walk back.
Past a linear compare budget on a valid UTF-8 needle of length at least 2, hands the remainder
to `find_normalized_kmp` so repeated prefixes stay linear in `view.len + needle.len`.

<div class="ref-item" id="diff-format_unified"><a class="ref-name" href="#diff-format_unified">diff.format_unified</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L222" target="_blank" rel="noopener" title="diff.format_unified on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub fn diff.format_unified(a: [u8], b: [u8], label_a: str, label_b: str, context: u64) -> std.bytes.Bytes
```

`a` and `b` as one unified patch: `--- label_a`, `+++ label_b`, then one `@@` hunk per change
group. Lines are copied byte for byte, and a side whose last line has no newline gets the
`\ No newline at end of file` marker, so `/bin/patch` reads exactly what `diff -u` writes.

<div class="ref-item" id="diff-format_unified_raw"><a class="ref-name" href="#diff-format_unified_raw">diff.format_unified_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L245" target="_blank" rel="noopener" title="diff.format_unified_raw on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub fn diff.format_unified_raw(a: [u8], b: [u8], label_a: [u8], label_b: [u8], context: u64) -> std.bytes.Bytes
```

Exact label bytes, including labels not representable as UTF-8. Labels containing `\n` or `\r`
are C-quoted by `push_title` so they stay on a single header line.

<div class="ref-item" id="diff-group_hunks"><a class="ref-name" href="#diff-group_hunks">diff.group_hunks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/diff.blood#L585" target="_blank" rel="noopener" title="diff.group_hunks on GitHub">pkg/diff/diff.blood ↗</a></div>

```blood sig
pub fn diff.group_hunks(edits: [Edit], context: u64) -> Vec<Hunk>
```

Groups `edits` into unified hunks: each change group with up to `context` unchanged lines
around it, and change groups no more than `2 * context` unchanged lines apart joined into one
hunk, which is where `diff -u` draws its `@@` lines.

<div class="ref-item" id="diff-has_bare_lf"><a class="ref-name" href="#diff-has_bare_lf">diff.has_bare_lf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match/align.blood#L79" target="_blank" rel="noopener" title="diff.has_bare_lf on GitHub">pkg/diff/edit_match/align.blood ↗</a></div>

```blood sig
pub fn diff.has_bare_lf(d: [u8]) -> bool
```

`hasBareLf`: an `\n` that is not part of a `\r\n`.

<div class="ref-item" id="diff-has_mappable"><a class="ref-name" href="#diff-has_mappable">diff.has_mappable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L643" target="_blank" rel="noopener" title="diff.has_mappable on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.has_mappable(d: [u8]) -> bool
```

Whether any byte could open a codepoint the typographic map rewrites: U+00A0 opens with C2 and
the U+2000 / U+3000 blocks with E2 / E3. A continuation byte is never C2, E2 or E3, so the test
is exact, and it is the same 32-lane mask `std.bytes.find_byte3` scans with.

<div class="ref-item" id="diff-hash_words"><a class="ref-name" href="#diff-hash_words">diff.hash_words</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L693" target="_blank" rel="noopener" title="diff.hash_words on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.hash_words(d: [u8], from: u64, to: u64) -> (u64, bool)
```

Word-wise FNV-1a over `d[from..to]`, and whether every byte was ASCII: one pass answers both,
so the ASCII line — every line of code — needs neither a separate range test nor a second walk.

<div class="ref-item" id="diff-hunk_header"><a class="ref-name" href="#diff-hunk_header">diff.hunk_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L568" target="_blank" rel="noopener" title="diff.hunk_header on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub fn diff.hunk_header(d: [u8], start: u64, end: u64) -> Option<HunkHeader>
```

The `@@ -A[,N] +B[,M] @@` header on the one line `d[start..end]`, or `.None` when that line
is not a hunk header. `apply_unified` refuses such a line by name, while a renderer (a pager
coloring a patch it did not make) reads the counts the patch already carries. When a count is
`0`, its start is the line before, which can be `0` (`@@ -0,0 +1 @@`), so check the count before
you subtract 1.

<div class="ref-item" id="diff-is_binary"><a class="ref-name" href="#diff-is_binary">diff.is_binary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L465" target="_blank" rel="noopener" title="diff.is_binary on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub fn diff.is_binary(d: [u8]) -> bool
```

Whether `d` looks binary: a NUL byte in its first 8 KiB, for the editor/library API.

<div class="ref-item" id="diff-jsdiff_patch"><a class="ref-name" href="#diff-jsdiff_patch">diff.jsdiff_patch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/jsdiff.blood#L292" target="_blank" rel="noopener" title="diff.jsdiff_patch on GitHub">pkg/diff/jsdiff.blood ↗</a></div>

```blood sig
pub fn diff.jsdiff_patch(a: [u8], la: Lines, b: [u8], lb: Lines, runs: [Edit], flags: u32, file_a: [u8], file_b: [u8], hdr_a: [u8], hdr_b: [u8], context: u64) -> JsPatch
```

`structuredPatch` + `formatPatch` over `runs`, byte for byte: the same hunk grouping (a gap
of more than `2 * context` equal lines splits two hunks), the same context windows, the same
`\ No newline at end of file` placement, and the same `Index:` / `===` / `---` / `+++` header
block when `flags` asks for it.

<div class="ref-item" id="diff-jsdiff_runs"><a class="ref-name" href="#diff-jsdiff_runs">diff.jsdiff_runs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/jsdiff.blood#L42" target="_blank" rel="noopener" title="diff.jsdiff_runs on GitHub">pkg/diff/jsdiff.blood ↗</a></div>

```blood sig
pub fn diff.jsdiff_runs(a: [u8], la: Lines, b: [u8], lb: Lines) -> JsDiff
```

`jsdiff 8.0.4`'s line diff: a forward Myers search with its exact tie-break ("branch from the
path whose old position is farther along, an insertion when they tie"), its diagonal-window
pruning at the edges, and its run order. Everything here is deterministic, so the hunks come
out byte for byte what `diff@8.0.4` writes whenever the search stays inside `JS_MAX_D`.

<div class="ref-item" id="diff-key_hash"><a class="ref-name" href="#diff-key_hash">diff.key_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L723" target="_blank" rel="noopener" title="diff.key_hash on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.key_hash(d: [u8], from: u64, to: u64) -> u64
```

The `findLineOccurrences` key: the normalized, right-trimmed text of `d[from..to]`, hashed.

<div class="ref-item" id="diff-key_same"><a class="ref-name" href="#diff-key_same">diff.key_same</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L119" target="_blank" rel="noopener" title="diff.key_same on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.key_same(a: [u8], a0: u64, a1: u64, b: [u8], b0: u64, b1: u64) -> bool
```

Whether two already-hashed keys hold the same normalized, right-trimmed text.

<div class="ref-item" id="diff-lf_view"><a class="ref-name" href="#diff-lf_view">diff.lf_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L156" target="_blank" rel="noopener" title="diff.lf_view on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.lf_view(s: [u8]) -> std.bytes.Bytes
```

`s.replaceAll("\r\n", "\n")`: the runs between carriage returns are copied whole, so a file
with no `\r` costs one copy and a CRLF file one copy plus a byte per line.

<div class="ref-item" id="diff-line_count"><a class="ref-name" href="#diff-line_count">diff.line_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L454" target="_blank" rel="noopener" title="diff.line_count on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub fn diff.line_count(d: [u8]) -> u64
```

How many lines `d` splits into: its newlines, plus a last line that has none.

<div class="ref-item" id="diff-line_keys"><a class="ref-name" href="#diff-line_keys">diff.line_keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L248" target="_blank" rel="noopener" title="diff.line_keys on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.line_keys(view: [u8]) -> (Vec<u64>, Vec<u64>)
```

Every line of `view` as its start offset and its key hash: one pass, two vectors, no per-line
struct, so a 2,000-line miss allocates 32 KiB and hashes each line once.

<div class="ref-item" id="diff-merge_lines_3way"><a class="ref-name" href="#diff-merge_lines_3way">diff.merge_lines_3way</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/merge3.blood#L435" target="_blank" rel="noopener" title="diff.merge_lines_3way on GitHub">pkg/diff/merge3.blood ↗</a></div>

```blood sig
pub fn diff.merge_lines_3way(base: [u8], ours: [u8], theirs: [u8], opts: Merge3Options) -> Merge3Out
```

The whole of `ours` against `theirs` with `base` as the ancestor, as Git's 3-way text merge
would answer it. Every byte the two sides agree on is copied verbatim; a hunk only one side
changed is that side's own bytes; a hunk both changed is theirs when the two agree, else the
`%L`-wide conflict block (one count per hunk).

<div class="ref-item" id="diff-next_norm_start"><a class="ref-name" href="#diff-next_norm_start">diff.next_norm_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L536" target="_blank" rel="noopener" title="diff.next_norm_start on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.next_norm_start(view: [u8], from: u64, first: u8) -> u64
```

The next view offset at or after `from` where a normalized match could begin: a byte already
equal to the needle's first byte, or a typographic lead whose scalar normalizes to it. Thirty-
two bytes are tested per step, so plain ASCII is crossed at vector speed and only a candidate
or a mappable byte is looked at one scalar at a time.

<div class="ref-item" id="diff-norm_match_end"><a class="ref-name" href="#diff-norm_match_end">diff.norm_match_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L615" target="_blank" rel="noopener" title="diff.norm_match_end on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.norm_match_end(view: [u8], at: u64, needle: [u8]) -> Option<u64>
```

The view offset just past the match at `at`, when `view[at..]` normalizes to `needle`: eight
bytes at a time while both sides are ASCII (which is all of a code line), one scalar at a time
where a typographic scalar or a non-ASCII byte interrupts.

<div class="ref-item" id="diff-normalize_copy"><a class="ref-name" href="#diff-normalize_copy">diff.normalize_copy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L177" target="_blank" rel="noopener" title="diff.normalize_copy on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.normalize_copy(s: [u8]) -> std.bytes.Bytes
```

`normalizeForMatch`: the typographic quotes, dashes and spaces as their ASCII twins.

<div class="ref-item" id="diff-normalize_into"><a class="ref-name" href="#diff-normalize_into">diff.normalize_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L748" target="_blank" rel="noopener" title="diff.normalize_into on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.normalize_into(d: [u8], from: u64, to: u64, mut buf: [u8], cap: u64) -> Option<u64>
```

The bytes `d[from..to]` normalizes to, written into `buf`, or `None` when they do not fit
`cap`: the same bytes `normalize_copy` would allocate, without the allocation.

<div class="ref-item" id="diff-patch_rows"><a class="ref-name" href="#diff-patch_rows">diff.patch_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood#L121" target="_blank" rel="noopener" title="diff.patch_rows on GitHub">pkg/diff/patch.blood ↗</a></div>

```blood sig
pub fn diff.patch_rows(patch: [u8]) -> PatchRows
```

Starts a `PatchRows` cursor at byte `0` of `patch`. `str` and `Bytes` coerce to `[u8]`.

<div class="ref-item" id="diff-push_ending"><a class="ref-name" href="#diff-push_ending">diff.push_ending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match/align.blood#L19" target="_blank" rel="noopener" title="diff.push_ending on GitHub">pkg/diff/edit_match/align.blood ↗</a></div>

```blood sig
pub fn diff.push_ending(mut out: std.bytes.Bytes, e: Ending)
```

<div class="ref-item" id="diff-push_title"><a class="ref-name" href="#diff-push_title">diff.push_title</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/render.blood#L63" target="_blank" rel="noopener" title="diff.push_title on GitHub">pkg/diff/render.blood ↗</a></div>

```blood sig
pub fn diff.push_title(mut out: std.bytes.Bytes, prefix: str, label: [u8], color: bool)
```

Append one patch header line (`prefix`, `label`, and `\n`), C-quoting `label` when it contains
`\n` or `\r` so a label cannot inject a second header or hunk line.

<div class="ref-item" id="diff-remap_crlf"><a class="ref-name" href="#diff-remap_crlf">diff.remap_crlf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L231" target="_blank" rel="noopener" title="diff.remap_crlf on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.remap_crlf(source: [u8], spans: Vec<MatchSpan>) -> Vec<MatchSpan>
```

<div class="ref-item" id="diff-rewind_lines"><a class="ref-name" href="#diff-rewind_lines">diff.rewind_lines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L399" target="_blank" rel="noopener" title="diff.rewind_lines on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub fn diff.rewind_lines(d: [u8], pos: u64, context: u64) -> u64
```

Walks back up to `context` complete lines before `pos` (where `pos == 0 || d[pos - 1] == '\n'`).

<div class="ref-item" id="diff-same_lines"><a class="ref-name" href="#diff-same_lines">diff.same_lines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood#L119" target="_blank" rel="noopener" title="diff.same_lines on GitHub">pkg/diff/compare.blood ↗</a></div>

```blood sig
pub fn diff.same_lines(a: [u8], b: [u8], o: Options) -> bool
```

Exact one-to-one line equality under the selected folding rules. No
copies or indexes. With -B a false result still requires finding the
changed runs: only a *whole* blank change can be ignored.

<div class="ref-item" id="diff-same_without_cr"><a class="ref-name" href="#diff-same_without_cr">diff.same_without_cr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood#L790" target="_blank" rel="noopener" title="diff.same_without_cr on GitHub">pkg/diff/edit_match.blood ↗</a></div>

```blood sig
pub fn diff.same_without_cr(a: [u8], b: [u8]) -> bool
```

`a.replaceAll("\r", "") == b.replaceAll("\r", "")`: the pair that asks `edit.ts` to change the
line endings themselves. Nothing is allocated: both sides are walked with carriage returns
skipped, which is the whole of the test.

<div class="ref-item" id="diff-split_region"><a class="ref-name" href="#diff-split_region">diff.split_region</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match/align.blood#L97" target="_blank" rel="noopener" title="diff.split_region on GitHub">pkg/diff/edit_match/align.blood ↗</a></div>

```blood sig
pub fn diff.split_region(d: [u8]) -> SplitRegion
```

<div class="ref-item" id="diff-split_replacement"><a class="ref-name" href="#diff-split_replacement">diff.split_replacement</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match/align.blood#L93" target="_blank" rel="noopener" title="diff.split_replacement on GitHub">pkg/diff/edit_match/align.blood ↗</a></div>

```blood sig
pub fn diff.split_replacement(d: [u8]) -> SplitRegion
```

`newString.split("\n")`: the replacement's lines, each keeping everything up to its own `\n`,
so a bare `\r` immediately before the newline stays content — the one place `edit.ts` splits
differently from the region it replaces.

<div class="ref-item" id="diff-start_ink"><a class="ref-name" href="#diff-start_ink">diff.start_ink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/render.blood#L17" target="_blank" rel="noopener" title="diff.start_ink on GitHub">pkg/diff/render.blood ↗</a></div>

```blood sig
pub fn diff.start_ink(mut out: std.bytes.Bytes, ink: Ink)
```

<div class="ref-item" id="diff-stats"><a class="ref-name" href="#diff-stats">diff.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/diff.blood#L547" target="_blank" rel="noopener" title="diff.stats on GitHub">pkg/diff/diff.blood ↗</a></div>

```blood sig
pub fn diff.stats(edits: [Edit]) -> Stats
```

Lines added, removed and kept.

<div class="ref-item" id="diff-window"><a class="ref-name" href="#diff-window">diff.window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L512" target="_blank" rel="noopener" title="diff.window on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub fn diff.window(a: [u8], b: [u8], context: u64) -> Window
```

<div class="ref-item" id="diff-with_region_endings"><a class="ref-name" href="#diff-with_region_endings">diff.with_region_endings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match/align.blood#L289" target="_blank" rel="noopener" title="diff.with_region_endings on GitHub">pkg/diff/edit_match/align.blood ↗</a></div>

```blood sig
pub fn diff.with_region_endings(reg: [u8], replacement: [u8], fallback: Ending) -> std.bytes.Bytes
```

`withRegionEndings`: a replacement line that keeps a region line reuses that line's ending, a
line that changes in place reuses the ending of the line it replaces, and only lines past those
take `fallback`.


## Constants

<div class="ref-item" id="diff-BDIFF_ABI_VERSION"><a class="ref-name" href="#diff-BDIFF_ABI_VERSION">diff.BDIFF_ABI_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L32" target="_blank" rel="noopener" title="diff.BDIFF_ABI_VERSION on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_ABI_VERSION: u32
```

ABI version, exposed so a loader can refuse a module it does not understand.

<div class="ref-item" id="diff-BDIFF_ERR_INVALID"><a class="ref-name" href="#diff-BDIFF_ERR_INVALID">diff.BDIFF_ERR_INVALID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L371" target="_blank" rel="noopener" title="diff.BDIFF_ERR_INVALID on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_ERR_INVALID: i64
```

<div class="ref-item" id="diff-BDIFF_ERR_NONE"><a class="ref-name" href="#diff-BDIFF_ERR_NONE">diff.BDIFF_ERR_NONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L54" target="_blank" rel="noopener" title="diff.BDIFF_ERR_NONE on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_ERR_NONE: i64
```

<div class="ref-item" id="diff-BDIFF_ERR_OVERFLOW"><a class="ref-name" href="#diff-BDIFF_ERR_OVERFLOW">diff.BDIFF_ERR_OVERFLOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L55" target="_blank" rel="noopener" title="diff.BDIFF_ERR_OVERFLOW on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_ERR_OVERFLOW: i64
```

<div class="ref-item" id="diff-BDIFF_FILE_HEADERS"><a class="ref-name" href="#diff-BDIFF_FILE_HEADERS">diff.BDIFF_FILE_HEADERS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L38" target="_blank" rel="noopener" title="diff.BDIFF_FILE_HEADERS on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_FILE_HEADERS: u32
```

<div class="ref-item" id="diff-BDIFF_HEADERS_ALL"><a class="ref-name" href="#diff-BDIFF_HEADERS_ALL">diff.BDIFF_HEADERS_ALL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L39" target="_blank" rel="noopener" title="diff.BDIFF_HEADERS_ALL on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_HEADERS_ALL: u32
```

<div class="ref-item" id="diff-BDIFF_INDEX"><a class="ref-name" href="#diff-BDIFF_INDEX">diff.BDIFF_INDEX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L36" target="_blank" rel="noopener" title="diff.BDIFF_INDEX on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_INDEX: u32
```

`blood_diff_unified` flags: the `Index:` line, the 67 `=` underline, and the `---`/`+++` pair
(`fileDiff` asks for all three; `structuredPatch` alone asks for none).

<div class="ref-item" id="diff-BDIFF_MATCH_HEADER"><a class="ref-name" href="#diff-BDIFF_MATCH_HEADER">diff.BDIFF_MATCH_HEADER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L46" target="_blank" rel="noopener" title="diff.BDIFF_MATCH_HEADER on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_MATCH_HEADER: u64
```

<div class="ref-item" id="diff-BDIFF_MATCH_RECORD"><a class="ref-name" href="#diff-BDIFF_MATCH_RECORD">diff.BDIFF_MATCH_RECORD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L47" target="_blank" rel="noopener" title="diff.BDIFF_MATCH_RECORD on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_MATCH_RECORD: u64
```

<div class="ref-item" id="diff-BDIFF_MINIMAL"><a class="ref-name" href="#diff-BDIFF_MINIMAL">diff.BDIFF_MINIMAL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L370" target="_blank" rel="noopener" title="diff.BDIFF_MINIMAL on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_MINIMAL: u32
```

Flags for the reusable API, separate from the one-shot header flags.

<div class="ref-item" id="diff-BDIFF_REPLACE_ALL"><a class="ref-name" href="#diff-BDIFF_REPLACE_ALL">diff.BDIFF_REPLACE_ALL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L52" target="_blank" rel="noopener" title="diff.BDIFF_REPLACE_ALL on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_REPLACE_ALL: u32
```

`blood_edit_replace` flags: replace every match (`edit.ts`'s `replaceAll`), not the first.

<div class="ref-item" id="diff-BDIFF_RUN_HEADER"><a class="ref-name" href="#diff-BDIFF_RUN_HEADER">diff.BDIFF_RUN_HEADER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L48" target="_blank" rel="noopener" title="diff.BDIFF_RUN_HEADER on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_RUN_HEADER: u64
```

<div class="ref-item" id="diff-BDIFF_RUN_RECORD"><a class="ref-name" href="#diff-BDIFF_RUN_RECORD">diff.BDIFF_RUN_RECORD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L49" target="_blank" rel="noopener" title="diff.BDIFF_RUN_RECORD on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_RUN_RECORD: u64
```

<div class="ref-item" id="diff-BDIFF_TIER_EXACT"><a class="ref-name" href="#diff-BDIFF_TIER_EXACT">diff.BDIFF_TIER_EXACT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L42" target="_blank" rel="noopener" title="diff.BDIFF_TIER_EXACT on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_TIER_EXACT: u32
```

`blood_edit_find` answers: which of `edit.ts`'s passes matched, and the buffer layout.

<div class="ref-item" id="diff-BDIFF_TIER_NONE"><a class="ref-name" href="#diff-BDIFF_TIER_NONE">diff.BDIFF_TIER_NONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L45" target="_blank" rel="noopener" title="diff.BDIFF_TIER_NONE on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_TIER_NONE: u32
```

<div class="ref-item" id="diff-BDIFF_TIER_TRAILING"><a class="ref-name" href="#diff-BDIFF_TIER_TRAILING">diff.BDIFF_TIER_TRAILING</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L44" target="_blank" rel="noopener" title="diff.BDIFF_TIER_TRAILING on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_TIER_TRAILING: u32
```

<div class="ref-item" id="diff-BDIFF_TIER_UNICODE"><a class="ref-name" href="#diff-BDIFF_TIER_UNICODE">diff.BDIFF_TIER_UNICODE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L43" target="_blank" rel="noopener" title="diff.BDIFF_TIER_UNICODE on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_TIER_UNICODE: u32
```

<div class="ref-item" id="diff-BDIFF_UNDERLINE"><a class="ref-name" href="#diff-BDIFF_UNDERLINE">diff.BDIFF_UNDERLINE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood#L37" target="_blank" rel="noopener" title="diff.BDIFF_UNDERLINE on GitHub">pkg/diff/ffi.blood ↗</a></div>

```blood sig
pub const diff.BDIFF_UNDERLINE: u32
```

<div class="ref-item" id="diff-FNV_OFFSET"><a class="ref-name" href="#diff-FNV_OFFSET">diff.FNV_OFFSET</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L56" target="_blank" rel="noopener" title="diff.FNV_OFFSET on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub const diff.FNV_OFFSET: u64
```

The 64-bit FNV-1a offset basis and prime, the one pair every line hash in this package uses.

<div class="ref-item" id="diff-FNV_PRIME"><a class="ref-name" href="#diff-FNV_PRIME">diff.FNV_PRIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood#L57" target="_blank" rel="noopener" title="diff.FNV_PRIME on GitHub">pkg/diff/lines.blood ↗</a></div>

```blood sig
pub const diff.FNV_PRIME: u64
```

<div class="ref-item" id="diff-JSF_ALL"><a class="ref-name" href="#diff-JSF_ALL">diff.JSF_ALL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/jsdiff.blood#L8" target="_blank" rel="noopener" title="diff.JSF_ALL on GitHub">pkg/diff/jsdiff.blood ↗</a></div>

```blood sig
pub const diff.JSF_ALL: u32
```

<div class="ref-item" id="diff-JSF_FILE_HEADERS"><a class="ref-name" href="#diff-JSF_FILE_HEADERS">diff.JSF_FILE_HEADERS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/jsdiff.blood#L7" target="_blank" rel="noopener" title="diff.JSF_FILE_HEADERS on GitHub">pkg/diff/jsdiff.blood ↗</a></div>

```blood sig
pub const diff.JSF_FILE_HEADERS: u32
```

<div class="ref-item" id="diff-JSF_INDEX"><a class="ref-name" href="#diff-JSF_INDEX">diff.JSF_INDEX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/jsdiff.blood#L5" target="_blank" rel="noopener" title="diff.JSF_INDEX on GitHub">pkg/diff/jsdiff.blood ↗</a></div>

```blood sig
pub const diff.JSF_INDEX: u32
```

Header blocks a jsdiff patch may carry, the bits `formatPatch` takes as `headerOptions`:
the Index line when both names agree, the 67 '=' underline, and the ---/+++ pair.

<div class="ref-item" id="diff-JSF_UNDERLINE"><a class="ref-name" href="#diff-JSF_UNDERLINE">diff.JSF_UNDERLINE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/jsdiff.blood#L6" target="_blank" rel="noopener" title="diff.JSF_UNDERLINE on GitHub">pkg/diff/jsdiff.blood ↗</a></div>

```blood sig
pub const diff.JSF_UNDERLINE: u32
```


## Trait implementations

<p class="ref-impls"><code id="diff-Eq_for_Algorithm">Eq for diff.Algorithm</code> <code id="diff-Eq_for_Edit">std.Eq for diff.Edit</code> <code id="diff-Eq_for_EditOp">std.Eq for diff.EditOp</code> <code id="diff-Eq_for_HunkHeader">std.Eq for diff.HunkHeader</code> <code id="diff-Eq_for_Ink">Eq for diff.Ink</code> <code id="diff-Eq_for_MatchTier">std.Eq for diff.MatchTier</code> <code id="diff-Eq_for_NoNewlineTarget">std.Eq for diff.NoNewlineTarget</code> <code id="diff-Eq_for_PatchError">std.Eq for diff.PatchError</code> <code id="diff-Eq_for_PatchRow">std.Eq for diff.PatchRow</code> <code id="diff-Eq_for_SearchKind">Eq for diff.SearchKind</code> <code id="diff-Eq_for_Space">Eq for diff.Space</code> <code id="diff-Eq_for_Span">std.Eq for diff.Span</code> <code id="diff-PatchSink_for_bytes_Bytes">PatchSink for std.bytes.Bytes</code> <code id="diff-PatchSink_for_bytes_SpareWriter">PatchSink for std.bytes.SpareWriter</code> <code id="diff-Show_for_HunkHeader">std.Show for diff.HunkHeader</code> <code id="diff-Show_for_NoNewlineTarget">std.Show for diff.NoNewlineTarget</code> <code id="diff-Show_for_PatchError">std.Show for diff.PatchError</code> <code id="diff-Show_for_PatchRow">std.Show for diff.PatchRow</code> <code id="diff-Show_for_Span">std.Show for diff.Span</code></p>


## Files

| File | Items |
|---|---|
| [pkg/diff/compare.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/compare.blood) | 14 |
| [pkg/diff/diff.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/diff.blood) | 8 |
| [pkg/diff/differ.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/differ.blood) | 5 |
| [pkg/diff/edit_match.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match.blood) | 23 |
| [pkg/diff/edit_match/align.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/edit_match/align.blood) | 11 |
| [pkg/diff/ffi.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/ffi.blood) | 34 |
| [pkg/diff/frontier.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/frontier.blood) | 0 |
| [pkg/diff/jsdiff.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/jsdiff.blood) | 9 |
| [pkg/diff/lines.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/lines.blood) | 15 |
| [pkg/diff/merge3.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/merge3.blood) | 5 |
| [pkg/diff/patch.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/patch.blood) | 16 |
| [pkg/diff/render.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/diff/render.blood) | 11 |
