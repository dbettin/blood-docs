# blood-editor

Pure text-editing primitives for Blood 0.0.19: UTF-8-safe caret movement, line and column
mapping, selection and word ranges, soft-wrap layout, visual caret placement, tab expansion,
and a small mutable `Buffer` helper built on top of them.

The library is pure Blood with no services, FFI, capabilities, filesystem access, or UI
dependencies (`std.sys.*` is never used). The only standard-library calls are
`std.text.contains` and `std.text.with_capacity`. It is the generic editing/layout core
extracted from the Obsidian-style note app's editor component.

The repository is a Blood workspace with one package member, `editor/`:

- `editor/editor.blood` — all public types and functions.
- `editor/editor_tests.blood` — unit tests for every exported function.
- `Makefile` — `check`, `test`, `test-debug`, `lint`, and `clean` targets.

## Units and conventions

- **Positions are UTF-8 byte offsets** into `str` in `0..=s.len()`. Every function that takes
  a position clamps it to `s.len()`.
- **Scalar boundaries** are byte offsets where a UTF-8 scalar begins (offset 0, offset after
  each complete scalar, and `s.len()`). `prev_boundary` / `next_boundary` step between them.
  `splice` and `row_display` require offsets on scalar boundaries (slicing a `str` mid-scalar
  traps with `utf8_boundary`). `Buffer` keeps its offsets on boundaries for you.
- **Lines are split on LF only** (`'\n'`, byte 10). A CR (`'\r'`) is an ordinary one-column
  character; the library does not normalize CRLF.
- **Visual columns** count one column per Unicode scalar (a multibyte scalar contributes 1)
  and **4 columns per tab** (fixed width, not tab stops). Continuation bytes contribute 0.
  There are no East Asian width tables and no grapheme-cluster segmentation: `é` composed
  or decomposed, CJK ideographs, emoji, and combining marks each count by scalar, so a
  combining sequence occupies more than one column and a ZWJ emoji sequence counts each
  scalar separately.
- A position sitting **on a newline byte** belongs to the line that ends at that newline; the
  position immediately after the newline is offset 0 of the next line.

## Public API

```blood
namespace editor

@derive(Copy)
pub struct VisRow {
    pub line: u64    // zero-based logical line index
    pub start: u64   // first byte of the row in the source text
    pub end: u64     // one past the last byte of the row
    pub col0: u64    // visual column (within the logical line) where the row starts
    pub cols: u64    // visual columns occupied by the row
    pub last: bool   // final visual row of its logical line
}

pub struct Buffer {
    pub text: str
    pub anchor: u64  // selection anchor (byte offset, always a scalar boundary)
    pub caret: u64   // caret / selection head (byte offset, always a scalar boundary)
}

// Scalar boundaries
pub fn prev_boundary(s: str, pos: u64) -> u64
pub fn next_boundary(s: str, pos: u64) -> u64

// Logical lines
pub fn line_start(s: str, pos: u64) -> u64
pub fn line_end(s: str, pos: u64) -> u64
pub fn line_of(s: str, pos: u64) -> u64
pub fn line_count(s: str) -> u64

// Visual columns and vertical movement
pub fn visual_col(s: str, pos: u64) -> u64
pub fn pos_at_line_col(s: str, line: u64, col: u64) -> u64
pub fn move_vertical(s: str, pos: u64, dir: i64) -> u64

// Editing and selection primitives
pub fn splice(text: str, lo: u64, hi: u64, ins: str) -> str
pub fn sel_range(anchor: u64, caret: u64) -> (u64, u64)
pub fn word_bounds(s: str, pos: u64) -> (u64, u64)

// Soft-wrap layout and rendering
pub fn layout_rows(text: str, max_cols: u64) -> Vec<VisRow>
pub fn caret_row_col(rows: [VisRow], text: str, caret: u64) -> (u64, u64)
pub fn row_display(text: str, r: VisRow) -> str

// Mutable editing session (optional convenience layer)
pub fn Buffer.new(text: str) -> Buffer
pub fn Buffer.at(text: str, caret: u64) -> Buffer
pub fn Buffer.selection(b: Buffer) -> (u64, u64)
pub fn Buffer.has_selection(b: Buffer) -> bool
pub fn Buffer.select(mut b: Buffer, anchor: u64, caret: u64)
pub fn Buffer.insert(mut b: Buffer, ins: str)
pub fn Buffer.backspace(mut b: Buffer)
pub fn Buffer.delete(mut b: Buffer)
```

