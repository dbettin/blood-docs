# blood-markdown

An Obsidian/GFM-flavoured Markdown dialect for Blood 0.0.19: a line-oriented block parser,
an inline marker stripper, and note-analysis helpers (headings, wikilinks, tags, plain text,
word count, snippets).

The library is pure Blood with no services, FFI, capabilities, filesystem access, or UI
dependencies. Every function takes note text as a `str` and returns owned, display-ready
values; nothing is read from or written to disk. It was extracted from the Obsidian-style
note app's `render` module.

The repository is a Blood workspace with one package member, `markdown/`:

- `markdown/render.blood` — all public types and functions (`namespace markdown`).
- `markdown/render_tests.blood` — 37 unit tests (`namespace markdown_tests`).
- `Makefile` — `check`, `test`, `test-debug`, `lint`, and `clean` targets.

## Dialect

This is **not** a full CommonMark or GFM implementation. It implements the subset the note
app displays:

- **Blocks:** ATX headings (levels 1–6), paragraphs, fenced code blocks (backticks or
  tildes), blockquotes, unordered and ordered list items, task list items, horizontal
  dividers, pipe tables (with separator rows), and leading YAML-style frontmatter treated
  as an opaque block.
- **Inline:** `**bold**` / `__bold__`, `*italic*` / `_italic_`, `***both***`, `~~strike~~`,
  `` `code` `` (any matching backtick run length), `[label](url)` links, `![alt](url)` images
  (rendered as `[image: alt]`), `[[wikilinks]]`, `![[embeds]]`, and backslash escapes.
- **Obsidian-style:** frontmatter skipping, `[[target|alias]]`, `[[target#heading]]`,
  `[[#heading]]`, `#tags`, and the display-only inline stripper (markers are removed; no
  HTML is produced).

Formats deliberately **not** supported include setext headings, indented code blocks, HTML
blocks or inline HTML, autolinks, reference-style links, footnote syntax, definition lists,
nested block structure (a list item or blockquote is a single flat block; blockquote lines
are flattened with markers stripped), or YAML parsing.

## Input model

- Lines come from `std.text.lines()`: split at `\n`, one `\r` immediately before a line end
  is dropped, and a final `\n` does not produce an extra empty line (`""` has no lines). CRLF
  input therefore works; lone `\r` inside a line is kept (and treated as whitespace in most
  places).
- Byte positions and byte-based scanning are used throughout. Structure markers are ASCII
  bytes; non-ASCII text is passed through in whole UTF-8 scalars.
- Callers must pass a `str`, so input is valid UTF-8.

## Public API

```blood
namespace markdown

@derive(Copy, Eq)
pub enum BlockKind {
    Paragraph, Heading, Code, Quote, ListItem, Task, Divider, Table, Frontmatter
}

@derive(Copy, Eq)
pub enum SpanKind { Plain, Bold, Italic, Code, Link, Wikilink, Strike, Tag }

pub struct Span {
    pub text: str
    pub kind: SpanKind
}

pub struct Block {
    pub kind: BlockKind
    pub text: str      // display text (inline markers stripped except in Code/Frontmatter)
    pub level: u8      // heading level 1..6, list/task indent level 0..7, else 0
    pub lang: str      // code fence info word, else ""
    pub checked: bool  // Task checkbox state, else false
    pub marker: str    // list marker ("-", "*", "+", "1.", "2)", ...), else ""
}

pub struct Heading {
    pub level: u8
    pub text: str      // inline markers stripped
    pub line: u64      // 1-based source line number
}

pub fn parse_blocks(text: str) -> Vec<Block>
pub fn headings(text: str) -> Vec<Heading>
pub fn wikilinks(text: str) -> Vec<str>
pub fn tags(text: str) -> Vec<str>
pub fn inline_display(s: str) -> str
pub fn plain_text(text: str) -> str
pub fn word_count(text: str) -> u64
pub fn first_heading(text: str) -> str
pub fn snippet(text: str, query: str, max_chars: u64) -> str
```

`Span` and `SpanKind` are exported vocabulary for callers or future rich rendering; no
function in this package currently returns `Span` values (inline content is flattened to a
single `str`).

### Frontmatter

A leading frontmatter block is recognized only when `text` starts literally with `---\n` or
`---\r\n` and a later line has `trim() == "---"`; the first such line closes it. The body is
**not parsed** — it is the raw inner lines joined with `\n` (empty for `---\n---\n`).

- `parse_blocks` emits a `Frontmatter` block for it (with all other fields at their defaults).
- `headings`, `wikilinks`, and `tags` skip frontmatter lines entirely.
- If there is no closing `---`, there is no frontmatter: the opening `---` is a `Divider`
  and the remaining lines parse normally.
