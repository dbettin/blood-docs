---
title: md
description: Markdown and GFM to HTML or terminal text. 63 public items.
---

```sh
blood pkg add md
```

This page has the README from [pkg/md](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/md) at v0.0.24, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

`md` renders Markdown to HTML or a terminal. Both renderers use the same block and inline
parser. The package is pure Blood (`caps: []`); the [bmd command](https://github.com/anomalyco/blood/tree/v0.0.24/apps/bmd) owns file
and terminal I/O.

```blood show
let page = md.to_html("# Notes")                             // <h1 id="notes">Notes</h1>
let html = md.to_html_with("# Notes", md.Options.commonmark()) // <h1>Notes</h1>
let tasks = md.to_html_with("- [x] Ship it", md.Options.gfm())
let terminal = md.to_ansi("**Ready**", 80)
```

## Choose the dialect and output independently

| Library options | CLI | Rendering |
|---|---|---|
| `Options.plain()` | `--html` | HTML5 fragment with unique heading IDs, compact void tags, tables, tasks and double-tilde strike |
| `Options.commonmark()` | `--commonmark` | CommonMark 0.31.2, including reference links, indented code, raw HTML syntax and canonical HTML serialization |
| `Options.gfm()` | `--gfm` | Pipe tables with alignment, task lists, matching one- or two-tilde strike, extended autolinks and tag filtering |

`bmd` defaults to ANSI at 80 columns. A dialect flag selects HTML unless you specify `--ansi`.
Within each pair of flags the last one wins. Omit `FILE` or use `-` for stdin; `-- -` reads a
file named `-`. A broken output pipe exits quietly with status 0. Bad options, malformed UTF-8
and other I/O errors exit with status 2.

```sh
bmd --ansi --width 100 README.md
bmd --gfm --ansi notes.md
bmd --commonmark --unsafe-html trusted.md > fragment.html
```

All HTML modes escape raw HTML by default. They decode entities and escapes before checking
link and image targets. Relative URLs, fragments, `http:`, `https:` and `mailto:` are allowed;
a refused target leaves its label or image description as text.

For trusted input, `opts.unsafe_html = true` (`--unsafe-html`) passes raw HTML through.
In CommonMark and GFM modes it also allows arbitrary URL schemes, as the reference examples
require. GFM still escapes the opening `<` of its nine filtered tags. The document mode keeps
the URL check. ANSI strips input escape sequences, C0 controls other than tab, DEL, C1,
line and paragraph separators, and bidirectional formatting controls before adding its own styles.

## A definition at EOF can change the first paragraph

```blood show
let stream = md.HtmlStream.new(md.Options.commonmark())
let a = stream.render("Ready\n\n[guide]\n\n") // "<p>Ready</p>\n"
let b = stream.render("[guide]: /start")      // ""
let c = stream.finish()                       // "<p><a href=\"/start\">guide</a></p>\n"
```

`HtmlStream` accepts strings. `Renderer.html(opts)` and `Renderer.ansi(width, flavor)` accept
validated UTF-8 byte streams, including chunks split inside a scalar or between CR and LF.
Call `feed(chunk, mut out)` repeatedly and `finish_into(mut out)` at EOF. After each call you
can write `out.view_of()` and `out.clear()` to reuse the same `md.Out`.

For native renderers that want parsed structure instead of HTML or ANSI bytes, `EventStream.new(flavor)`
exposes the same streaming block pipeline via `feed(chunk) { batch, inlines => ... }` and
`finish { batch, inlines => ... }` (or `parse_events(src, flavor, ...)` for a full string).
Each `Batch` carries `events: [Block]`, normalized `text: [u8]`, `columns: [TableColumn]`, and
parallel `sources: [Span]` (`sources.len == events.len`) with half-open `Span` offsets
(`Span.slice`), plus `is_tight_para` and `split_table_row`. `sources[i]` gives event `i`'s raw
half-open byte range in the original input stream (including block markers such as `# `, fences,
`===`, `---`, `> `, and `- `, without a trailing line terminator; closing events carry a
zero-length span at the closing boundary). `batch.source_span(span)` maps any normalized `Span`
indexing `batch.text` back to its covering original byte range (preserving `\n`, `\r\n`, and `\r`
line endings, zero bytes for an unterminated EOF, stripped UTF-8 BOM, container prefixes, and
partially expanded tabs; clamping out-of-bounds or inverted spans). An empty `Span` (such as a
text-less heading `#` or empty fence info) maps to a zero-length span at the adjacent run boundary
(or the first event's start, falling back to `0..0`, when `batch.text` is empty), so inspect
`Batch.sources[i]` for text-less events. `Batch` is not `@derive(Copy)` and carries a private
backing field, so callers borrow it inside the callback and cannot copy or construct it directly.
If a chunk passed to `EventStream.feed` ends with `\r`, a
block closed by that line is deferred until the next non-empty `feed` or `finish` (for example,
`feed(b"<!--x-->\r", ...)` waits for the next byte or `finish`) so `\r` vs `\r\n` spans stay
identical across chunk splits. Contiguous unmodified bytes coalesce into a single run, so
already-normalized LF spans resolve in one lookup, while `Renderer.html` and `Renderer.ansi` do
not record offsets. (`Block.Code.info`
is the raw, undecoded, untrimmed fence info string). Call `inlines.parse(bytes) { ev => ... }` inside
the callback to read `Inline` events with the document's flavor and resolved reference links, or
`inlines.parse_cell(cell) { ev => ... }` for table header and body cells so escaped `\|` markers are
unescaped before inline parsing. `EventStream` also exposes `reset` (also on `Renderer`, reusing allocated scratch capacity across
documents), `deferred_bytes`, `begin_index`, and `rewind`. `is_angle_autolink` checks whether the
bytes between `<` and `>` form a valid CommonMark §6.5 URI or email autolink body.

A one-pass renderer can release complete top-level blocks until a possible forward reference.
From then on it retains the affected block and following events. For replayable input:

1. Save `let point = md.begin_index(mut renderer)`. Feed the bytes once to collect definitions.
2. Call `md.rewind(mut renderer, move point)` and replay exactly those bytes.
3. Call `renderer.finish_into(mut out)`. The first definition of each folded label wins.

When deferred data reaches 64 KiB, `bmd` indexes and replays the remaining input. For large
regular files it reads from the same open file descriptor. For stdin it saves the remaining
bytes in a temporary file. If it cannot create that file, `bmd` reports the path on stderr
and exits with status 2. Earlier output may already be on stdout. The library performs no I/O.

## Nesting uses explicit stacks

- [scan.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/scan.blood) matches only the open container prefixes on each physical line.
  Consecutive quote markers share a frame, even when a later line closes only part of the run.
  Each list records tightness once. Its direct paragraphs consult that record at render time.
  A failed thematic break remembers how far it scanned, so `- - - … text` never rescans the
  remaining markers at every level.
- [inline.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/inline.blood) reserves literal bracket tokens and changes them to a link or image
  only on a successful close. Adjacent openers share a frame. Unambiguous emphasis can go
  straight to HTML; on a partial match the renderer rolls back and uses the delimiter stacks.
  These isolate matched labels and handle the CommonMark rule of three. A failed code-span
  search builds a reverse index of equal-length backtick runs.
- [reference.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/reference.blood) folds labels and stores each decoded destination and title
  once. [stream.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood) feeds the same events to both renderers.

The stacks grow with real nesting; there is no parser depth cutoff for brackets, emphasis,
quotes or lists. Rendering also costs time for the output bytes: many references to a long
destination can produce much more HTML than the input. Replay retains the largest open
top-level block, scratch buffers, distinct definitions and heading names, plus the output batch.
A single giant paragraph, list, fence or table can still need memory proportional to its size.

The label limit is 999 Unicode scalars. Bare link destinations allow 32 levels of parentheses.
Terminal indentation displays at most 32 levels. A ragged table can synthesize up to
`1024 + bytes_seen / 8` empty cells; beyond that, rows keep their present cells. Footnotes
are outside the supported GFM extensions.

## API

Generated with `blood map` and `blood show` from blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="md-Batch"><a class="ref-name" href="#md-Batch">md.Batch</a><a class="ref-of" href="#of-md-Batch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L21" target="_blank" rel="noopener" title="md.Batch on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub struct Batch { events: [Block], text: [u8], columns: [TableColumn], sources: [Span], .. }
```

One drained batch of completed top-level block events delivered by `EventStream`.

`Span` values on `events` index `text`; `TableColumn.cell` spans index the enclosing table's
`text` slice (`table.text.slice(batch.text)`). `sources` is parallel to `events`
(`sources.len == events.len`) and gives each event's half-open byte range in the original input
stream (including opening/closing block markers, without a trailing line terminator; closing
events carry a zero-length span at the closing boundary, and a coalesced `Quote` spans through
its outermost close). Call `Batch.source_span` to map any normalized `Span` inside `text` back
to the original input stream. `Batch` is not `@derive(Copy)` (80 bytes, above the 64-byte
`large_copy_struct` limit) and holds a private backing field, so callers borrow it inside the
callback and cannot copy or construct it directly. All slices are valid only during the callback.

<div class="ref-members" id="of-md-Batch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="md-Batch-source_span" data-of="md.Batch"><a class="ref-name" href="#md-Batch-source_span">md.Batch.source_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L40" target="_blank" rel="noopener" title="md.Batch.source_span on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn Batch.source_span(batch: Batch, span: Span) -> Span
```

Map a normalized half-open `Span` indexing `batch.text` back to its covering half-open byte
range in the original input stream (accounting for prior drained batches, stripped UTF-8 BOM,
container prefixes, indentation, partial tab expansions, and normalized line endings).

When `span` includes a line's trailing `\n` in `batch.text`, the returned span covers that
line's original terminator (`\n`, `\r\n`, or `\r`, or zero bytes at an unterminated EOF).
Endpoints past `batch.text.len` are clamped, and inverted spans (`start > end`) collapse to an
empty span at the clamped `start`, so the result is always monotonic and within the input.
An empty `Span` (such as a text-less heading `#` or empty fence info) maps to a zero-length
span at the adjacent run boundary (or `batch.sources[0].start`, falling back to `0..0`, when
`batch.text` is empty), so callers should inspect `Batch.sources[i]` for text-less events.

</div>

<div class="ref-item" id="md-Bookmark"><a class="ref-name" href="#md-Bookmark">md.Bookmark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L706" target="_blank" rel="noopener" title="md.Bookmark on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub struct Bookmark
```

The parser state at the beginning of a replayable byte range. The index
pass and replay share the reference book but not unfinished line state.

<div class="ref-item" id="md-EventStream"><a class="ref-name" href="#md-EventStream">md.EventStream</a><a class="ref-of" href="#of-md-EventStream">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L847" target="_blank" rel="noopener" title="md.EventStream on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub struct EventStream
```

Streaming Markdown parser that delivers completed block batches directly to a caller
callback, reusing the same block scanner, deferral rules, and reference book as HTML and ANSI.

<div class="ref-members" id="of-md-EventStream">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="md-EventStream-begin_index" data-of="md.EventStream"><a class="ref-name" href="#md-EventStream-begin_index">md.EventStream.begin_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L902" target="_blank" rel="noopener" title="md.EventStream.begin_index on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn EventStream.begin_index(mut s: EventStream) -> Bookmark
```

Begin indexing link definitions without invoking `on_batch`; pair with `EventStream.rewind`.

<div class="ref-item" id="md-EventStream-deferred_bytes" data-of="md.EventStream"><a class="ref-name" href="#md-EventStream-deferred_bytes">md.EventStream.deferred_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L897" target="_blank" rel="noopener" title="md.EventStream.deferred_bytes on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn EventStream.deferred_bytes(s: EventStream) -> u64
```

Live content waiting on a possible later link reference definition (excluding spare capacity).

<div class="ref-item" id="md-EventStream-feed" data-of="md.EventStream"><a class="ref-name" href="#md-EventStream-feed">md.EventStream.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L867" target="_blank" rel="noopener" title="md.EventStream.feed on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn EventStream.feed(mut s: EventStream, chunk: [u8], on_batch: (Batch, mut Inlines) -> ())
```

Append a validated UTF-8 byte chunk (arbitrary splits, including inside a UTF-8 scalar or
between CR and LF). Invokes `on_batch` for each complete top-level block batch ready to emit.
A trailing `\r` at the end of a chunk waits for the next byte (or `finish`) so `\r` vs `\r\n`
source byte spans stay identical across arbitrary chunk boundaries.

<div class="ref-item" id="md-EventStream-finish" data-of="md.EventStream"><a class="ref-name" href="#md-EventStream-finish">md.EventStream.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L889" target="_blank" rel="noopener" title="md.EventStream.finish on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn EventStream.finish(mut s: EventStream, on_batch: (Batch, mut Inlines) -> ())
```

Flush any final unterminated line, open containers, and deferred batches at EOF.
Subsequent calls after the stream is drained emit nothing.

<div class="ref-item" id="md-EventStream-new" data-of="md.EventStream"><a class="ref-name" href="#md-EventStream-new">md.EventStream.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L852" target="_blank" rel="noopener" title="md.EventStream.new on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn EventStream.new(flavor: Flavor) -> EventStream
```

Start a streaming event parser for the given Markdown `flavor`.

<div class="ref-item" id="md-EventStream-reset" data-of="md.EventStream"><a class="ref-name" href="#md-EventStream-reset">md.EventStream.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L859" target="_blank" rel="noopener" title="md.EventStream.reset on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn EventStream.reset(mut s: EventStream)
```

Reset the stream to its initial state for a new document with the same flavor, clearing
buffered blocks, partial lines, deferred batches, reference definitions, and byte offsets while
keeping allocated scratch capacity for reuse.

<div class="ref-item" id="md-EventStream-rewind" data-of="md.EventStream"><a class="ref-name" href="#md-EventStream-rewind">md.EventStream.rewind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L908" target="_blank" rel="noopener" title="md.EventStream.rewind on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn EventStream.rewind(mut s: EventStream, move point: Bookmark)
```

Finish indexing and restore `point` so the caller can replay the bookmarked suffix.
`point` must come from an `EventStream.begin_index` call (not `md.begin_index` on a `Renderer`).

</div>

<div class="ref-item" id="md-HtmlStream"><a class="ref-name" href="#md-HtmlStream">md.HtmlStream</a><a class="ref-of" href="#of-md-HtmlStream">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L920" target="_blank" rel="noopener" title="md.HtmlStream on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub struct HtmlStream
```

Convenience string interface. Slugs and references are document scoped.

<div class="ref-members" id="of-md-HtmlStream">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="md-HtmlStream-finish" data-of="md.HtmlStream"><a class="ref-name" href="#md-HtmlStream-finish">md.HtmlStream.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L934" target="_blank" rel="noopener" title="md.HtmlStream.finish on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn HtmlStream.finish(mut s: HtmlStream) -> str
```

<div class="ref-item" id="md-HtmlStream-new" data-of="md.HtmlStream"><a class="ref-name" href="#md-HtmlStream-new">md.HtmlStream.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L924" target="_blank" rel="noopener" title="md.HtmlStream.new on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn HtmlStream.new(opts: Options) -> HtmlStream
```

<div class="ref-item" id="md-HtmlStream-render" data-of="md.HtmlStream"><a class="ref-name" href="#md-HtmlStream-render">md.HtmlStream.render</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L928" target="_blank" rel="noopener" title="md.HtmlStream.render on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn HtmlStream.render(mut s: HtmlStream, src: str) -> str
```

</div>

<div class="ref-item" id="md-Inlines"><a class="ref-name" href="#md-Inlines">md.Inlines</a><a class="ref-of" href="#of-md-Inlines">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood#L107" target="_blank" rel="noopener" title="md.Inlines on GitHub">pkg/md/block.blood ↗</a></div>

```blood sig
pub struct Inlines
```

Reusable inline and table scratch buffers plus accumulated link reference definitions.
Passed to `EventStream` batch callbacks so callers can parse inline content via `Inlines.parse`
(or `Inlines.parse_cell` for table cells) without re-allocating scratch arenas or losing
document-scoped reference links.

<div class="ref-members" id="of-md-Inlines">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="md-Inlines-parse" data-of="md.Inlines"><a class="ref-name" href="#md-Inlines-parse">md.Inlines.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/inline.blood#L491" target="_blank" rel="noopener" title="md.Inlines.parse on GitHub">pkg/md/inline.blood ↗</a></div>

```blood sig
pub fn Inlines.parse(mut sc: Inlines, text: [u8], emit: Inline -> ())
```

Parse inline Markdown inside `text` using the document's `Flavor` and accumulated link
reference definitions, invoking `emit` for each inline event in order.
Matching the built-in renderers, an image whose entire label is another image
(`![![a](u)](v)`) collapses onto the outer image's target while preserving the inner alt text.

<div class="ref-item" id="md-Inlines-parse_cell" data-of="md.Inlines"><a class="ref-name" href="#md-Inlines-parse_cell">md.Inlines.parse_cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/inline.blood#L498" target="_blank" rel="noopener" title="md.Inlines.parse_cell on GitHub">pkg/md/inline.blood ↗</a></div>

```blood sig
pub fn Inlines.parse_cell(mut sc: Inlines, cell: [u8], emit: Inline -> ())
```

Parse inline Markdown inside a pipe-table header or body `cell`, unescaping `\|` sequences
first (including inside backtick code spans) to match GFM table rules and the built-in HTML
and ANSI renderers.

</div>

<div class="ref-item" id="md-Options"><a class="ref-name" href="#md-Options">md.Options</a><a class="ref-of" href="#of-md-Options">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood#L421" target="_blank" rel="noopener" title="md.Options on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub struct Options { flavor: Flavor, unsafe_html: bool, heading_ids: bool }
```

<div class="ref-members" id="of-md-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="md-Options-commonmark" data-of="md.Options"><a class="ref-name" href="#md-Options-commonmark">md.Options.commonmark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood#L432" target="_blank" rel="noopener" title="md.Options.commonmark on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub fn Options.commonmark() -> Options
```

Both dialects keep the safe URL policy and escape HTML unless explicitly trusted.

<div class="ref-item" id="md-Options-gfm" data-of="md.Options"><a class="ref-name" href="#md-Options-gfm">md.Options.gfm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood#L436" target="_blank" rel="noopener" title="md.Options.gfm on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub fn Options.gfm() -> Options
```

<div class="ref-item" id="md-Options-plain" data-of="md.Options"><a class="ref-name" href="#md-Options-plain">md.Options.plain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood#L427" target="_blank" rel="noopener" title="md.Options.plain on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub fn Options.plain() -> Options
```

</div>

<div class="ref-item" id="md-Out"><a class="ref-name" href="#md-Out">md.Out</a><a class="ref-of" href="#of-md-Out">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood#L445" target="_blank" rel="noopener" title="md.Out on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub struct Out
```

Reuse growable storage across output batches without zero-filling spare
capacity. Backed by `std.bytes.Bytes` so allocation leaves untouched tail
pages unfaulted, growth can `realloc` in place instead of copying into a
fresh zeroed block, and `Out.finish` transfers valid UTF-8 into a `str`
without copying.

<div class="ref-members" id="of-md-Out">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="md-Out-clear" data-of="md.Out"><a class="ref-name" href="#md-Out-clear">md.Out.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood#L560" target="_blank" rel="noopener" title="md.Out.clear on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub fn Out.clear(mut o: Out)
```

<div class="ref-item" id="md-Out-finish" data-of="md.Out"><a class="ref-name" href="#md-Out-finish">md.Out.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood#L543" target="_blank" rel="noopener" title="md.Out.finish on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub fn Out.finish(move o: Out) -> str
```

<div class="ref-item" id="md-Out-new" data-of="md.Out"><a class="ref-name" href="#md-Out-new">md.Out.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood#L449" target="_blank" rel="noopener" title="md.Out.new on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub fn Out.new(cap: u64) -> Out
```

<div class="ref-item" id="md-Out-num" data-of="md.Out"><a class="ref-name" href="#md-Out-num">md.Out.num</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood#L539" target="_blank" rel="noopener" title="md.Out.num on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub fn Out.num(mut o: Out, n: u64)
```

<div class="ref-item" id="md-Out-raw" data-of="md.Out"><a class="ref-name" href="#md-Out-raw">md.Out.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood#L469" target="_blank" rel="noopener" title="md.Out.raw on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub fn Out.raw(mut o: Out, s: str)
```

<div class="ref-item" id="md-Out-view_of" data-of="md.Out"><a class="ref-name" href="#md-Out-view_of">md.Out.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood#L555" target="_blank" rel="noopener" title="md.Out.view_of on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub fn Out.view_of(o: Out) -> [u8]
```

Borrow a batch directly for a byte sink, then reuse its storage.

</div>

<div class="ref-item" id="md-Renderer"><a class="ref-name" href="#md-Renderer">md.Renderer</a><a class="ref-of" href="#of-md-Renderer">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L65" target="_blank" rel="noopener" title="md.Renderer on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub struct Renderer
```

<div class="ref-members" id="of-md-Renderer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="md-Renderer-ansi" data-of="md.Renderer"><a class="ref-name" href="#md-Renderer-ansi">md.Renderer.ansi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L85" target="_blank" rel="noopener" title="md.Renderer.ansi on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn Renderer.ansi(width: u64, flavor: Flavor) -> Renderer
```

<div class="ref-item" id="md-Renderer-deferred_bytes" data-of="md.Renderer"><a class="ref-name" href="#md-Renderer-deferred_bytes">md.Renderer.deferred_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L752" target="_blank" rel="noopener" title="md.Renderer.deferred_bytes on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn Renderer.deferred_bytes(r: Renderer) -> u64
```

Live content waiting on a later definition (excluding spare capacity).
Count metadata too: a document consisting of rules after a link has
many events but almost no text. A pipe can spool once this gets large.

<div class="ref-item" id="md-Renderer-feed" data-of="md.Renderer"><a class="ref-name" href="#md-Renderer-feed">md.Renderer.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L680" target="_blank" rel="noopener" title="md.Renderer.feed on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn Renderer.feed(mut r: Renderer, chunk: [u8], mut out: Out)
```

Append a UTF-8 byte chunk. A split line (even a split scalar) is joined
before it reaches the parser. CR closes the line now; absorb a following LF
even if it is the first byte of the next chunk.

<div class="ref-item" id="md-Renderer-finish_into" data-of="md.Renderer"><a class="ref-name" href="#md-Renderer-finish_into">md.Renderer.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L838" target="_blank" rel="noopener" title="md.Renderer.finish_into on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn Renderer.finish_into(mut r: Renderer, mut out: Out)
```

Flush the final unterminated line and all open containers.

<div class="ref-item" id="md-Renderer-html" data-of="md.Renderer"><a class="ref-name" href="#md-Renderer-html">md.Renderer.html</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L81" target="_blank" rel="noopener" title="md.Renderer.html on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn Renderer.html(opts: Options) -> Renderer
```

<div class="ref-item" id="md-Renderer-reset" data-of="md.Renderer"><a class="ref-name" href="#md-Renderer-reset">md.Renderer.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L823" target="_blank" rel="noopener" title="md.Renderer.reset on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn Renderer.reset(mut r: Renderer)
```

Reset the renderer to its initial state for a new document with the same output settings and
flavor, clearing buffered blocks, partial lines, reference definitions, heading slugs, ANSI
pending state, and source-offset tracking while keeping allocated scratch capacity for reuse.

</div>

<div class="ref-item" id="md-Span"><a class="ref-name" href="#md-Span">md.Span</a><a class="ref-of" href="#of-md-Span">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood#L21" target="_blank" rel="noopener" title="md.Span on GitHub">pkg/md/block.blood ↗</a></div>

```blood sig
pub struct Span { start: u64, end: u64 }
```

Half-open byte span `[start, end)` into a batch or table text slice.

<div class="ref-members" id="of-md-Span">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="md-Span-is_empty" data-of="md.Span"><a class="ref-name" href="#md-Span-is_empty">md.Span.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood#L34" target="_blank" rel="noopener" title="md.Span.is_empty on GitHub">pkg/md/block.blood ↗</a></div>

```blood sig
pub fn Span.is_empty(span: Span) -> bool
```

True when `span` covers zero bytes.

<div class="ref-item" id="md-Span-len" data-of="md.Span"><a class="ref-name" href="#md-Span-len">md.Span.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood#L28" target="_blank" rel="noopener" title="md.Span.len on GitHub">pkg/md/block.blood ↗</a></div>

```blood sig
pub fn Span.len(span: Span) -> u64
```

Byte length of `span` (0 when `span.start >= span.end`).

<div class="ref-item" id="md-Span-slice" data-of="md.Span"><a class="ref-name" href="#md-Span-slice">md.Span.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood#L40" target="_blank" rel="noopener" title="md.Span.slice on GitHub">pkg/md/block.blood ↗</a></div>

```blood sig
pub fn Span.slice(span: Span, data: [u8]) -> [u8]
```

Borrow `data[span.start..span.end]`, returning an empty slice if `span` is out of bounds.

</div>

<div class="ref-item" id="md-TableColumn"><a class="ref-name" href="#md-TableColumn">md.TableColumn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood#L90" target="_blank" rel="noopener" title="md.TableColumn on GitHub">pkg/md/block.blood ↗</a></div>

```blood sig
pub struct TableColumn { cell: Span, align: Align }
```

The header is parsed once. `cell` indexes the enclosing table's `text` slice; the matching
delimiter supplies its alignment. Pass `cell.slice(table_text)` to `Inlines.parse_cell` so
escaped `\|` markers are unescaped before inline parsing. A `TableLayout` indexes a batch's
`columns` slice, and `body` is the byte offset of the first body row inside that table's `text`.

<div class="ref-item" id="md-TableLayout"><a class="ref-name" href="#md-TableLayout">md.TableLayout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood#L97" target="_blank" rel="noopener" title="md.TableLayout on GitHub">pkg/md/block.blood ↗</a></div>

```blood sig
pub struct TableLayout { start: u64, end: u64, body: u64 }
```

Column slice bounds and body offset for a `Block.Table` event.


## Enums

<div class="ref-item" id="md-Align"><a class="ref-name" href="#md-Align">md.Align</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood#L12" target="_blank" rel="noopener" title="md.Align on GitHub">pkg/md/block.blood ↗</a></div>

```blood sig
pub enum Align { None, Left, Right, Center }
```

A pipe table column's alignment, from its delimiter cell.

<div class="ref-item" id="md-AutoKind"><a class="ref-name" href="#md-AutoKind">md.AutoKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/autolink.blood#L6" target="_blank" rel="noopener" title="md.AutoKind on GitHub">pkg/md/autolink.blood ↗</a></div>

```blood sig
pub enum AutoKind { Uri, Email, Address, Www }
```

Email and Www need a scheme added; Address keeps the explicit
mailto: or xmpp: prefix and has no generic URL path to extend.

<div class="ref-item" id="md-Block"><a class="ref-name" href="#md-Block">md.Block</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/scan.blood#L25" target="_blank" rel="noopener" title="md.Block on GitHub">pkg/md/scan.blood ↗</a></div>

```blood sig
pub enum Block { Quote { count: u64 }, EndQuote { count: u64 }, EndList { kind: ListKind, count: u64 }, Item { kind: ListKind, position: ItemPosition, task: TaskState }, EndItem, Heading { level: u64, text: Span }, Para { text: Span, parent: std.Option<u64> }, Rule, Code { info: Span, text: Span }, Raw { text: Span }, Table { text: Span, layout: TableLayout } }
```

One block-level event in a drained `Batch`.

Every `Span` indexes the batch's normalized `text` slice (LF line endings, BOM and container
prefixes stripped, trailing whitespace trimmed from headings and paragraphs), except
`TableColumn.cell`, which indexes the table's own `text` slice. Pass any normalized `Span`
into `Batch.source_span` to recover its covering half-open byte range in the original input
stream, or read `Batch.sources[index]` for the full raw byte range of the block event itself
(including delimiters such as `# `, fences, `===`, `---`, `> `, and `- `). `Code.info` is the raw,
undecoded, untrimmed fence info string (for example, ``` ``` c\+\+ ``` yields `" c\\+\\+"`).
`Quote`/`EndQuote` collapse
`count` nested markers, and `EndList` closes the final item together with `count` nested lists
of the same kind. For `Para`, `parent` indexes the enclosing list's first `Item` in the same
batch; call `is_tight_para(events, index)` to test tightness.

- `EndList { kind: ListKind, count: u64 }`: Closes the final list item of each closed list without emitting `Block.EndItem`.

<div class="ref-item" id="md-BreakKind"><a class="ref-name" href="#md-BreakKind">md.BreakKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/inline.blood#L24" target="_blank" rel="noopener" title="md.BreakKind on GitHub">pkg/md/inline.blood ↗</a></div>

```blood sig
pub enum BreakKind { Soft, Hard }
```

Whether an inline line break is soft (`\n`) or hard (`<br>\n`).

<div class="ref-item" id="md-EscapeStop"><a class="ref-name" href="#md-EscapeStop">md.EscapeStop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood" target="_blank" rel="noopener" title="md.EscapeStop on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub enum md.EscapeStop { Inline, Html }
```

Which byte class ends a run of plain text: the eleven Markdown inline specials, or the six bytes
HTML escapes (`\x00`, `&`, `<`, `>`, `"`, `'`).

<div class="ref-item" id="md-Fit"><a class="ref-name" href="#md-Fit">md.Fit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood#L5" target="_blank" rel="noopener" title="md.Fit on GitHub">pkg/md/block.blood ↗</a></div>

```blood sig
pub enum Fit { Tight, Loose }
```

Whether a list is tight (item paragraphs written inline) or loose (each in a `<p>`).

<div class="ref-item" id="md-Flavor"><a class="ref-name" href="#md-Flavor">md.Flavor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood#L414" target="_blank" rel="noopener" title="md.Flavor on GitHub">pkg/md/md.blood ↗</a></div>

```blood sig
pub enum Flavor { Document, CommonMark, Gfm }
```

Document uses bmd's HTML5 style (slugs and compact void tags). CommonMark
and Gfm use the respective reference HTML conventions, including URL quoting.

<div class="ref-item" id="md-Inline"><a class="ref-name" href="#md-Inline">md.Inline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/inline.blood#L40" target="_blank" rel="noopener" title="md.Inline on GitHub">pkg/md/inline.blood ↗</a></div>

```blood sig
pub enum Inline { Text { text: [u8] }, Code { text: [u8] }, Html { text: [u8] }, Autolink { kind: AutoKind, text: [u8], safe: bool }, Open { tag: Tag }, Close { tag: Tag }, Link { dest: [u8], title: std.Option<[u8]>, safe: bool }, EndLink, Image { dest: [u8], title: std.Option<[u8]>, safe: bool }, EndImage, Break { kind: BreakKind } }
```

One parsed inline event emitted by `Inlines.parse`.

Borrowed byte slices are valid only for the duration of the callback. `Text` is already
entity- and escape-decoded, and `Code` has line feeds folded to spaces with a matching pair
of outer spaces stripped per CommonMark; raw NUL bytes are left to the caller's renderer.
`Open`/`Close`, `Link`/`EndLink`, and `Image`/`EndImage` are always emitted in balanced pairs.
On `Autolink`, `safe` matches the HTML renderer's URL policy: always `true` for `Email` and
`Www` (where callers prepend `mailto:` or `http://`), and checked via the safe-scheme
allowlist for `Uri` and `Address`. Angle-bracket `Uri` autolinks have character references
decoded without backslash unescaping; bare GFM autolinks are kept verbatim.

<div class="ref-item" id="md-ItemPosition"><a class="ref-name" href="#md-ItemPosition">md.ItemPosition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/scan.blood#L6" target="_blank" rel="noopener" title="md.ItemPosition on GitHub">pkg/md/scan.blood ↗</a></div>

```blood sig
pub enum ItemPosition { First { fit: Fit }, Next }
```

A list starts with its first item. Its tightness is decided once, on
that event, and every direct paragraph remembers the same index.

<div class="ref-item" id="md-ListKind"><a class="ref-name" href="#md-ListKind">md.ListKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood#L80" target="_blank" rel="noopener" title="md.ListKind on GitHub">pkg/md/block.blood ↗</a></div>

```blood sig
pub enum ListKind { Bullet, Ordered { start: u64 } }
```

Whether a list marker starts an unordered bullet list or an ordered list with a start number.
For subsequent items in an ordered list, `start` carries that item's incremented ordinal.

<div class="ref-item" id="md-Tag"><a class="ref-name" href="#md-Tag">md.Tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/inline.blood#L5" target="_blank" rel="noopener" title="md.Tag on GitHub">pkg/md/inline.blood ↗</a></div>

```blood sig
pub enum Tag { Em, Strong, Del }
```

What a matched delimiter pair wraps.

<div class="ref-item" id="md-TaskState"><a class="ref-name" href="#md-TaskState">md.TaskState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood#L46" target="_blank" rel="noopener" title="md.TaskState on GitHub">pkg/md/block.blood ↗</a></div>

```blood sig
pub enum TaskState { None, Unchecked, Checked }
```

Optional GFM task list checkbox marker on a list item (`[ ]` or `[x]`).


## Functions

<div class="ref-item" id="md-begin_index"><a class="ref-name" href="#md-begin_index">md.begin_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L718" target="_blank" rel="noopener" title="md.begin_index on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn begin_index(mut r: Renderer) -> Bookmark
```

Begin indexing definitions without emitting bytes. The bookmark is empty
at document start; a stream can also switch to indexing at a chunk boundary.

<div class="ref-item" id="md-is_angle_autolink"><a class="ref-name" href="#md-is_angle_autolink">md.is_angle_autolink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/autolink.blood#L132" target="_blank" rel="noopener" title="md.is_angle_autolink on GitHub">pkg/md/autolink.blood ↗</a></div>

```blood sig
pub fn is_angle_autolink(inner: [u8]) -> bool
```

True when `inner` (the bytes between `<` and `>`) is a valid CommonMark §6.5 URI or email
autolink body. Matches `EventStream` and `parse_events` under `CommonMark` and `Gfm`
(`Document` flavor additionally rejects empty-target `http://`, `https://`, and `mailto:`).

<div class="ref-item" id="md-is_tight_para"><a class="ref-name" href="#md-is_tight_para">md.is_tight_para</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/scan.blood#L42" target="_blank" rel="noopener" title="md.is_tight_para on GitHub">pkg/md/scan.blood ↗</a></div>

```blood sig
pub fn is_tight_para(events: [Block], at: u64) -> bool
```

True when `events[at]` is a `Block.Para` directly inside a tight list.

<div class="ref-item" id="md-parse_events"><a class="ref-name" href="#md-parse_events">md.parse_events</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L913" target="_blank" rel="noopener" title="md.parse_events on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn parse_events(src: str, flavor: Flavor, on_batch: (Batch, mut Inlines) -> ())
```

Parse a complete UTF-8 Markdown document and deliver every drained block batch in order.

<div class="ref-item" id="md-rewind"><a class="ref-name" href="#md-rewind">md.rewind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L733" target="_blank" rel="noopener" title="md.rewind on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn rewind(mut r: Renderer, move point: Bookmark)
```

Finish indexing. The next bytes fed should replay the bookmarked suffix.
`point` must have been created by a `Renderer` (or `EventStream`) with matching offset tracking.

<div class="ref-item" id="md-split_table_row"><a class="ref-name" href="#md-split_table_row">md.split_table_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood#L429" target="_blank" rel="noopener" title="md.split_table_row on GitHub">pkg/md/block.blood ↗</a></div>

```blood sig
pub fn split_table_row(row: [u8], mut out: Vec<Span>)
```

Split one pipe-table row line into trimmed cell spans indexing `row`, clearing `out` first.
Pipes inside matched backtick code spans and escaped `\|` sequences stay within their cell;
pass each sliced header or body cell to `Inlines.parse_cell` to unescape `\|` before parsing
its inline content (including inside code spans).

<div class="ref-item" id="md-to_ansi"><a class="ref-name" href="#md-to_ansi">md.to_ansi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L1032" target="_blank" rel="noopener" title="md.to_ansi on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn to_ansi(src: str, width: u64) -> str
```

ANSI text for a terminal `width` columns wide (0 means 80).

<div class="ref-item" id="md-to_html"><a class="ref-name" href="#md-to_html">md.to_html</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L1023" target="_blank" rel="noopener" title="md.to_html on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn to_html(src: str) -> str
```

A safe HTML5 fragment with deduplicated heading ids.

<div class="ref-item" id="md-to_html_with"><a class="ref-name" href="#md-to_html_with">md.to_html_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood#L1027" target="_blank" rel="noopener" title="md.to_html_with on GitHub">pkg/md/stream.blood ↗</a></div>

```blood sig
pub fn to_html_with(src: str, opts: Options) -> str
```


## Trait implementations

<p class="ref-impls"><code id="md-Eq_for_Align">Eq for md.Align</code> <code id="md-Eq_for_AutoKind">Eq for md.AutoKind</code> <code id="md-Eq_for_Block">Eq for md.Block</code> <code id="md-Eq_for_BreakKind">Eq for md.BreakKind</code> <code id="md-Eq_for_Fit">Eq for md.Fit</code> <code id="md-Eq_for_Flavor">Eq for md.Flavor</code> <code id="md-Eq_for_ItemPosition">Eq for md.ItemPosition</code> <code id="md-Eq_for_ListKind">Eq for md.ListKind</code> <code id="md-Eq_for_Span">Eq for md.Span</code> <code id="md-Eq_for_TableColumn">Eq for md.TableColumn</code> <code id="md-Eq_for_TableLayout">Eq for md.TableLayout</code> <code id="md-Eq_for_Tag">Eq for md.Tag</code> <code id="md-Eq_for_TaskState">Eq for md.TaskState</code> <code id="md-Show_for_Align">Show for md.Align</code> <code id="md-Show_for_AutoKind">Show for md.AutoKind</code> <code id="md-Show_for_Block">Show for md.Block</code> <code id="md-Show_for_BreakKind">Show for md.BreakKind</code> <code id="md-Show_for_Fit">Show for md.Fit</code> <code id="md-Show_for_ItemPosition">Show for md.ItemPosition</code> <code id="md-Show_for_ListKind">Show for md.ListKind</code> <code id="md-Show_for_Span">Show for md.Span</code> <code id="md-Show_for_TableColumn">Show for md.TableColumn</code> <code id="md-Show_for_TableLayout">Show for md.TableLayout</code> <code id="md-Show_for_Tag">Show for md.Tag</code> <code id="md-Show_for_TaskState">Show for md.TaskState</code></p>


## Files

| File | Items |
|---|---|
| [pkg/md/autolink.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/autolink.blood) | 2 |
| [pkg/md/block.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/block.blood) | 12 |
| [pkg/md/inline.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/inline.blood) | 5 |
| [pkg/md/md.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/md.blood) | 13 |
| [pkg/md/scan.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/scan.blood) | 3 |
| [pkg/md/stream.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/md/stream.blood) | 28 |