### Scalar boundaries

- `prev_boundary(s, pos)` clamps `pos` to `s.len()` and returns the start of the scalar
  containing byte `pos - 1`; returns 0 when `pos == 0`. On a boundary it returns the previous
  boundary; inside a scalar it returns that scalar's first byte.
- `next_boundary(s, pos)` clamps `pos` and returns the first scalar boundary strictly after
  `pos` (or `s.len()` when already at the end). It skips the remaining continuation bytes of
  a scalar if `pos` is mid-scalar.

### Lines

- `line_start(s, pos)` — byte offset of the first character of the line containing `pos`.
  Returns 0 on the first line. For `"ab\ncd\n"`, `line_start(s, 6)` is 6 (the empty line after
  the trailing newline).
- `line_end(s, pos)` — byte offset of the `\n` ending the line containing `pos`, or
  `s.len()` when the line is unterminated (or `pos` is on the trailing empty line).
- `line_of(s, pos)` — zero-based line index containing `pos`, i.e. the number of `\n` bytes
  before `pos`.
- `line_count(s)` — number of logical lines: `1 +` the number of `\n` bytes. The empty string
  has 1 line; a trailing `\n` adds an empty final line (`"a\n"` has 2, `"a\nb\n"` has 3).

### Columns and vertical movement

- `visual_col(s, pos)` — visual columns from the start of `pos`'s line to `pos`: tab = 4,
  scalar lead byte = 1, continuation byte = 0.
- `pos_at_line_col(s, line, col)` — byte offset of display column `col` on zero-based logical
  `line`. Columns count from the line start (no horizontal scrolling offset). The result is
  always a scalar boundary (or `s.len()`):
  - a column equal to a scalar boundary lands on that boundary;
  - a column that falls *inside* a tab lands on the scalar just after the tab (the tab counts
    as one 4-column unit; e.g. in `"a\tb"`, columns 2, 4 and 5 all map to the offset of `b`);
  - a column past the end of the line clamps to the line end (the offset of its `\n`, or
    `s.len()` for the last line);
  - a `line` beyond the last line returns `s.len()`.
- `move_vertical(s, pos, dir)` — moves the caret to the adjacent logical line keeping
  `visual_col` as the target column: `dir < 0` moves up, any `dir >= 0` moves down (pass `-1`
  or `1`). Returns `pos` unchanged when already on the first line moving up or the last line
  moving down. On a shorter target line the caret clamps to that line's end; the column is
  not remembered across calls, so moving back lands on the clamped column. Tabs and
  multibyte scalars use `visual_col` / `pos_at_line_col`, so the result is a scalar boundary.

### Editing and selection

- `splice(text, lo, hi, ins)` — replaces bytes `[lo, hi)` with `ins` and returns a new string:
  `text[0..lo] + ins + text[hi..]`. `lo` and `hi` are clamped to `text.len()`; if the clamped
  `hi < lo` it is treated as `lo` (a pure insertion at `lo`, so reversed bounds never delete).
  `lo` and `hi` must be scalar boundaries of `text`. Inserting or deleting everything, or
  operating on `""`, works.
- `sel_range(anchor, caret)` — sorted `(lo, hi)` selection bounds for a selection from
  `anchor` to `caret`; `(anchor, caret)` when `anchor <= caret`, otherwise `(caret, anchor)`.
  It does not clamp or reorder by text length.