- Frontmatter only counts at the very start of the text; a later `---` block is dividers and
  paragraphs.
- Because `plain_text`, `word_count`, and `snippet` are built on `parse_blocks`, a
  non-empty frontmatter body **is included** in their output (its lines count toward
  `word_count` and can appear in snippets). Example: `---\ntitle: Note\n---\n# Body\n` has
  `plain_text == "title: Note\nBody"` and `word_count == 3`.

### Block parsing (`parse_blocks`)

Lines are examined top to bottom in this precedence order; each block consumes its lines and
is emitted into the result vector in source order.

1. **Blank lines** (trimmed length 0) are skipped and end any active table.
2. **Fenced code**: a line whose first non-whitespace bytes are 3 or more `` ` `` or 3 or
   more `~` opens a code block. `lang` is the first space/tab-delimited word after the fence
   run (empty if none; `~~~ python extra info` gives `"python"`). The block runs until a line
   whose trimmed content consists **only** of the same fence character repeated at least as
   many times as the opening run (a longer pure run closes it; trailing text prevents
   closing). An unclosed fence runs to end of input. `text` is the raw content lines joined
   with `\n` — no inline processing, and no trailing newline is added or stripped beyond
   line splitting. Markdown inside a fence is never parsed by any function in the package.
3. **Divider**: trimmed line of length >= 3 made of a single repeated character, one of
   `-`, `*`, `_` (no internal spaces). Emits a `Divider` with empty `text`.
4. **ATX heading**: optional leading whitespace, 1–6 `#`, then a space, tab, or end of line
   (`#tag` and `####### not heading` are not headings). Content is trimmed; a trailing run of
   `#` is stripped only when preceded by whitespace (or it is the entire content), so
   `### Third #` → `"Third"`, `## C#` → `"C#"`, `## ###` → `""`. The text is run through
   `inline_display`; `level` is 1–6.
5. **Blockquote**: a line whose trimmed start begins with `>`. Consecutive `>` lines merge
   into one `Quote` block. Each line has every leading `>` (with an optional following
   space) stripped, the remainder trimmed and inline-processed; lines are joined with `\n`.
   Headings, lists, or nested quotes inside `>` are plain text (`> # not heading` stays
   `"# not heading"`, `> > nested` becomes `"nested"`).
6. **Table separator rows** are swallowed and switch on table mode. A separator row is a
   trimmed line containing `|` with optional outer pipes where every cell (between pipes)
   is non-empty after trimming and consists only of `-` and `:` with at least one `-`
   (`| --- | :---: |`, `--- | ---`).
7. **Table rows**: emitted while in table mode (set by a separator row or a table start) for
   any non-blank line containing `|`; or as a table start when the trimmed line begins with
   `|`, or when the line contains `|` and the next line is a separator row (so a header
   without leading pipes works). Each row is its own `Table` block: trim, strip one optional
   leading and trailing `|`, split on `|`, trim each cell, run `inline_display` on each, and
   join cells with `" │ "` (U+2502). Separator rows later in the same table are also
   swallowed. Table mode ends at a blank line or any other block kind.
8. **List items and tasks**: after skipping leading spaces and tabs, accept `-`, `*`, or `+`
   followed by a space, or one or more digits followed by `.` or `)` and a space (a tab after
   the marker is not accepted). `marker` is the marker text (digits and punctuation
   included). `level` is the indentation in columns divided by 2, clamped to 7, counting a
   space as 1 and a tab as 2. The rest of the line is trimmed and inline-processed.
   - If the content starts with `[ ]`, `[x]`, or `[X]` and that is the whole content or is
     followed by a space or tab, the block is a `Task`: `checked` is true for `x`/`X`, and
     `text` is the trimmed remainder after the checkbox (and its one separator byte, if any),
     inline-processed.
   - Otherwise it is a `ListItem` with `checked == false`.
   - There is no continuation processing: every list line is its own block, and wrapped or
     indented prose under an item becomes separate paragraph/list blocks.
9. **Paragraph**: everything else. A paragraph starts with the trimmed line and absorbs
   subsequent non-blank lines until a line that starts a block (fence, divider, table
   separator, heading, blockquote, list item, or table start — including a line whose next
   line is a table separator). Absorbed lines are trimmed and joined with single spaces;
   `inline_display` is applied to the joined paragraph text. A `#tag` line is a paragraph.
   There is no lazy continuation of list or quote blocks.

`Block` fields not meaningful for a kind keep their defaults: `level == 0`, `lang == ""`,
`checked == false`, `marker == ""`.

### Inline stripping (`inline_display`)

`inline_display(s)` returns plain display text with markers removed. It scans left to right
and recurses into marker content up to depth 12; beyond that, the remaining content is
copied raw (so hostile nesting cannot overflow the stack).

| Input | Output |
|---|---|
| `\` before one of ``\ * _ ` ~ [ ] ( ) # \| ! - + .`` | the escaped character, backslash dropped |
| `[[Target]]` | `Target` |
| `[[Target\|Alias]]` | `Alias` (trimmed) |
| `[[Doc#Section]]` | `Doc > Section` |
| `[[Doc#Section\|Read]]` | `Read` |
| `[[#Only Heading]]` | `Only Heading` |
| `![[image.png]]` | `image.png` |
| `[label](https://x.y)` | recursively processed `label` |
| `![alt](img.png)` | `[image: ` + recursively processed `alt` + `]` |
| `` `raw **text**` `` | `raw **text**` (content not inline-processed) |
| `` ``a ` b`` `` | ``a ` b`` |
| `***both***`, `**a *nested* b**` | `both`, `a nested b` |
| `~~gone~~` | `gone` |
| `snake_case_name` | unchanged (intraword `_` is literal) |
| `\*not italic\* and 2 * 3` | `*not italic* and 2 * 3` |

Details and limits:

- **Wikilinks/embeds**: for `[[inner]]`, text after the first `|` is the alias; if the
  trimmed alias is non-empty it is used verbatim (no recursive inline processing). Otherwise
  the part before `|` is split at the first `#`: `target > heading`, just the non-empty side,
  or `""`. Embeds `![[...]]` use the same display rules.
- **Links/images**: `[label](url)` finds the first `]` after `[`, requires `(` immediately
  after it and the first `)` after that. `label` is processed recursively; URL is dropped.
  Labels cannot contain `]`, URLs cannot contain `)`. Malformed or unclosed forms copy the
  opening `[` or `!` literally and continue scanning.
- **Code spans**: a run of N backticks closes at the next run of exactly N backticks (runs of
  other lengths are skipped); content is copied raw. If the content has length >= 2, starts
  and ends with a space, and is not all whitespace, one leading and one trailing space are
  stripped. An unclosed run is copied literally.
- **Emphasis and strikethrough**: a run of 1–3 `*` or `_`, or 2–3 `~`. The opening run must
  be followed by a non-whitespace byte; `_` must not be preceded by an ASCII letter or digit
  (this keeps `snake_case_name` literal). The closer is the next run of the same character
  and the exact same length whose previous byte is non-whitespace and not `\`; for `_` the
  next byte must also not be an ASCII letter or digit. Content is processed recursively.
  Runs that do not satisfy these rules are copied literally (single `~` and 4+ runs of any
  marker are literal). There are no full CommonMark left/right-flanking punctuation rules.
- **Other text** is copied byte for byte; non-ASCII scalars are copied whole using
  `std.text.scalar_len` on the lead byte.
- There is no HTML, entity decoding, autolinking, reference links, inline footnotes, or
  `#tag` rewriting (`#tag` stays `#tag` in display text).

### Headings

`headings(text)` returns every ATX heading outside frontmatter and fenced code, in source
order:

- `Heading.text` is `inline_display(heading_content_raw(line))`.
- `Heading.level` is 1–6.
- `Heading.line` is the 1-based source line number (counting frontmatter and fence lines).
- Headings inside `>` blockquotes are not headings; there are no setext headings.
- `first_heading(text)` returns the text of the first heading whose level is 1 or 2 (an H2
  before any H1 wins), or `""` when none exists.

### Wikilinks

`wikilinks(text)` returns unique wikilink targets in first-seen order:

- Lines are scanned outside frontmatter and fenced code (including headings and quotes).
- A `[[` not immediately preceded by a `\` is matched with the next `]]`; the inner text is
  reduced to its target: before the first `|`, trimmed, then before the first `#`, trimmed.
- Empty targets are ignored; embeds (`![[...]]`) are included.
- Targets are compared after that trimming only — no `.md` appending, path resolution, URL
  decoding, or case folding.

### Tags

`tags(text)` returns unique `#tags` (with the leading `#`) in first-seen order:

- Lines are scanned outside frontmatter, fenced code, and heading lines (`heading_level > 0`;
  the whole heading line is skipped, so `# Heading #notatag` yields nothing).
- A `#` starts a candidate when it is at offset 0 or preceded by a byte that is not an ASCII
  letter/digit, `_`, `(`, `#`, or `/`.