- `word_bounds(s, pos)` — word-ish range `(lo, hi)` around clamped `pos`, intended for
  double-click selection:
  - `lo` walks backward over the characters *before* `pos` while they are word bytes;
  - `hi` walks forward over the characters *at and after* `pos` while they are word bytes.
  - A word byte is an ASCII letter, ASCII digit, `_`, or **any byte `>= 0x80`**. Every
    non-ASCII scalar (accented letters, CJK, emoji) therefore groups as a word run, while
    ASCII whitespace and punctuation (including `-`, `.`, `,`) separate words.
  - Consequences: inside or at the start of a word the range is that whole word; at the end
    of a word (cursor on the following space or punctuation) it is the preceding word ending
    at `pos`; between two non-word bytes it is the empty range `(pos, pos)`. Out-of-range
    positions clamp to `s.len()`.

### Soft wrapping: `layout_rows`

`layout_rows(text, max_cols)` lays out every logical line into one or more `VisRow`s of at
most `limit = max(max_cols, 4)` visual columns:

1. Split logically at `\n` only. The empty string yields one empty row
   (`line 0, start 0, end 0, col0 0, cols 0, last true`). A trailing newline yields a final
   empty row for the last line; blank lines in the middle yield one empty row each. Every
   logical line has at least one row, and the last row of each line has `last == true`.
2. Scan the line scalar by scalar, adding 4 for a tab and 1 for any other scalar (0 for
   continuation bytes), so rows never split a multibyte scalar.
3. While scanning, remember the most recent *break point*: the byte offset and column count
   just **after** a space, tab, `-`, `,`, or `;`.
4. When the next scalar would make the row exceed `limit` (and the row already has at least
   one column):
   - if there is a break point strictly inside the current row and before the current byte,
     close the row at that break point (using its remembered column count) and resume
     scanning at the break point — the space/tab/hyphen/comma/semicolon stays at the end of
     the earlier row;
   - otherwise hard-break at the current scalar boundary (long-word fallback), even if that
     falls in the middle of a word.
5. At the end of the line, emit the remaining row with `last = true`, `end = line_end`, and
   its actual columns.

`VisRow` invariants: rows are ordered by line then `start`; `start..end` never contains the
line's `\n`; `col0` of the first row of a line is 0; each following row has
`col0 = previous.col0 + previous.cols`; `cols` is the visual width of `start..end`; the sum
of `cols` over a line's rows equals the visual width of the line. A line that fits exactly in
`limit` columns is a single row with `last == true` and no trailing empty row.

A break point is only ever remembered from the current row; there is no hyphenation
dictionary and no minimum-fill balancing. Wrapping is greedy and deterministic, O(n) time and
one `Vec<VisRow>` allocation.

### `caret_row_col`

`caret_row_col(rows, text, caret)` maps a caret byte offset (clamped to `text.len()`) to
`(row_index, column_in_row)` for rows produced by `layout_rows(text, ...)`:

- The caret's logical line and visual column are computed with `line_of` / `visual_col`.
- The first row of that line with `col0 <= col < col0 + cols` wins; a column equal to the next
  row's `col0` (a wrap boundary) is attributed to the **next** row at column 0.
- On the line's `last` row, a column at or past `col0` (up to and including `col0 + cols`) maps
  to that row, so the end-of-line caret sits at `(last_row, cols)` (or `(row, 0)` on an empty
  line).
- If `rows` has no row for the caret's line, returns `(0, 0)`. If a row for the line exists but
  none covers the column (inconsistent `rows`/`text` pairing), it falls back to the last row
  seen for the line with `col = max(col - col0, 0)`. An empty `rows` slice returns `(0, 0)`.

### `row_display`

`row_display(text, r)` returns an owned string for `text[r.start..r.end]` with every `\t`
expanded to four spaces and all other scalars copied byte-for-byte. Rows without tabs are
returned as a copy of the slice. Because it copies complete scalars, tabs next to multibyte
text (`"\té"`, `"é\tx"`, `"a😀\tb"`) are safe.

## `Buffer` helper

`Buffer` is a small mutable editing session over the primitives above for callers that want
ready-made insert/backspace/delete with a selection, without prescribing UI policy:

| Call | Behavior |
|---|---|
| `Buffer.new(text)` | `text` (cloned), `anchor = caret = 0`. |
| `Buffer.at(text, caret)` | `text` (cloned), `anchor = caret =` clamped `caret` snapped back to a scalar boundary. |
| `Buffer.selection(b)` | `sel_range(b.anchor, b.caret)`; `(lo, lo)` when empty. |
| `Buffer.has_selection(b)` | `b.anchor != b.caret`. |
| `Buffer.select(mut b, anchor, caret)` | Sets both offsets, clamped to `text.len()` and snapped back to scalar boundaries. |
| `Buffer.insert(mut b, ins)` | Replaces the selection, or inserts at the caret, with `ins`; collapses anchor and caret to `lo + ins.len()`. Inserting `""` over a selection deletes it. |
| `Buffer.backspace(mut b)` | Deletes the selection, or the scalar before the caret when the selection is empty; anchor and caret collapse to the start of the deleted range. No-op with caret at 0 and no selection. |
| `Buffer.delete(mut b)` | Deletes the selection, or the scalar after the caret when the selection is empty; anchor and caret collapse to the start of the deleted range. No-op with caret at `text.len()` and no selection. |

Vertical movement, word selection, and layout stay explicit: call `move_vertical(b.text,
b.caret, dir)` or `word_bounds(b.text, b.caret)` and feed the result to `Buffer.select`.

```blood
let b = editor.Buffer.new("hello")
editor.Buffer.insert(mut b, "say ")
// b.text == "say hello", b.caret == 4
editor.Buffer.select(mut b, 4u64, 9u64)   // "hello"
editor.Buffer.insert(mut b, "hi")
// b.text == "say hi", b.caret == 6, selection collapsed
editor.Buffer.backspace(mut b)            // deletes "i" (no selection -> scalar before caret)
// b.text == "say h", b.caret == 5
```

## Using the package from another workspace

Blood 0.0.19 workspace members must be directories inside the consuming workspace. Copy or
vendor `editor/` into that workspace, list it as a member, and depend on it by name:

```blood
// workspace.blood
Workspace {
    members: ["app", "editor"]
}
```

```blood
// app/package.blood
Package {
    name: "app"
    version: "0.1.0"
    entry: "app.main"
    deps: [Dep { name: "editor" }]
}
```

No capability grants, FFI flags, or services are needed. A dependency using
`source: .Path { path: "..." }` must point at a directory that is also a workspace member.
Call the API as `editor.layout_rows(...)`, `editor.VisRow { .. }`, `editor.Buffer.new(...)`.

## Example

```blood
namespace demo

pub fn render_gutter() -> str {
    let text = "hello world"
    let rows = editor.layout_rows(text, 7u64)
    // rows[0]: "hello " (cols 6, last false)
    // rows[1]: "world"  (cols 5, col0 6, last true)
    let (row, col) = editor.caret_row_col(rows, text, 6u64)
    // row == 1, col == 0
    editor.row_display(text, rows[0])   // "hello "
}

pub fn click_line() -> u64 {
    // Click at column 5 of line 1 in "ab\n\tcd": the 4-column tab, then 'c', so 'd' starts at 5.
    editor.pos_at_line_col("ab\n\tcd", 1u64, 5u64)   // 5
}

pub fn delete_word() -> str {
    let (lo, hi) = editor.word_bounds("hello world", 8u64)
    editor.splice("hello world", lo, hi, "")   // "hello "
}
```

## Quick start

Requirements: Blood 0.0.19 at `~/.blood/bin/blood` (override with `make BLOOD=/path/to/blood ...`).

```sh
make check       # blood check editor
make test        # blood test editor --release (43 tests)
make test-debug  # blood test editor (debug engine, 43 tests)
make lint        # blood lint editor (0 findings)
make clean       # remove build/test caches
```

## Tests

`editor/editor_tests.blood` (namespace `editor_tests`, 43 tests) covers every exported
function and `Buffer` method:

- `prev_boundary` / `next_boundary`: ASCII, two-byte (`é`), four-byte emoji, mid-scalar
  positions, empty input, clamping past the end, and a chained boundary walk.