- Following tag characters are ASCII letters, digits, `_`, `/`, and `-`. The tag must have at
  least one character and at least one non-digit (`#123` is ignored, `#2024-ok` is accepted).
- Tags inside blockquotes (`> #quoted`) and inline code spans count; `word#inline` does not;
  `(#paren)` does not; trailing punctuation ends the tag (`#alpha.` → `#alpha`).

### Plain text, word count, and snippets

- `plain_text(text)` parses blocks and joins the non-empty `Block.text` values with `\n`.
  Divider blocks are empty and drop out; code blocks keep raw text; quotes keep their
  internal newlines; table rows keep `" │ "`; frontmatter body text is included.
- `word_count(text)` counts whitespace-separated tokens of `plain_text(text)` (ASCII
  whitespace: space, tab, `\n`, `\r`, vertical tab, form feed). A token counts when it
  contains at least one ASCII letter/digit, `_`, or byte `>= 0x80`, and is not the lone table
  joiner `│`. Tokens made only of ASCII punctuation/symbols (`-`, `*`, `|`, `:`, `...`) do
  not count; a standalone non-ASCII symbol such as `—` does.
- `snippet(text, query, max_chars)` returns a one-line preview of the plain text:

  1. `max_chars == 0` → `""`. The plain text is collapsed by `one_line` (every whitespace
     run becomes one space, leading/trailing whitespace dropped); an empty result → `""`.
  2. `query` is collapsed the same way and ASCII-lowercased (`A`–`Z` only; non-ASCII case is
     not folded). The first occurrence of the query in the ASCII-lowercased plain text is
     located.
  3. If the query is empty or absent, or `max_chars <= 3`, the snippet is a **prefix**: the
     whole text if it fits, `"…"` when `max_chars == 1`, otherwise the first `max_chars - 1`
     scalars with trailing whitespace trimmed plus `"…"`.
  4. If a match exists and the whole text fits in `max_chars`, the whole text is returned.
  5. Otherwise the window starts `max_chars / 3` scalars before the match (or at 0), spans
     at most `max_chars` scalars, and gives up one scalar at each truncated end for an
     `"…"` marker: `"…"` (if text precedes) + trimmed window + `"…"` (if text follows). The
     result is at most `max_chars` Unicode scalars and never contains a newline.

  `max_chars` counts Unicode scalars, not bytes or grapheme clusters. If the matched text is
  longer than the window, the snippet can cut the match at its trailing edge.

## Examples

```blood
// Blocks
let bs = markdown.parse_blocks("# Title\n\nHello **world** and [[Note|alias]].\n\n- [x] done\n")
// bs[0]: Heading, level 1, text "Title"
// bs[1]: Paragraph, text "Hello world and alias."
// bs[2]: Task, checked true, marker "-", level 0, text "done"

// Headings and analysis
let hs = markdown.headings("# One\n\n## Two *em*\n")
// hs[1].level == 2, hs[1].text == "Two em", hs[1].line == 3
markdown.first_heading("### h3\n## h2\n# h1")        // "h2"

let links = markdown.wikilinks("See [[Alpha]] and [[Beta|shown]] and [[Alpha]].")
// ["Alpha", "Beta"]
let ts = markdown.tags("Text #alpha and #beta/x-1, not #123 or word#tag.")
// ["#alpha", "#beta/x-1"]

markdown.inline_display("**bold** and *italic* and `raw **not bold**`")
// "bold and italic and raw **not bold**"
markdown.plain_text("# H *x*\n\npara **b**\n")       // "H x\npara b"
markdown.word_count("# Title\n\nHello **bold** world.\n")   // 4

markdown.snippet("The quick brown fox jumps over the lazy dog.", "BROWN FOX", 30)
// "The quick brown fox jumps ove…" (at most 30 scalars; the match start is at the
// one-third context margin, so no leading … is added here)
markdown.snippet("hello world", "", 5)               // "hell…"
```

## Using the package from another workspace

Blood 0.0.19 workspace members must be directories inside the consuming workspace. Copy or
vendor `markdown/` into that workspace, list it as a member, and depend on it by name:

```blood
// workspace.blood
Workspace {
    members: ["app", "markdown"]
}
```

```blood
// app/package.blood
Package {
    name: "app"
    version: "0.1.0"
    entry: "app.main"
    deps: [Dep { name: "markdown" }]
}
```

No capability grants, FFI flags, or services are needed. A dependency using
`source: .Path { path: "..." }` must point at a directory that is also a workspace member.
Call the API as `markdown.parse_blocks(...)`, `markdown.BlockKind.Heading`, and so on.