- `line_start`, `line_end`, `line_of`, `line_count`: multi-line text, positions on newlines,
  trailing newline (empty final line), empty string, multibyte text, clamping.
- `visual_col`: ASCII, multiline reset, multibyte and emoji scalars (1 column each), tabs,
  clamping.
- `pos_at_line_col`: all columns of each line, columns past line end, lines past the last
  line, columns inside/after tabs, scalar-boundary guarantees with two- and four-byte scalars
  and tab+Unicode, empty string and trailing newline.
- `move_vertical`: up/down preserving column, first/last line no-ops, shorter/longer target
  lines, clamping, zero and larger direction values, tabs, multibyte target lines, trailing
  newline, empty text.
- `splice`: insert at start/middle/end, replace, delete, empty insert, whole-string replace,
  empty source, out-of-range and reversed bounds, multibyte/emoji text.
- `sel_range`: forward, reversed, equal and zero anchors.
- `word_bounds`: ASCII words, spaces, punctuation, underscore and digits, hyphens, empty
  ranges, multibyte/emoji word runs, empty input, clamping.
- `layout_rows`: empty string, single-row fit, exact-limit fit, multibyte/emoji width, hard
  wrap, space-preferred wrap (including wrap boundary at exactly the limit), hyphen, comma
  and semicolon break points, fallback for long words, tabs as 4 columns (including tab +
  Unicode), `max_cols` clamped to 4, multiple logical lines, blank lines, trailing newline,
  `line`/`start`/`end`/`col0`/`cols`/`last` fields.
- `caret_row_col`: wrapped rows, start/middle/end carets, wrap boundaries attributed to the
  next row, exact-fit rows, multi-line text, leading blank line, tab and multibyte rows, empty
  rows, empty text, and mismatched rows/text fallback.
- `row_display`: plain slice, single and multiple tabs, empty row, tabs adjacent to
  multibyte/emoji text, and rows produced by `layout_rows`.
- `Buffer`: construction, boundary snapping on `at`/`select`, selection accessors, insert at
  caret and over forward/reversed selections, empty and unicode inserts, empty-string insert
  over a selection, backspace/delete over scalars (ASCII, two-byte, four-byte emoji),
  selections, at the buffer ends (no-op), and reversed selections.

Run a single test with `blood test editor -k "layout_rows"`.

## Caveats and extraction notes

- No grapheme-cluster segmentation: one Unicode scalar is one unit (and, for `visual_col` /
  `pos_at_line_col` / `layout_rows`, one visual column). Combining marks, variation selectors,
  regional indicators, and ZWJ sequences count per scalar; CJK is not double-width.
- Tabs are a fixed 4 columns everywhere; they are not aligned to tab stops, and
  `visual_col`/`pos_at_line_col` attribute columns strictly left-to-right.
- LF-only line model: `\r\n` leaves `\r` as a one-column character at the end of the line in
  `visual_col` and `layout_rows` (the functions never split on or strip `\r`).
- `splice` and `row_display` slice `str` and therefore require scalar-boundary offsets;
  passing a mid-scalar offset traps with `utf8_boundary`. The boundary helpers, column
  mapping, `move_vertical`, and all `Buffer` operations produce and keep boundary offsets.
- `sel_range`, `word_bounds`, and `layout_rows` scan linearly (O(n) per call); line/column
  lookups scan from the start of the string on each call, there is no cached line index.
  `layout_rows` allocates one `Vec` and one `VisRow` per visual row; `splice` and
  `row_display` return newly allocated strings.
- `pos_at_line_col` treats a column past the last line as `s.len()`, not the start of an
  imaginary empty line; an empty string has the single line 0 of length 0.
- Two UTF-8-safety fixes were made while extracting the app module (same public API):
  `pos_at_line_col` now always returns a scalar boundary (it previously stopped on the first
  continuation byte when the requested column fell right after a multibyte scalar), and
  `row_display` now copies complete scalars (it previously trapped with `utf8_boundary` when
  a row contained both a tab and multibyte text). Tests in this repository cover both cases.

## License

MIT — see `LICENSE`.