## Quick start

Requirements: Blood 0.0.19 at `~/.blood/bin/blood` (override with `make BLOOD=/path/to/blood ...`).

```sh
make check       # blood check markdown
make test        # blood test markdown --release (37 tests)
make test-debug  # blood test markdown (debug engine, 37 tests)
make lint        # blood lint markdown (0 findings)
make clean       # remove build/test caches
```

## Tests

`markdown/render_tests.blood` (namespace `markdown_tests`) contains the 37 unit tests moved
from the app's `render_tests.blood` with only the namespace and call sites updated to
`markdown`:

- Headings: levels, 1-based line numbers, inline stripping, closing-`#` handling, frontmatter
  skipping, `first_heading` preferring H1/H2, headings inside fences ignored.
- Paragraphs and inline display: line joining, stopping at block starts, bold/italic/
  underline/strike/nested markers, escapes, snake_case, code spans keeping raw text,
  wikilinks/embeds/aliases/headings, Markdown links and images, Unicode and empty input.
- Code fences: backtick and tilde fences, info word, empty and unclosed fences, markdown
  inside fences not parsed.
- Lists, tasks, quotes, tables, dividers: markers (`-`, `*`, `+`, `1.`, `2)`), indent levels
  (spaces, tabs, clamped), task states, inline display in items, bold lines not lists,
  quote merging and stripping, heading markers inside quotes, tables with and without
  leading pipes, separator rows, and all divider characters.
- Frontmatter: closed at start, unclosed delimiter, mid-body delimiters.
- Wikilinks, tags, plain text, word count: deduplication and ordering, alias/heading/embed
  handling, escaped links, fence/heading/frontmatter skipping, tag boundaries and
  non-digit rules, block joining, counts with tables and code.
- Snippets: case-insensitive search with ellipses, short text and no match, empty query,
  Unicode scalar boundaries, zero budget.
- Edge cases: empty and whitespace-only input across every helper, CRLF normalization
  (including heading line numbers), frontmatter skipped by analysis helpers, `#tag` line as
  paragraph.

Run a single test with `blood test markdown -k "snippet"`.

## Limits and caveats

- **Not CommonMark/GFM.** See the dialect list above. Block parsing is line-oriented regex-free
  byte scanning; there is no inline emphasis delimiter stack, no HTML, no link reference
  definitions, no lazy continuation lines, and no nested list/quote structure.
- **Single pass, no HTML output.** `inline_display` produces plain text only; `Block`/`Span`
  hold display strings, not an AST or HTML.
- **Allocation only.** Every call allocates fresh vectors/strings; there is no caching,
  streaming, or input-size limit. `Set`/`Map` usage (for link/tag deduplication) is unseeded.
- **Byte-based scanning.** Markers are ASCII bytes; multibyte UTF-8 is skipped using
  `std.text.scalar_len` on lead bytes and otherwise treated as opaque. Valid UTF-8 `str`
  input is assumed (malformed bytes are not validated).
- **Recursion depth 12** in inline processing: deeper nested markup is copied raw after the
  limit; block processing and analysis helpers are iterative.
- **Frontmatter is opaque** and only recognized at byte 0 with a closing `---` line. It is
  skipped by `headings`/`wikilinks`/`tags` but included in `plain_text`/`word_count`/`snippet`.
- **Line scanners are not Markdown-aware inside a line.** `wikilinks` and `tags` skip
  frontmatter, fenced code, and (for tags) heading lines, but they do not skip inline code
  spans or HTML comments, and the escape check is only "previous byte is `\`". `wikilinks`
  includes links in headings and quotes; `tags` skips the whole heading line.
- **Table heuristics** are greedy: any line starting with `|` is a table row even without a
  separator, and a pipe-containing line directly followed by a separator row starts a table
  (so such a line cannot begin a paragraph). List/heading/quote rules take precedence over
  tables only where listed above (headings and quotes are checked before table rows; list
  items are checked after table rows).
- **`word_count` is approximate**: it counts whitespace-separated tokens with at least one
  ASCII letter/digit, `_`, or non-ASCII byte, excluding the lone table joiner `│`. Frontmatter
  values, code identifiers, and standalone non-ASCII punctuation can contribute.
- **`snippet`** is scalar-based (no grapheme clusters, no Unicode case folding beyond ASCII
  `A`–`Z`), collapses all whitespace, always prefix-truncates when `max_chars <= 3`, and may
  clip a long match at the window edge.
- **`Span`/`SpanKind`** are currently data-only exports; no API returns them.

## License

MIT — see `LICENSE`.
