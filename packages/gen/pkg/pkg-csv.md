---
title: csv
description: CSV and TSV reading and writing. 84 public items.
---

```sh
blood pkg add csv
```

This page has the README from [pkg/csv](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/csv) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site; the examples under the items were, and you can run them.

A byte-oriented CSV and TSV reader and writer in pure Blood (`caps: []`). Pass a slice for
in-memory data or feed chunks from a file, pipe, or socket. No UTF-8 conversion is required.
Pick an API by how long the fields need to live.

## Read one record at a time

Use an `OwnedRecord` to keep decoded bytes beyond the next read. It reuses one backing buffer
and a table of offsets; `field(i)` returns a view. Check `i < rec.len()` if you need to
distinguish a missing column from an empty one. `raw()` includes delimiters and outer quotes
but excludes the record terminator. Only a successful pull replaces the previous record.

```blood show
let opts = csv.Options.rfc4180()
let cur = csv.Cursor.new(csv.bom_len(data), 1)
let rec = csv.OwnedRecord.new()
let out = std.bytes.Bytes.new()
while cur.next_record(data, opts, mut rec)? is .Some(row) {
    if row.fields >= 2 { csv.write_record(mut out, rec, csv.Options.tsv()) }
}
```

A `Cursor` caches structural masks. Use it with the **same immutable input** until EOF.
For a new buffer create a new cursor, or use `parse_record` / `parse_row` at a known byte
offset. `Row.next` is the next byte offset; `Row.line` is the next physical line number.

## Feed arbitrary chunks

A split `""`, split CRLF, or newline inside quotes needs no special handling by the caller.
Drain after each `feed`, call `finish` once, then drain the last unterminated record. This
example also skips whole comment lines. Omit `skip_comments` for ordinary CSV.

```blood show
let r = csv.StreamReader.new(csv.Options { delimiter: ';', strict_quotes: true })
let rec = csv.OwnedRecord.new()
for chunk in chunks {
    r.feed(chunk)
    while r.skip_comments('#') && r.next_record(mut rec)? is .Row { .. } {
        csv.write_record(mut out, rec, csv.Options.rfc4180())
    }
}
r.finish()
while r.skip_comments('#') && r.next_record(mut rec)? is .Row { .. } {
    csv.write_record(mut out, rec, csv.Options.rfc4180())
}
```

- `NeedMore` means feed more bytes or signal EOF; `Eof` is final. `skip_comments` returns
  false when it needs more input. Call it **before each pull** with the same marker. It checks
  only the very first byte of a record, never a line inside a quoted field. It discards comment
  fragments as they arrive, including malformed quotes. Choose a marker distinct from the
  delimiter, quote, CR and LF. It is an input convention; writers emit ordinary CSV.
- For counts, sum `r.feed_count(chunk)?` and **add `r.finish_count()?`**. These are incremental
  counts. `count_rows(data, opts)` handles one complete slice. `count_rows_prefix` returns
  the safe cut point and physical line for callers that manage their own carry buffer.
- Sinks implementing `PlainSink + QuotedSink + FieldSink` can use `feed_projected` to
  accelerate complete LF batches: quote-free runs without CR try `PlainSink` first
  (128+ bytes), and if `PlainSink` declines or does not apply, `QuotedSink` handles
  LF-only runs (65+ bytes, quoted or quote-free, rolling back via `rollback_row` on CR,
  errors, or partial tails). Either fast path can be skipped by returning `false` from
  `accepts` or `accepts_quoted`. `next_column` is the zero-based target for the current
  row on `PlainSink` (`next_quoted_col` on `QuotedSink`); return `.None` to skip its
  remaining cells. `on_plain_row` receives the original bytes including LF even for
  blanks. Rejected batches, split records and other dialects follow the ordinary field
  callbacks.
- For a `FieldSink`, use `feed_sink` and `finish_sink`. They scan complete chunks directly and
  carry incomplete records. `drain_sink` processes bytes already buffered. `scan_row` delivers
  just one complete row. `unescape` requests decoded bytes, otherwise doubled quotes are raw.
- `consumed_bytes()` is absolute. Streaming spans and `Row.next` index the current buffer,
  **not** the original file. Read `r.buffer()` before feeding or draining again.
- Memory depends on chunk size, the largest pending record, and scratch space for fields.
  Reused buffers keep their high-water capacity. Flush your own output regularly, too.

## Borrow spans instead

For projections, `Cursor.next_row` reuses a `Vec<csv.FieldSpan>`. `for_each_row` and `scan_rows`
batch rows on the stack, spilling for wide records. Plain and quoted spans borrow the input
without allocating field strings. `FieldSpan.slice(data)` excludes outer quotes and returns an
empty view for invalid bounds. For `Quoting.Escaped`, use `unescape_into` or `unescape_to_slice`
to collapse doubled quotes. Pass the latter at least as much space as the raw field.

```blood show
let spans: Vec<csv.FieldSpan> = []
let cur = csv.Cursor.new(0, 1)
while cur.next_row(data, opts, mut spans)? is .Some(row) {
    if row.fields > 0 { csv.write_row(mut out, data, spans, opts) }
}
```

`write_row` accepts a span slice (including a borrowed `RowSink` batch) and uses the original
quote byte. `write_record` transcodes decoded data into any dialect. Both use LF and distinguish
a blank row from a single empty field (`""`). `write_field` accepts decoded bytes; `write_span`
accepts a parsed span. They append one field without delimiters or terminators.

For whole-buffer callbacks, use `for_each_record` for decoded records, `scan_all` / `fold_all`
for `FieldSink`, or `scan_rows` / `fold_rows` for `RowSink`. The folds return `(ScanStats, S)`.
`NoopSink` validates without storing fields. Whole-buffer field callbacks can precede a later
error in that row; use a streaming pull when only complete records may be published.

## Dialect and errors

`Options.rfc4180()` uses comma and `"`, `Options.tsv()` uses tab and `"`. Both default to
**permissive quotes**. Set `strict_quotes: true` to reject bare quotes in plain fields and text
after a closing quote. Permissive mode preserves those malformed fields literally, including
the outer quotes in `"a"tail`. Unclosed quoted fields are always errors at EOF. Delimiter
and quote must be distinct single bytes other than CR and LF.

LF, CRLF and bare CR terminate records; inside quotes they are preserved byte for byte. Empty
input has zero records. A blank line has zero fields; a final delimiter adds an empty field.
Ragged rows are allowed. The default limits are 16 MiB of raw field contents (doubled quotes
count twice, outer quotes excluded) and 65,536 fields per record. Override `max_field_bytes`
or `max_fields_per_row` for your data. A BOM is data unless you skip `bom_len(data)` at the start.

`Error` reports a 1-based physical line and 1-based byte offset: `UnclosedQuote`, `BareQuote`,
`TrailingAfterQuote`, `FieldTooLarge` or `TooManyFields`. `Error.shifted(n)` accounts for a
skipped byte prefix. `track_lines: false` skips routine line counting on whole buffers and
cursors (`Row.line` and `ScanStats.line` become zero); errors still compute exact lines.
`StreamReader` always tracks physical lines.

## bcsv

```sh
bcsv --comment '#' --strict count events.csv
bcsv --jobs 4 stats amount orders.csv
bcsv -d ';' -q "'" select account,total invoices.csv
bcsv filter amount '>=' -7 orders.csv | bcsv slice --start 0 --len 20
bcsv --max-field-bytes 67108864 to-json messages.csv > messages.ndjson
```

The [CLI](https://github.com/anomalyco/blood/tree/v0.0.29/apps/bcsv) reads one file or stdin (`-`); `-- -` names a literal file.
It strips one leading UTF-8 BOM unless `--keep-bom` is set. Use `--` before a flag-like
filter value. CSV transforms preserve arbitrary bytes, while JSON requires valid UTF-8.
Errors exit 2, including failed writes through shell redirection; a closed pipeline exits 0.

| Command | Result |
|---|---|
| `count` | Data rows, tab, first-record width. `--no-headers` includes row one in the count. |
| `stats COL` | One CSV summary: count, sum, min, max, mean and population stddev of finite numeric values. Missing and nonnumeric cells are skipped. |
| `headers` | Numbered names; stops after the first record. |
| `select COLS` | Comma-separated 1-based positions or names; repeats and reordering allowed, missing cells become empty. |
| `filter COL OP VAL` | `==`, `!=`, `contains` compare bytes. Ordering operators compare numbers for numeric VAL (skip nonnumeric cells), otherwise bytes. |
| `slice [--start N] [--len M]` | Zero-based data window, header retained; still validates later records. |
| `to-tsv` | Tab delimiter, double quotes, LF. |
| `to-json` | One object per nonblank data row. Duplicate names get collision-free suffixes, extra cells get `_extra_N`, missing cells become `""`. `--no-headers` emits arrays. |
| `dump` | One array per record, including the header and `[]` for blank rows. |

`stats` accumulates in binary64. With no observations it prints a zero count
and sum, leaving the other four cells empty. As with other floating-point
reductions, rounding and overflow are possible. For files without comments,
`--jobs N` (1–32, default 1) enables parallel reads for `count` and `stats`.
Each worker reads a separate range from the open file in 64 KiB blocks and
buffers any unfinished record. Workers validate the proposed cuts before
merging their summaries in input order. A cut inside quotes or a parse error
sends the remaining input through the ordinary reader. Small or non-seekable
inputs use that reader directly. The last digits can differ across job counts.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="csv-FieldSink"><a class="ref-name" href="#csv-FieldSink">csv.FieldSink</a><a class="ref-of" href="#of-csv-FieldSink">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L71" target="_blank" rel="noopener" title="csv.FieldSink on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub trait csv.FieldSink
```

Zero-allocation field and record consumer monomorphized into `Cursor.scan_row` and `scan_all`.
When `unescape` returns `true`, `Quoting.Escaped` fields arrive in `field` already collapsed
(`""` -> `"`) from a hoisted scratch slice; span-only sinks return `false` for zero unescape work.
`unescape` is sampled once at entry to each scan, `fold_all`, `StreamReader.drain_sink`,
feed (including `StreamReader.feed_projected`), or finish call; toggling it in `on_field`,
`on_row`, or `PlainSink` / `QuotedSink` callbacks takes effect on the next call, not
mid-pass.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv" data-top>Example</p>

```blood show
struct Widest { max: u64 }

impl csv.FieldSink for Widest {
    fn unescape(_s: Widest) -> bool { false }
    fn on_field(mut s: Widest, field: [u8], _o: csv.Options, _sp: csv.FieldSpan) {
        if field.len() > s.max { s.max = field.len() }
    }
    fn on_row(mut _s: Widest, _row: csv.Row) {}
}
```

```blood show
let w = Widest { max: 0 }
let _ = csv.scan_all("a,bbbb\ncc,d\n", csv.Options.rfc4180(), mut w)?
std.sys.Stdio.write_out("widest field: ${w.max} bytes\n")?
```

<div class="ref-members" id="of-csv-FieldSink">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="csv-FieldSink-on_field" data-of="csv.FieldSink"><a class="ref-name" href="#csv-FieldSink-on_field">csv.FieldSink.on_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L73" target="_blank" rel="noopener" title="csv.FieldSink.on_field on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
fn csv.FieldSink.on_field(mut s: Self, field: [u8], opts: Options, span: FieldSpan)
```

<div class="ref-item" id="csv-FieldSink-on_row" data-of="csv.FieldSink"><a class="ref-name" href="#csv-FieldSink-on_row">csv.FieldSink.on_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L74" target="_blank" rel="noopener" title="csv.FieldSink.on_row on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
fn csv.FieldSink.on_row(mut s: Self, row: Row)
```

<div class="ref-item" id="csv-FieldSink-unescape" data-of="csv.FieldSink"><a class="ref-name" href="#csv-FieldSink-unescape">csv.FieldSink.unescape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L72" target="_blank" rel="noopener" title="csv.FieldSink.unescape on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
fn csv.FieldSink.unescape(s: Self) -> bool
```

</div>

<div class="ref-item" id="csv-PlainSink"><a class="ref-name" href="#csv-PlainSink">csv.PlainSink</a><a class="ref-of" href="#of-csv-PlainSink">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L557" target="_blank" rel="noopener" title="csv.PlainSink on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub trait csv.PlainSink
```

A sink may specialize complete LF records containing neither quotes nor
CR. The input remains borrowed for the callback. `next_column` is the
earliest zero-based column still needed in this row; None skips the rest.
`on_plain_row` receives the original record including its LF.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv" data-top>Example</p>

```blood show
// Collects the first column. The plain and quoted fast paths and the
// ordinary field callbacks all feed the same output.
struct FirstCol { out: str, col: u64, mark: u64 }

impl csv.FieldSink for FirstCol {
    fn unescape(_s: FirstCol) -> bool { true }
    fn on_field(mut s: FirstCol, field: [u8], _o: csv.Options, _sp: csv.FieldSpan) {
        if s.col == 0 { s.out.push(std.text.from_utf8_lossy(field)) }
        s.col = s.col + 1
    }
    fn on_row(mut s: FirstCol, _row: csv.Row) { s.out.push("\n"); s.col = 0; s.mark = s.out.len() }
}

impl csv.PlainSink for FirstCol {
    fn accepts(_s: FirstCol) -> bool { true }
    fn next_column(s: FirstCol) -> Option<u64> { if s.col == 0 { .Some(0) } else { .None } }
    fn on_plain_field(mut s: FirstCol, field: [u8]) { s.out.push(std.text.from_utf8_lossy(field)); s.col = 1 }
    fn on_plain_row(mut s: FirstCol, _raw: [u8], _row: csv.Row) { s.out.push("\n"); s.col = 0; s.mark = s.out.len() }
}

impl csv.QuotedSink for FirstCol {
    fn accepts_quoted(_s: FirstCol) -> bool { true }
    fn next_quoted_col(s: FirstCol) -> Option<u64> { if s.col == 0 { .Some(0) } else { .None } }
    fn on_quoted_field(mut s: FirstCol, field: [u8], _sp: csv.FieldSpan, _nq: bool) { s.out.push(std.text.from_utf8_lossy(field)); s.col = 1 }
    fn on_quoted_row(mut s: FirstCol, _raw: [u8], _q: bool, _row: csv.Row) { s.out.push("\n"); s.col = 0; s.mark = s.out.len() }
    fn rollback_row(mut s: FirstCol) { s.out = s.out[0..s.mark].clone(); s.col = 0 }
}
```

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let s = FirstCol { out: "", col: 0, mark: 0 }
let _ = r.feed_projected("ada,1\nlin,2\nbob,3\n", mut s)?
std.sys.Stdio.write_out(s.out)?
```

<div class="ref-members" id="of-csv-PlainSink">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="csv-PlainSink-accepts" data-of="csv.PlainSink"><a class="ref-name" href="#csv-PlainSink-accepts">csv.PlainSink.accepts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L558" target="_blank" rel="noopener" title="csv.PlainSink.accepts on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
fn csv.PlainSink.accepts(s: Self) -> bool
```

<div class="ref-item" id="csv-PlainSink-next_column" data-of="csv.PlainSink"><a class="ref-name" href="#csv-PlainSink-next_column">csv.PlainSink.next_column</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L559" target="_blank" rel="noopener" title="csv.PlainSink.next_column on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
fn csv.PlainSink.next_column(s: Self) -> std.Option<u64>
```

<div class="ref-item" id="csv-PlainSink-on_plain_field" data-of="csv.PlainSink"><a class="ref-name" href="#csv-PlainSink-on_plain_field">csv.PlainSink.on_plain_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L560" target="_blank" rel="noopener" title="csv.PlainSink.on_plain_field on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
fn csv.PlainSink.on_plain_field(mut s: Self, field: [u8])
```

<div class="ref-item" id="csv-PlainSink-on_plain_row" data-of="csv.PlainSink"><a class="ref-name" href="#csv-PlainSink-on_plain_row">csv.PlainSink.on_plain_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L561" target="_blank" rel="noopener" title="csv.PlainSink.on_plain_row on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
fn csv.PlainSink.on_plain_row(mut s: Self, raw: [u8], row: Row)
```

</div>

<div class="ref-item" id="csv-QuotedSink"><a class="ref-name" href="#csv-QuotedSink">csv.QuotedSink</a><a class="ref-of" href="#of-csv-QuotedSink">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L747" target="_blank" rel="noopener" title="csv.QuotedSink on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub trait csv.QuotedSink
```

Projection sink for LF-only chunks that may contain RFC 4180 quotes and doubled-quote escapes.
Field spans are relative to the raw record passed to `on_quoted_row`. A projection can
remember offsets (never a borrowed slice) to emit fields in a different order.
Any CR, malformed quote, or trailing partial row rolls back the current row cleanly via
`rollback_row` and delegates to the full parser from `row_start`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv" data-top>Example</p>

```blood show
// Collects the first column. The plain and quoted fast paths and the
// ordinary field callbacks all feed the same output.
struct FirstCol { out: str, col: u64, mark: u64 }

impl csv.FieldSink for FirstCol {
    fn unescape(_s: FirstCol) -> bool { true }
    fn on_field(mut s: FirstCol, field: [u8], _o: csv.Options, _sp: csv.FieldSpan) {
        if s.col == 0 { s.out.push(std.text.from_utf8_lossy(field)) }
        s.col = s.col + 1
    }
    fn on_row(mut s: FirstCol, _row: csv.Row) { s.out.push("\n"); s.col = 0; s.mark = s.out.len() }
}

impl csv.PlainSink for FirstCol {
    fn accepts(_s: FirstCol) -> bool { true }
    fn next_column(s: FirstCol) -> Option<u64> { if s.col == 0 { .Some(0) } else { .None } }
    fn on_plain_field(mut s: FirstCol, field: [u8]) { s.out.push(std.text.from_utf8_lossy(field)); s.col = 1 }
    fn on_plain_row(mut s: FirstCol, _raw: [u8], _row: csv.Row) { s.out.push("\n"); s.col = 0; s.mark = s.out.len() }
}

impl csv.QuotedSink for FirstCol {
    fn accepts_quoted(_s: FirstCol) -> bool { true }
    fn next_quoted_col(s: FirstCol) -> Option<u64> { if s.col == 0 { .Some(0) } else { .None } }
    fn on_quoted_field(mut s: FirstCol, field: [u8], _sp: csv.FieldSpan, _nq: bool) { s.out.push(std.text.from_utf8_lossy(field)); s.col = 1 }
    fn on_quoted_row(mut s: FirstCol, _raw: [u8], _q: bool, _row: csv.Row) { s.out.push("\n"); s.col = 0; s.mark = s.out.len() }
    fn rollback_row(mut s: FirstCol) { s.out = s.out[0..s.mark].clone(); s.col = 0 }
}
```

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let s = FirstCol { out: "", col: 0, mark: 0 }
let _ = r.feed_projected("\"Lin, Grace\",85\n\"Ada\",36\n", mut s)?
std.sys.Stdio.write_out(s.out)?
```

<div class="ref-members" id="of-csv-QuotedSink">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="csv-QuotedSink-accepts_quoted" data-of="csv.QuotedSink"><a class="ref-name" href="#csv-QuotedSink-accepts_quoted">csv.QuotedSink.accepts_quoted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L748" target="_blank" rel="noopener" title="csv.QuotedSink.accepts_quoted on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
fn csv.QuotedSink.accepts_quoted(s: Self) -> bool
```

<div class="ref-item" id="csv-QuotedSink-next_quoted_col" data-of="csv.QuotedSink"><a class="ref-name" href="#csv-QuotedSink-next_quoted_col">csv.QuotedSink.next_quoted_col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L749" target="_blank" rel="noopener" title="csv.QuotedSink.next_quoted_col on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
fn csv.QuotedSink.next_quoted_col(s: Self) -> std.Option<u64>
```

<div class="ref-item" id="csv-QuotedSink-on_quoted_field" data-of="csv.QuotedSink"><a class="ref-name" href="#csv-QuotedSink-on_quoted_field">csv.QuotedSink.on_quoted_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L750" target="_blank" rel="noopener" title="csv.QuotedSink.on_quoted_field on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
fn csv.QuotedSink.on_quoted_field(mut s: Self, field: [u8], span: FieldSpan, need_quotes: bool)
```

<div class="ref-item" id="csv-QuotedSink-on_quoted_row" data-of="csv.QuotedSink"><a class="ref-name" href="#csv-QuotedSink-on_quoted_row">csv.QuotedSink.on_quoted_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L751" target="_blank" rel="noopener" title="csv.QuotedSink.on_quoted_row on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
fn csv.QuotedSink.on_quoted_row(mut s: Self, raw: [u8], has_quote: bool, row: Row)
```

<div class="ref-item" id="csv-QuotedSink-rollback_row" data-of="csv.QuotedSink"><a class="ref-name" href="#csv-QuotedSink-rollback_row">csv.QuotedSink.rollback_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L752" target="_blank" rel="noopener" title="csv.QuotedSink.rollback_row on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
fn csv.QuotedSink.rollback_row(mut s: Self)
```

</div>

<div class="ref-item" id="csv-RowSink"><a class="ref-name" href="#csv-RowSink">csv.RowSink</a><a class="ref-of" href="#of-csv-RowSink">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L80" target="_blank" rel="noopener" title="csv.RowSink on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub trait csv.RowSink
```

Zero-allocation record visitor monomorphized into `scan_rows` and `fold_rows`.
Receives the source buffer, active options, completed `Row`, and a borrowed `[FieldSpan]`
slice backed by a reusable stack batch buffer (zero heap allocations for normal rows).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv" data-top>Example</p>

```blood show
struct Firsts { out: str }

impl csv.RowSink for Firsts {
    fn on_row(mut s: Firsts, data: [u8], _o: csv.Options, _row: csv.Row, fields: [csv.FieldSpan]) {
        s.out.push(std.text.from_utf8_lossy(fields[0].slice(data)))
        s.out.push(" ")
    }
}
```

```blood show
let f = Firsts { out: "" }
let _ = csv.scan_rows("ada,1\nlin,2\n", csv.Options.rfc4180(), mut f)?
std.sys.Stdio.write_out("${f.out}\n")?
```

<div class="ref-members" id="of-csv-RowSink">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="csv-RowSink-on_row" data-of="csv.RowSink"><a class="ref-name" href="#csv-RowSink-on_row">csv.RowSink.on_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L81" target="_blank" rel="noopener" title="csv.RowSink.on_row on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
fn csv.RowSink.on_row(mut s: Self, data: [u8], opts: Options, row: Row, fields: [FieldSpan])
```

</div>


## Structs

<div class="ref-item" id="csv-CountResult"><a class="ref-name" href="#csv-CountResult">csv.CountResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L62" target="_blank" rel="noopener" title="csv.CountResult on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub struct csv.CountResult { consumed: u64, rows: u64, line: u64 }
```

Prefix record count returned by `count_rows_prefix` for chunked streaming counters.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let data = "a,b\n1,2\n3,"
let r = csv.count_rows_prefix(data, 0, 1, csv.Options.rfc4180(), false)?
std.sys.Stdio.write_out("$r\n")?
std.sys.Stdio.write_out("safe to cut at byte ${r.consumed}\n")?
```

<div class="ref-item" id="csv-Cursor"><a class="ref-name" href="#csv-Cursor">csv.Cursor</a><a class="ref-of" href="#of-csv-Cursor">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L269" target="_blank" rel="noopener" title="csv.Cursor on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub struct csv.Cursor { at: u64, line: u64, quote: u8, .. }
```

Reusable cursor caching the current 64-byte structural block and growable unescape scratch
across rows of one buffer. Mutating `at`, switching delimiter/quote, or passing a shorter slice
invalidates the block cache safely.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let data = "name,age\nAda,36\nLin,85\n"
let opts = csv.Options.rfc4180()
let cur = csv.Cursor.new(0, 1)
let rec = csv.OwnedRecord.new()
while cur.next_record(data, opts, mut rec)? is .Some(row) {
    std.sys.Stdio.write_out("line ${row.line - 1}: ${std.text.from_utf8_lossy(rec.field(0))}\n")?
}
```

<div class="ref-members" id="of-csv-Cursor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="csv-Cursor-new" data-of="csv.Cursor"><a class="ref-name" href="#csv-Cursor-new">csv.Cursor.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L283" target="_blank" rel="noopener" title="csv.Cursor.new on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.Cursor.new(at: u64, line: u64) -> Cursor
```

Start a cursor at byte offset `at` (typically `0`) and 1-based `line` (typically `1`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let data = "\u{FEFF}id\n7\n"
// Start after the byte order mark, on line 1.
let cur = csv.Cursor.new(csv.bom_len(data), 1)
std.sys.Stdio.write_out("starts at byte ${cur.at}, line ${cur.line}\n")?
```

<div class="ref-item" id="csv-Cursor-next_record" data-of="csv.Cursor"><a class="ref-name" href="#csv-Cursor-next_record">csv.Cursor.next_record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L518" target="_blank" rel="noopener" title="csv.Cursor.next_record on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.Cursor.next_record(mut c: Cursor, data: [u8], opts: Options, mut rec: OwnedRecord) -> Option<Row> fails { Error }
```

Parse the next record from `c.at` into an owned `OwnedRecord`, reusing the cursor's cached
64-byte structural block. `.None` at EOF; on error `c` is left untouched.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let data = "x,\"say \"\"hi\"\"\"\n"
let cur = csv.Cursor.new(0, 1)
let rec = csv.OwnedRecord.new()
if cur.next_record(data, csv.Options.rfc4180(), mut rec)? is .Some(row) {
    std.sys.Stdio.write_out("${row.fields} fields, second is ${std.text.from_utf8_lossy(rec.field(1))}\n")?
}
```

<div class="ref-item" id="csv-Cursor-next_row" data-of="csv.Cursor"><a class="ref-name" href="#csv-Cursor-next_row">csv.Cursor.next_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L504" target="_blank" rel="noopener" title="csv.Cursor.next_row on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.Cursor.next_row(mut c: Cursor, data: [u8], opts: Options, mut spans: Vec<FieldSpan>) -> Option<Row> fails { Error }
```

Parse the next record from `c.at` into `spans` (cleared first), reusing `c`'s cached 64-byte
structural block across rows. `.None` at EOF; on error `c` is left untouched.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let data = "a,b,c\n"
let cur = csv.Cursor.new(0, 1)
let spans: Vec<csv.FieldSpan> = []
if cur.next_row(data, csv.Options.rfc4180(), mut spans)? is .Some(_) {
    for sp in spans { std.sys.Stdio.write_out("${sp.start}..${sp.end} ")? }
    std.sys.Stdio.write_out("\n")?
}
```

<div class="ref-item" id="csv-Cursor-scan_row" data-of="csv.Cursor"><a class="ref-name" href="#csv-Cursor-scan_row">csv.Cursor.scan_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L374" target="_blank" rel="noopener" title="csv.Cursor.scan_row on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.Cursor.scan_row<S: FieldSink>(mut c: Cursor, data: [u8], o: Options, mut sink: S) -> Option<Row> fails { Error }
```

Scan one record from `c.at` into `sink`, reusing `c`'s cached 64-byte structural block and
growable unescape scratch buffer with zero per-field heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let data = "1,2,3\n4,5,6\n"
let cur = csv.Cursor.new(0, 1)
let spans: Vec<csv.FieldSpan> = []
let row = cur.scan_row(data, csv.Options.rfc4180(), mut spans)?
std.sys.Stdio.write_out("$row, ${spans.len()} spans\n")?
```

</div>

<div class="ref-item" id="csv-FieldSpan"><a class="ref-name" href="#csv-FieldSpan">csv.FieldSpan</a><a class="ref-of" href="#of-csv-FieldSpan">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L9" target="_blank" rel="noopener" title="csv.FieldSpan on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub struct csv.FieldSpan { start: u64, end: u64, quoting: Quoting }
```

One field of a record as byte bounds into `data`; quoted spans exclude their outer quote bytes.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let data = "plain,\"quoted\"\n"
let spans: Vec<csv.FieldSpan> = []
let _ = csv.parse_row(data, 0, csv.Options.rfc4180(), 1, mut spans)?
for sp in spans { std.sys.Stdio.write_out("$sp\n")? }
```

<div class="ref-members" id="of-csv-FieldSpan">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="csv-FieldSpan-slice" data-of="csv.FieldSpan"><a class="ref-name" href="#csv-FieldSpan-slice">csv.FieldSpan.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L15" target="_blank" rel="noopener" title="csv.FieldSpan.slice on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.FieldSpan.slice(sp: FieldSpan, data: [u8]) -> [u8]
```

Borrow the raw slice of `data` bounded by `sp` (`data[sp.start..sp.end]`, safely clamped to
empty if out of range, zero traps). For `Quoting.Escaped`, pass the span to `unescape_into`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let data = "plain,\"quoted\"\n"
let spans: Vec<csv.FieldSpan> = []
let _ = csv.parse_row(data, 0, csv.Options.rfc4180(), 1, mut spans)?
std.sys.Stdio.write_out("${std.text.from_utf8_lossy(spans[1].slice(data))}\n")?
```

</div>

<div class="ref-item" id="csv-NoopSink"><a class="ref-name" href="#csv-NoopSink">csv.NoopSink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L86" target="_blank" rel="noopener" title="csv.NoopSink on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub struct csv.NoopSink
```

Sink discarding field spans while validating syntax and counting records and lines.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
// NoopSink checks syntax and counts without keeping any field.
let s = csv.NoopSink {}
let stats = csv.scan_all("a,b\n1,2\n", csv.Options.rfc4180(), mut s)?
std.sys.Stdio.write_out("$stats\n")?
```

<div class="ref-item" id="csv-Options"><a class="ref-name" href="#csv-Options">csv.Options</a><a class="ref-of" href="#of-csv-Options">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L23" target="_blank" rel="noopener" title="csv.Options on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub struct csv.Options { delimiter: u8, quote: u8, strict_quotes: bool, max_field_bytes: u64, max_fields_per_row: u64, track_lines: bool }
```

Record syntax and explicit overflow-proof bounds. `delimiter` and `quote` must differ from each
other and from `\n` and `\r`; `strict_quotes` rejects bare quotes inside unquoted fields and
text after a closing quote.

- `track_lines: bool`: Track exact 1-based line numbers on every `Row` and `ScanStats` (default `true`). When `false`, whole-buffer/cursor/row-visitor hot loops skip newline counting (`Row.line` and `ScanStats.line` are `0`), while errors still compute exact 1-based lines lazily; `StreamReader` always tracks exact stream lines across compacted chunks.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let semi = csv.Options { delimiter: ';', strict_quotes: true }
std.sys.Stdio.write_out("${csv.count_rows("a;b\n1;2\n", semi)?} rows\n")?
std.sys.Stdio.write_out("delimiter byte ${semi.delimiter}, quote byte ${semi.quote}\n")?
```

<div class="ref-members" id="of-csv-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="csv-Options-rfc4180" data-of="csv.Options"><a class="ref-name" href="#csv-Options-rfc4180">csv.Options.rfc4180</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L37" target="_blank" rel="noopener" title="csv.Options.rfc4180 on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.Options.rfc4180() -> Options
```

RFC 4180: comma, `"`, 16 MiB fields, 65,536 fields a row.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let o = csv.Options.rfc4180()
std.sys.Stdio.write_out("$o\n")?
```

<div class="ref-item" id="csv-Options-tsv" data-of="csv.Options"><a class="ref-name" href="#csv-Options-tsv">csv.Options.tsv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L40" target="_blank" rel="noopener" title="csv.Options.tsv on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.Options.tsv() -> Options
```

Tab-separated: tab, `"`, the same caps.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let o = csv.Options.tsv()
std.sys.Stdio.write_out("${csv.count_rows("a\tb\n1\t2\n", o)?} rows, tab is ${o.delimiter}\n")?
```

</div>

<div class="ref-item" id="csv-OwnedRecord"><a class="ref-name" href="#csv-OwnedRecord">csv.OwnedRecord</a><a class="ref-of" href="#of-csv-OwnedRecord">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L113" target="_blank" rel="noopener" title="csv.OwnedRecord on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub struct csv.OwnedRecord { buf: std.Vec<u8>, .. }
```

One record's field bytes owned in a single reused buffer: `field(i)` is field `i` with `""`
collapsed, `raw()` the row run the fields were copied from, and `byte_len()` their total.

Reused across rows, an owned read allocates only when a wider row or more fields arrive:
quoted fields cost one tail copy of the row's byte run plus one bounds pair per field (never a
copy per field), and only a field carrying `""` is rewritten, straight from the parse buffer
into this record's tail. Bounds pairs are plain stores into a fixed-length table.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let rec = csv.OwnedRecord.new()
let _ = csv.parse_record("one,\"t,wo\",three\n", 0, csv.Options.rfc4180(), 1, mut rec)?
for i in 0..rec.len() {
    std.sys.Stdio.write_out("$i: ${std.text.from_utf8_lossy(rec.field(i))}\n")?
}
```

<div class="ref-members" id="of-csv-OwnedRecord">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="csv-OwnedRecord-byte_len" data-of="csv.OwnedRecord"><a class="ref-name" href="#csv-OwnedRecord-byte_len">csv.OwnedRecord.byte_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L151" target="_blank" rel="noopener" title="csv.OwnedRecord.byte_len on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.OwnedRecord.byte_len(r: OwnedRecord) -> u64
```

The record's total field bytes, `""` already collapsed.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let rec = csv.OwnedRecord.new()
let _ = csv.parse_record("ab,\"c\"\"d\"\n", 0, csv.Options.rfc4180(), 1, mut rec)?
std.sys.Stdio.write_out("${rec.byte_len()} decoded bytes\n")?
```

<div class="ref-item" id="csv-OwnedRecord-clear" data-of="csv.OwnedRecord"><a class="ref-name" href="#csv-OwnedRecord-clear">csv.OwnedRecord.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L170" target="_blank" rel="noopener" title="csv.OwnedRecord.clear on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.OwnedRecord.clear(mut r: OwnedRecord)
```

Drop every field, keeping the buffer and its bounds table for the next record.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let rec = csv.OwnedRecord.new()
let _ = csv.parse_record("a,b\n", 0, csv.Options.rfc4180(), 1, mut rec)?
rec.clear()
std.sys.Stdio.write_out("empty after clear: ${rec.is_empty()}\n")?
```

<div class="ref-item" id="csv-OwnedRecord-field" data-of="csv.OwnedRecord"><a class="ref-name" href="#csv-OwnedRecord-field">csv.OwnedRecord.field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L162" target="_blank" rel="noopener" title="csv.OwnedRecord.field on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.OwnedRecord.field(r: OwnedRecord, i: u64) -> [u8]
```

Field `i` as owned bytes, `""` collapsed, or empty past the last field.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let rec = csv.OwnedRecord.new()
let _ = csv.parse_record("x,,z\n", 0, csv.Options.rfc4180(), 1, mut rec)?
std.sys.Stdio.write_out("[${std.text.from_utf8_lossy(rec.field(1))}] [${std.text.from_utf8_lossy(rec.field(2))}]\n")?
```

<div class="ref-item" id="csv-OwnedRecord-is_empty" data-of="csv.OwnedRecord"><a class="ref-name" href="#csv-OwnedRecord-is_empty">csv.OwnedRecord.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L147" target="_blank" rel="noopener" title="csv.OwnedRecord.is_empty on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.OwnedRecord.is_empty(r: OwnedRecord) -> bool
```

Whether the record holds no field at all (a blank line is one such record).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let rec = csv.OwnedRecord.new()
std.sys.Stdio.write_out("new record empty: ${rec.is_empty()}\n")?
```

<div class="ref-item" id="csv-OwnedRecord-len" data-of="csv.OwnedRecord"><a class="ref-name" href="#csv-OwnedRecord-len">csv.OwnedRecord.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L143" target="_blank" rel="noopener" title="csv.OwnedRecord.len on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.OwnedRecord.len(r: OwnedRecord) -> u64
```

How many fields the record holds.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let rec = csv.OwnedRecord.new()
let _ = csv.parse_record("a,b,c,d\n", 0, csv.Options.rfc4180(), 1, mut rec)?
std.sys.Stdio.write_out("${rec.len()} fields\n")?
```

<div class="ref-item" id="csv-OwnedRecord-new" data-of="csv.OwnedRecord"><a class="ref-name" href="#csv-OwnedRecord-new">csv.OwnedRecord.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L126" target="_blank" rel="noopener" title="csv.OwnedRecord.new on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.OwnedRecord.new() -> OwnedRecord
```

An empty record; the first `for_each_record` or `Cursor.next_record` sizes it to the row.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let rec = csv.OwnedRecord.new()
std.sys.Stdio.write_out("${rec.len()} fields\n")?
```

<div class="ref-item" id="csv-OwnedRecord-raw" data-of="csv.OwnedRecord"><a class="ref-name" href="#csv-OwnedRecord-raw">csv.OwnedRecord.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L157" target="_blank" rel="noopener" title="csv.OwnedRecord.raw on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.OwnedRecord.raw(r: OwnedRecord) -> [u8]
```

The row's contiguous byte run as copied from the parse buffer (delimiters, outer quotes, and
any still-doubled `""` included). Decoded copies of escaped fields live in the buffer's tail;
read decoded fields through `OwnedRecord.field`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let rec = csv.OwnedRecord.new()
let _ = csv.parse_record("a,\"b\"\r\n", 0, csv.Options.rfc4180(), 1, mut rec)?
std.sys.Stdio.write_out("raw: ${std.text.from_utf8_lossy(rec.raw())}\n")?
```

<div class="ref-item" id="csv-OwnedRecord-with_capacity" data-of="csv.OwnedRecord"><a class="ref-name" href="#csv-OwnedRecord-with_capacity">csv.OwnedRecord.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L134" target="_blank" rel="noopener" title="csv.OwnedRecord.with_capacity on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.OwnedRecord.with_capacity(bytes: u64) -> OwnedRecord
```

An empty record with room for one record of roughly `bytes` field bytes.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let rec = csv.OwnedRecord.with_capacity(4096)
let _ = csv.parse_record("big,row\n", 0, csv.Options.rfc4180(), 1, mut rec)?
std.sys.Stdio.write_out("${rec.len()} fields\n")?
```

</div>

<div class="ref-item" id="csv-Row"><a class="ref-name" href="#csv-Row">csv.Row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L54" target="_blank" rel="noopener" title="csv.Row on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub struct csv.Row { next: u64, fields: u64, line: u64 }
```

One parsed record: next byte offset, field count, and 1-based line of the next record.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let rec = csv.OwnedRecord.new()
if csv.parse_record("a,b\nc,d\n", 0, csv.Options.rfc4180(), 1, mut rec)? is .Some(row) {
    std.sys.Stdio.write_out("$row\n")?
}
```

<div class="ref-item" id="csv-ScanStats"><a class="ref-name" href="#csv-ScanStats">csv.ScanStats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L58" target="_blank" rel="noopener" title="csv.ScanStats on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub struct csv.ScanStats { rows: u64, fields: u64, line: u64 }
```

Whole-buffer totals from `scan_all`: records, fields, and 1-based line after the last record.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let s = csv.NoopSink {}
let st = csv.scan_all("a,b\n1,2\n3,4", csv.Options.rfc4180(), mut s)?
std.sys.Stdio.write_out("${st.rows} rows, ${st.fields} fields\n")?
```

<div class="ref-item" id="csv-StreamReader"><a class="ref-name" href="#csv-StreamReader">csv.StreamReader</a><a class="ref-of" href="#of-csv-StreamReader">19 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L18" target="_blank" rel="noopener" title="csv.StreamReader on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub struct csv.StreamReader { buf: std.Vec<u8>, .. }
```

Bounded-memory streaming CSV/TSV parser over arbitrary chunk boundaries.
Reuses the unified 64-byte SIMD structural scanner across chunks, retaining only the
incomplete trailing record (plus an amortized consumed prefix below `max(4 KiB, unread)`
across `StreamReader.feed` calls, or zero consumed prefix across `StreamReader.feed_sink`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let rec = csv.OwnedRecord.new()
for chunk in ["name,no", "te\nAda,\"hi", " there\"\n"] {
    r.feed(chunk)
    while r.next_record(mut rec)? is .Row { .. } {
        std.sys.Stdio.write_out("${std.text.from_utf8_lossy(rec.field(1))}\n")?
    }
}
```

<div class="ref-members" id="of-csv-StreamReader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="csv-StreamReader-buffer" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-buffer">csv.StreamReader.buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L61" target="_blank" rel="noopener" title="csv.StreamReader.buffer on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.buffer(r: StreamReader) -> [u8]
```

Currently buffered bytes; `FieldSpan`s from `StreamReader.next_row` index this slice until
the next `StreamReader.feed` or `StreamReader.drain_sink` call.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
r.feed("a,b\nc,")
std.sys.Stdio.write_out("buffered: ${std.text.from_utf8_lossy(r.buffer())}\n")?
```

<div class="ref-item" id="csv-StreamReader-buffered_bytes" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-buffered_bytes">csv.StreamReader.buffered_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L79" target="_blank" rel="noopener" title="csv.StreamReader.buffered_bytes on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.buffered_bytes(r: StreamReader) -> u64
```

Unconsumed bytes currently held in the internal carry buffer.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
r.feed("a,b\nc,")
std.sys.Stdio.write_out("${r.buffered_bytes()} bytes waiting\n")?
```

<div class="ref-item" id="csv-StreamReader-consumed_bytes" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-consumed_bytes">csv.StreamReader.consumed_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L73" target="_blank" rel="noopener" title="csv.StreamReader.consumed_bytes on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.consumed_bytes(r: StreamReader) -> u64
```

Total stream bytes consumed across completed records so far.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let rec = csv.OwnedRecord.new()
r.feed("a,b\nc,d\n")
let _ = r.next_record(mut rec)?
std.sys.Stdio.write_out("${r.consumed_bytes()} bytes consumed\n")?
```

<div class="ref-item" id="csv-StreamReader-drain_sink" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-drain_sink">csv.StreamReader.drain_sink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L294" target="_blank" rel="noopener" title="csv.StreamReader.drain_sink on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.drain_sink<S: FieldSink>(mut r: StreamReader, mut sink: S) -> ScanStats fails { Error }
```

Drain every complete record currently buffered in `r` into `sink` using the unified linear
64-byte SIMD scanner, compacting consumed bytes.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
r.feed("a,b\n1,2\n")
let s = csv.NoopSink {}
std.sys.Stdio.write_out("${r.drain_sink(mut s)?}\n")?
```

<div class="ref-item" id="csv-StreamReader-feed" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-feed">csv.StreamReader.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L129" target="_blank" rel="noopener" title="csv.StreamReader.feed on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.feed(mut r: StreamReader, chunk: [u8])
```

Append `chunk` into the reader's buffer, compacting already-consumed bytes once fully consumed
(`at >= n`) or once at least half the buffer (and at least 4 KiB) has been consumed so
compaction across interleaved `feed`/`next_row` calls stays amortized `O(n)` while leaving the
retained consumed prefix at the start of `StreamReader.buffer` below `max(4 KiB, unread)` at
each `feed`. Any `Row` spans taken from `StreamReader.buffer` before this call are invalidated.
Calls after `StreamReader.finish` are ignored so `Eof` stays final.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let rec = csv.OwnedRecord.new()
r.feed("half,a ro")
std.sys.Stdio.write_out("${r.next_record(mut rec)?}\n")?
r.feed("w\n")
std.sys.Stdio.write_out("${r.next_record(mut rec)?}\n")?
```

<div class="ref-item" id="csv-StreamReader-feed_count" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-feed_count">csv.StreamReader.feed_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L326" target="_blank" rel="noopener" title="csv.StreamReader.feed_count on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.feed_count(mut r: StreamReader, chunk: [u8]) -> u64 fails { Error }
```

Count complete records, using the block counter on fresh input and the same incremental
probe as feed_sink for straddling rows. Finish with finish_count to include the final row.
After `StreamReader.finish`, `chunk` is ignored and only already-buffered bytes are counted.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let n = r.feed_count("a\nb\nc")? + r.finish_count()?
std.sys.Stdio.write_out("$n rows\n")?
```

<div class="ref-item" id="csv-StreamReader-feed_projected" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-feed_projected">csv.StreamReader.feed_projected</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L996" target="_blank" rel="noopener" title="csv.StreamReader.feed_projected on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.feed_projected<S: QuotedSink + PlainSink + FieldSink>(mut r: StreamReader, chunk: [u8], mut sink: S) -> ScanStats fails { Error }
```

Like `StreamReader.feed_sink`, but routes quote-free LF batches through `PlainSink` and
quoted LF batches through `QuotedSink` (zero span buffering, skipping unselected columns),
falling back to the regular parser on declined fast paths, CR, split rows, or errors.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv" data-top>Example</p>

```blood show
// Collects the first column. The plain and quoted fast paths and the
// ordinary field callbacks all feed the same output.
struct FirstCol { out: str, col: u64, mark: u64 }

impl csv.FieldSink for FirstCol {
    fn unescape(_s: FirstCol) -> bool { true }
    fn on_field(mut s: FirstCol, field: [u8], _o: csv.Options, _sp: csv.FieldSpan) {
        if s.col == 0 { s.out.push(std.text.from_utf8_lossy(field)) }
        s.col = s.col + 1
    }
    fn on_row(mut s: FirstCol, _row: csv.Row) { s.out.push("\n"); s.col = 0; s.mark = s.out.len() }
}

impl csv.PlainSink for FirstCol {
    fn accepts(_s: FirstCol) -> bool { true }
    fn next_column(s: FirstCol) -> Option<u64> { if s.col == 0 { .Some(0) } else { .None } }
    fn on_plain_field(mut s: FirstCol, field: [u8]) { s.out.push(std.text.from_utf8_lossy(field)); s.col = 1 }
    fn on_plain_row(mut s: FirstCol, _raw: [u8], _row: csv.Row) { s.out.push("\n"); s.col = 0; s.mark = s.out.len() }
}

impl csv.QuotedSink for FirstCol {
    fn accepts_quoted(_s: FirstCol) -> bool { true }
    fn next_quoted_col(s: FirstCol) -> Option<u64> { if s.col == 0 { .Some(0) } else { .None } }
    fn on_quoted_field(mut s: FirstCol, field: [u8], _sp: csv.FieldSpan, _nq: bool) { s.out.push(std.text.from_utf8_lossy(field)); s.col = 1 }
    fn on_quoted_row(mut s: FirstCol, _raw: [u8], _q: bool, _row: csv.Row) { s.out.push("\n"); s.col = 0; s.mark = s.out.len() }
    fn rollback_row(mut s: FirstCol) { s.out = s.out[0..s.mark].clone(); s.col = 0 }
}
```

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let s = FirstCol { out: "", col: 0, mark: 0 }
let st = r.feed_projected("id,v\n1,a\n\"2\",b\n", mut s)?
std.sys.Stdio.write_out("${st.rows} rows:\n${s.out}")?
```

<div class="ref-item" id="csv-StreamReader-feed_sink" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-feed_sink">csv.StreamReader.feed_sink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L319" target="_blank" rel="noopener" title="csv.StreamReader.feed_sink on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.feed_sink<S: FieldSink>(mut r: StreamReader, chunk: [u8], mut sink: S) -> ScanStats fails { Error }
```

Stream `chunk` directly into `sink` via the unified linear 64-byte SIMD scanner with zero-copy
on full chunks (carrying only the incomplete trailing record across boundaries). After
`StreamReader.finish`, `chunk` is ignored and only already-buffered bytes are drained.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let spans: Vec<csv.FieldSpan> = []
let st = r.feed_sink("a,b\n1,2\n", mut spans)?
std.sys.Stdio.write_out("${st.rows} rows, ${spans.len()} spans\n")?
```

<div class="ref-item" id="csv-StreamReader-finish" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-finish">csv.StreamReader.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L138" target="_blank" rel="noopener" title="csv.StreamReader.finish on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.finish(mut r: StreamReader)
```

Mark end-of-stream so any trailing record without a final newline is finalized.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let rec = csv.OwnedRecord.new()
r.feed("no,newline")
std.sys.Stdio.write_out("before finish: ${r.next_record(mut rec)?}\n")?
r.finish()
std.sys.Stdio.write_out("after finish: ${r.next_record(mut rec)?}\n")?
```

<div class="ref-item" id="csv-StreamReader-finish_count" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-finish_count">csv.StreamReader.finish_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L332" target="_blank" rel="noopener" title="csv.StreamReader.finish_count on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.finish_count(mut r: StreamReader) -> u64 fails { Error }
```

Mark EOF and count any remaining trailing record.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let n = r.feed_count("a\nb")?
std.sys.Stdio.write_out("$n, then ${r.finish_count()?} more at EOF\n")?
```

<div class="ref-item" id="csv-StreamReader-finish_sink" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-finish_sink">csv.StreamReader.finish_sink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L544" target="_blank" rel="noopener" title="csv.StreamReader.finish_sink on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.finish_sink<S: FieldSink>(mut r: StreamReader, mut sink: S) -> ScanStats fails { Error }
```

Mark EOF and flush any remaining trailing record into `sink`. Earlier fields of a failing final
row may still be passed to `on_field` before the error is returned.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let s = csv.NoopSink {}
let a = r.feed_sink("a,b\n1,2", mut s)?
let b = r.finish_sink(mut s)?
std.sys.Stdio.write_out("${a.rows} rows, then ${b.rows} at EOF\n")?
```

<div class="ref-item" id="csv-StreamReader-is_finished" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-is_finished">csv.StreamReader.is_finished</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L86" target="_blank" rel="noopener" title="csv.StreamReader.is_finished on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.is_finished(r: StreamReader) -> bool
```

Whether `StreamReader.finish` / `StreamReader.finish_sink` has been called.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
std.sys.Stdio.write_out("${r.is_finished()}\n")?
r.finish()
std.sys.Stdio.write_out("${r.is_finished()}\n")?
```

<div class="ref-item" id="csv-StreamReader-line" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-line">csv.StreamReader.line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L67" target="_blank" rel="noopener" title="csv.StreamReader.line on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.line(r: StreamReader) -> u64
```

1-based line number of the next record to be parsed.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let rec = csv.OwnedRecord.new()
r.feed("a\n\"b\nc\"\nd\n")
while r.next_record(mut rec)? is .Row { .. } {
    std.sys.Stdio.write_out("next line ${r.line()}\n")?
}
```

<div class="ref-item" id="csv-StreamReader-new" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-new">csv.StreamReader.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L35" target="_blank" rel="noopener" title="csv.StreamReader.new on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.new(opts: Options) -> StreamReader
```

Create a new streaming CSV/TSV reader with default buffer sizing.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.tsv())
std.sys.Stdio.write_out("${r.buffered_bytes()} bytes buffered\n")?
```

<div class="ref-item" id="csv-StreamReader-next_record" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-next_record">csv.StreamReader.next_record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L599" target="_blank" rel="noopener" title="csv.StreamReader.next_record on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.next_record(mut r: StreamReader, mut rec: OwnedRecord) -> StreamStep fails { Error }
```

Pull one decoded record. Only a Row step replaces the previous record; its bytes
remain valid across feed calls, including a NeedMore followed by buffer compaction.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let rec = csv.OwnedRecord.new()
r.feed("k,v\n")
r.finish()
std.sys.Stdio.write_out("${r.next_record(mut rec)?}\n")?
std.sys.Stdio.write_out("${r.next_record(mut rec)?}\n")?
```

<div class="ref-item" id="csv-StreamReader-next_row" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-next_row">csv.StreamReader.next_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L214" target="_blank" rel="noopener" title="csv.StreamReader.next_row on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.next_row(mut r: StreamReader, mut spans: Vec<FieldSpan>) -> StreamStep fails { Error }
```

Pull the next complete record into `spans` (cleared first), reusing the cached 64-byte SIMD
structural block across rows in `StreamReader.buffer`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let spans: Vec<csv.FieldSpan> = []
r.feed("a,bb,ccc\n")
if r.next_row(mut spans)? is .Row { row } {
    std.sys.Stdio.write_out("${row.fields} fields, last ends at ${spans[2].end}\n")?
}
```

<div class="ref-item" id="csv-StreamReader-scan_row" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-scan_row">csv.StreamReader.scan_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L257" target="_blank" rel="noopener" title="csv.StreamReader.scan_row on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.scan_row<S: FieldSink>(mut r: StreamReader, mut sink: S) -> StreamStep fails { Error }
```

Pull the next complete record into `sink` with zero premature `on_field` callbacks on
incomplete trailing rows.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let s = csv.NoopSink {}
r.feed("1,2\n3,4\n")
std.sys.Stdio.write_out("${r.scan_row(mut s)?}\n")?
```

<div class="ref-item" id="csv-StreamReader-skip_comments" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-skip_comments">csv.StreamReader.skip_comments</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L231" target="_blank" rel="noopener" title="csv.StreamReader.skip_comments on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.skip_comments(mut r: StreamReader, marker: u8) -> bool
```

At a record boundary, skip physical lines starting with marker, treating quotes inside
comments as ordinary bytes. Call before each pull. False means feed more or finish:
even an unterminated comment retains at most a trailing CR for CRLF lookahead.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let rec = csv.OwnedRecord.new()
r.feed("# header comment\nx,1\n")
r.finish()
while r.skip_comments('#') && r.next_record(mut rec)? is .Row { .. } {
    std.sys.Stdio.write_out("${std.text.from_utf8_lossy(rec.raw())}\n")?
}
```

<div class="ref-item" id="csv-StreamReader-with_capacity" data-of="csv.StreamReader"><a class="ref-name" href="#csv-StreamReader-with_capacity">csv.StreamReader.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L40" target="_blank" rel="noopener" title="csv.StreamReader.with_capacity on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.StreamReader.with_capacity(opts: Options, cap: u64) -> StreamReader
```

Create a new streaming CSV/TSV reader with pre-reserved internal carry buffer capacity.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.with_capacity(csv.Options.rfc4180(), 1 << 16)
r.feed("a,b\n")
std.sys.Stdio.write_out("${r.buffered_bytes()} bytes buffered\n")?
```

</div>


## Enums

<div class="ref-item" id="csv-Error"><a class="ref-name" href="#csv-Error">csv.Error</a><a class="ref-of" href="#of-csv-Error">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L44" target="_blank" rel="noopener" title="csv.Error on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub enum csv.Error { UnclosedQuote { line: u64, offset: u64 }, BareQuote { line: u64, offset: u64 }, TrailingAfterQuote { line: u64, offset: u64 }, FieldTooLarge { line: u64, offset: u64 }, TooManyFields { line: u64, offset: u64 } }
```

A record the parser cannot read, with the 1-based line and byte offset the trouble starts at.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = try { csv.count_rows("a,\"open\n", csv.Options.rfc4180())? } catch { e => { std.sys.Stdio.write_out("$e\n")?; 0 } }
std.sys.Stdio.write_out("$r rows\n")?
```

<div class="ref-members" id="of-csv-Error">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="csv-Error-shifted" data-of="csv.Error"><a class="ref-name" href="#csv-Error-shifted">csv.Error.shifted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/grammar.blood#L59" target="_blank" rel="noopener" title="csv.Error.shifted on GitHub">pkg/csv/grammar.blood ↗</a></div>

```blood sig
pub fn csv.Error.shifted(e: Error, delta: u64) -> Error
```

Translate a relative parse error to the input's 1-based byte coordinates, saturating at
`std.u64.MAX`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
// Errors from a chunk report offsets in that chunk; shift them into the whole file.
let e = csv.Error.BareQuote { line: 3, offset: 10 }
std.sys.Stdio.write_out("${e.shifted(4096)}\n")?
```

</div>

<div class="ref-item" id="csv-Quoting"><a class="ref-name" href="#csv-Quoting">csv.Quoting</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L5" target="_blank" rel="noopener" title="csv.Quoting on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub enum csv.Quoting { Plain, Quoted, Escaped }
```

How a field's bytes sit in `data[start..end]`: raw, between quotes, or with `""` to collapse.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let spans: Vec<csv.FieldSpan> = []
let _ = csv.parse_row("a,\"b\",\"c\"\"d\"\n", 0, csv.Options.rfc4180(), 1, mut spans)?
for sp in spans { std.sys.Stdio.write_out("${sp.quoting}\n")? }
```

<div class="ref-item" id="csv-StreamStep"><a class="ref-name" href="#csv-StreamStep">csv.StreamStep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L8" target="_blank" rel="noopener" title="csv.StreamStep on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub enum csv.StreamStep { Row { row: Row }, NeedMore, Eof }
```

Result of pulling one record from `StreamReader.next_row` or `StreamReader.scan_row`.
`Row` delivers a complete record whose spans index `StreamReader.buffer` until the next
`StreamReader.feed`; `NeedMore` asks for more bytes via `StreamReader.feed` or
`StreamReader.finish`; `Eof` marks clean end of stream after `StreamReader.finish`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.StreamReader.new(csv.Options.rfc4180())
let rec = csv.OwnedRecord.new()
r.feed("a\nb")
std.sys.Stdio.write_out("${r.next_record(mut rec)?}\n")?
std.sys.Stdio.write_out("${r.next_record(mut rec)?}\n")?
r.finish()
let _ = r.next_record(mut rec)?
std.sys.Stdio.write_out("${r.next_record(mut rec)?}\n")?
```


## Functions

<div class="ref-item" id="csv-bom_len"><a class="ref-name" href="#csv-bom_len">csv.bom_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L1152" target="_blank" rel="noopener" title="csv.bom_len on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.bom_len(data: [u8]) -> u64
```

Leading UTF-8 BOM length: `3` for `EF BB BF`, else `0`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
std.sys.Stdio.write_out("${csv.bom_len("\u{FEFF}a,b")} and ${csv.bom_len("a,b")}\n")?
```

<div class="ref-item" id="csv-chunk_cut"><a class="ref-name" href="#csv-chunk_cut">csv.chunk_cut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood#L1030" target="_blank" rel="noopener" title="csv.chunk_cut on GitHub">pkg/csv/stream.blood ↗</a></div>

```blood sig
pub fn csv.chunk_cut(data: [u8]) -> u64
```

Prefer an LF near the end of a read, leaving at most half for the next
read. This is a hint, not a record boundary: the LF may be inside quotes.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let chunk = "a,b\nc,d\ne,"
let cut = csv.chunk_cut(chunk)
std.sys.Stdio.write_out("send ${cut} bytes now, keep ${chunk.len() - cut}\n")?
```

<div class="ref-item" id="csv-count_rows"><a class="ref-name" href="#csv-count_rows">csv.count_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/count.blood#L476" target="_blank" rel="noopener" title="csv.count_rows on GitHub">pkg/csv/count.blood ↗</a></div>

```blood sig
pub fn csv.count_rows(data: [u8], opts: Options) -> u64 fails { Error }
```

How many records `data` holds, with zero heap allocation. Quoted newlines are not records.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
std.sys.Stdio.write_out("${csv.count_rows("h\n1\n2\n\"3\n3\"\n", csv.Options.rfc4180())?} rows\n")?
```

<div class="ref-item" id="csv-count_rows_prefix"><a class="ref-name" href="#csv-count_rows_prefix">csv.count_rows_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/count.blood#L470" target="_blank" rel="noopener" title="csv.count_rows_prefix on GitHub">pkg/csv/count.blood ↗</a></div>

```blood sig
pub fn csv.count_rows_prefix(data: [u8], at: u64, line: u64, opts: Options, eof: bool) -> CountResult fails { Error }
```

Count complete records starting at `at` (1-based `line`) for chunked streaming counters.
When `eof` is `false`, stops at a safe row boundary before any potentially split trailing record.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let r = csv.count_rows_prefix("a\nb\nc", 0, 1, csv.Options.rfc4180(), false)?
std.sys.Stdio.write_out("${r.rows} complete rows, next line ${r.line}\n")?
```

<div class="ref-item" id="csv-fold_all"><a class="ref-name" href="#csv-fold_all">csv.fold_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L412" target="_blank" rel="noopener" title="csv.fold_all on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.fold_all<S: FieldSink>(data: [u8], o: Options, move sink_in: S) -> (ScanStats, S) fails { Error }
```

Fold every record of `data` through an owned `sink` by value: the owned-sink counterpart of
`scan_all`, driven by the same one `scan_core` pass. `o.track_lines` picks the compile-time
line policy, so the lazy pass carries no line counter at all.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let (st, s) = csv.fold_all("a,b\n1,2\n", csv.Options.rfc4180(), csv.NoopSink {})?
std.sys.Stdio.write_out("$st\n")?
```

<div class="ref-item" id="csv-fold_rows"><a class="ref-name" href="#csv-fold_rows">csv.fold_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L796" target="_blank" rel="noopener" title="csv.fold_rows on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.fold_rows<R: RowSink>(data: [u8], o: Options, move sink_in: R) -> (ScanStats, R) fails { Error }
```

Fold every record of `data` through an owned `RowSink` in a zero-allocation batched SIMD pass.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv" data-top>Example</p>

```blood show
struct Firsts { out: str }

impl csv.RowSink for Firsts {
    fn on_row(mut s: Firsts, data: [u8], _o: csv.Options, _row: csv.Row, fields: [csv.FieldSpan]) {
        s.out.push(std.text.from_utf8_lossy(fields[0].slice(data)))
        s.out.push(" ")
    }
}
```

```blood show
let (st, f) = csv.fold_rows("ada,1\nlin,2\n", csv.Options.rfc4180(), Firsts { out: "" })?
std.sys.Stdio.write_out("${st.rows} rows: ${f.out}\n")?
```

<div class="ref-item" id="csv-for_each_record"><a class="ref-name" href="#csv-for_each_record">csv.for_each_record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L836" target="_blank" rel="noopener" title="csv.for_each_record on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.for_each_record(data: [u8], opts: Options, visit: (Row, OwnedRecord) -> ()) fails { Error }
```

Visit every record of `data` as an owned `OwnedRecord` that one reused buffer backs: the
owned counterpart of `for_each_row`. Copies and unescapes each record into that buffer,
allocating on the first non-empty row and growing only when a wider row arrives.

`visit` may keep what it reads but not the record: the next record refills the same buffer.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let n: u64 = 0
csv.for_each_record("a,b\nc,d\n", csv.Options.rfc4180()) { _, rec => n = n + rec.len() }?
std.sys.Stdio.write_out("$n fields\n")?
```

<div class="ref-item" id="csv-for_each_row"><a class="ref-name" href="#csv-for_each_row">csv.for_each_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L810" target="_blank" rel="noopener" title="csv.for_each_row on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.for_each_row(data: [u8], opts: Options, visit: (Row, [FieldSpan]) -> ()) fails { Error }
```

Visit every record of `data` without heap allocation on normal rows (`> 256` batched fields spill once).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let n: u64 = 0
csv.for_each_row("a,b\nc,d,e\n", csv.Options.rfc4180()) { _, spans => n = n + spans.len() }?
std.sys.Stdio.write_out("$n fields\n")?
```

<div class="ref-item" id="csv-index_rows_prefix"><a class="ref-name" href="#csv-index_rows_prefix">csv.index_rows_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/count.blood#L442" target="_blank" rel="noopener" title="csv.index_rows_prefix on GitHub">pkg/csv/count.blood ↗</a></div>

```blood sig
pub fn csv.index_rows_prefix(data: [u8], start_at: u64, start_line: u64, o: Options, eof: bool, stride: u64, row_base: u64, abs_base: u64, mut offsets: Vec<u64>) -> CountResult fails { Error }
```

Record checkpoint byte offsets in `offsets` for every row `r` with `(row_base + r) % stride == 0`
using the 64-byte SIMD structural scanner (and quote-free newline popcount fast path).
When `eof` is `false`, stops cleanly before any potentially split trailing record. Returns
`CountResult { consumed: start_at, rows: 0, line: start_line }` (no progress) when
`stride == 0`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let offsets: Vec<u64> = []
let data = "r0\nr1\nr2\nr3\nr4\n"
let _ = csv.index_rows_prefix(data, 0, 1, csv.Options.rfc4180(), true, 2, 0, 0, mut offsets)?
std.sys.Stdio.write_out("every 2nd row starts at ${offsets}\n")?
```

<div class="ref-item" id="csv-needs_quotes"><a class="ref-name" href="#csv-needs_quotes">csv.needs_quotes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L1023" target="_blank" rel="noopener" title="csv.needs_quotes on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.needs_quotes(field: [u8], opts: Options) -> bool
```

Whether a field contains a delimiter, quote, or line break.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let o = csv.Options.rfc4180()
std.sys.Stdio.write_out("plain: ${csv.needs_quotes("plain", o)}\n")?
std.sys.Stdio.write_out("a,b: ${csv.needs_quotes("a,b", o)}\n")?
```

<div class="ref-item" id="csv-parse_record"><a class="ref-name" href="#csv-parse_record">csv.parse_record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L613" target="_blank" rel="noopener" title="csv.parse_record on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.parse_record(data: [u8], at: u64, opts: Options, line: u64, mut rec: OwnedRecord) -> Option<Row> fails { Error }
```

Parse one record starting at byte `at` into an owned `OwnedRecord`; `.None` at EOF.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let rec = csv.OwnedRecord.new()
let data = "a,b\nc,d\n"
if csv.parse_record(data, 4, csv.Options.rfc4180(), 2, mut rec)? is .Some(row) {
    std.sys.Stdio.write_out("${std.text.from_utf8_lossy(rec.raw())}, next byte ${row.next}\n")?
}
```

<div class="ref-item" id="csv-parse_row"><a class="ref-name" href="#csv-parse_row">csv.parse_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L512" target="_blank" rel="noopener" title="csv.parse_row on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.parse_row(data: [u8], at: u64, opts: Options, line: u64, mut spans: Vec<FieldSpan>) -> Option<Row> fails { Error }
```

Parse one record starting at byte `at` into `spans` (cleared first); `.None` at EOF.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let spans: Vec<csv.FieldSpan> = []
let row = csv.parse_row("x,y,z\n", 0, csv.Options.rfc4180(), 1, mut spans)?
std.sys.Stdio.write_out("$row\n")?
```

<div class="ref-item" id="csv-scan_all"><a class="ref-name" href="#csv-scan_all">csv.scan_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L484" target="_blank" rel="noopener" title="csv.scan_all on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.scan_all<S: FieldSink>(data: [u8], o: Options, mut sink: S) -> ScanStats fails { Error }
```

Scan every record of `data` into `sink` using linear 64-byte block streaming and reusable
growable unescape scratch.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let spans: Vec<csv.FieldSpan> = []
let st = csv.scan_all("a,b\n1,2\n", csv.Options.rfc4180(), mut spans)?
std.sys.Stdio.write_out("${st.rows} rows, ${spans.len()} spans\n")?
```

<div class="ref-item" id="csv-scan_rows"><a class="ref-name" href="#csv-scan_rows">csv.scan_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L773" target="_blank" rel="noopener" title="csv.scan_rows on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.scan_rows<R: RowSink>(data: [u8], o: Options, mut sink: R) -> ScanStats fails { Error }
```

Scan every record of `data` into `sink`, delivering each complete `Row` and its `[FieldSpan]`
slice from a reused stack batch buffer (zero heap allocations for normal rows).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv" data-top>Example</p>

```blood show
struct Firsts { out: str }

impl csv.RowSink for Firsts {
    fn on_row(mut s: Firsts, data: [u8], _o: csv.Options, _row: csv.Row, fields: [csv.FieldSpan]) {
        s.out.push(std.text.from_utf8_lossy(fields[0].slice(data)))
        s.out.push(" ")
    }
}
```

```blood show
let f = Firsts { out: "" }
let st = csv.scan_rows("ada,1\nlin,2\n", csv.Options.rfc4180(), mut f)?
std.sys.Stdio.write_out("$st\n${f.out}\n")?
```

<div class="ref-item" id="csv-unescape_into"><a class="ref-name" href="#csv-unescape_into">csv.unescape_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/escape.blood#L531" target="_blank" rel="noopener" title="csv.unescape_into on GitHub">pkg/csv/escape.blood ↗</a></div>

```blood sig
pub fn csv.unescape_into(data: [u8], opts: Options, start: u64, end: u64, mut out: std.bytes.Bytes)
```

Copy `data[start..end]` into `out`, collapsing each adjacent `opts.quote` pair to one byte
(clearing `out` when `start >= end` or `end > data.len`). Letting `need = end - start`, spans
with `need <= 63` and `data.len - start >= 128` resize `out` to 128 bytes when shorter (even
when `need < 16`) and try `try_unescape_short_paired`'s paired-quote `u8x64` path before
falling back to `unescape_to_slice` on lone/odd quotes. All other spans resize `out` to
`need + pad` (`64` for `>= 64 B`, `16` for `>= 16 B`, else `0`) when shorter and delegate to
`unescape_to_slice` (64-byte SIMD copy/skip for `>= 64 B`, 16-byte SIMD chunks for
`16..64 B`, or scalar for `< 16 B`). Always truncates `out` to the unescaped length.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let data = "\"say \"\"hi\"\"\"\n"
let spans: Vec<csv.FieldSpan> = []
let _ = csv.parse_row(data, 0, csv.Options.rfc4180(), 1, mut spans)?
let out = std.bytes.Bytes.new()
csv.unescape_into(data, csv.Options.rfc4180(), spans[0].start, spans[0].end, mut out)
std.sys.Stdio.write_out("${std.text.from_utf8_lossy(out.view_of())}\n")?
```

<div class="ref-item" id="csv-unescape_to_slice"><a class="ref-name" href="#csv-unescape_to_slice">csv.unescape_to_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/escape.blood#L245" target="_blank" rel="noopener" title="csv.unescape_to_slice on GitHub">pkg/csv/escape.blood ↗</a></div>

```blood sig
pub fn csv.unescape_to_slice(src: [u8], qch: u8, mut out: [u8]) -> u64
```

Unescape `src` directly into `out` (`out.len >= src.len`, ideally `>= src.len + 64`),
preserving lone unescaped quotes: tight scalar for `< 16 B`, branchless 16-byte SIMD `swizzle`
for `16..63 B`, and 64-byte single-pass SIMD `unescape_long` for `>= 64 B`. SIMD stores may
overwrite bytes in `out[n..]` past the returned length `n` (within `out`); when
`out.len < src.len`, output is silently truncated to fit `out`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let out: [u8; 16] = [0; 16]
let n = csv.unescape_to_slice("a\"\"b", '"', mut out)
std.sys.Stdio.write_out("${std.text.from_utf8_lossy(out[..n])}\n")?
```

<div class="ref-item" id="csv-write_field"><a class="ref-name" href="#csv-write_field">csv.write_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L1046" target="_blank" rel="noopener" title="csv.write_field on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.write_field(mut out: std.bytes.Bytes, field: [u8], opts: Options)
```

Append one decoded field. Copy runs between quotes in bulk.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let out = std.bytes.Bytes.new()
csv.write_field(mut out, "Lin, Grace", csv.Options.rfc4180())
std.sys.Stdio.write_out("${std.text.from_utf8_lossy(out.view_of())}\n")?
```

<div class="ref-item" id="csv-write_record"><a class="ref-name" href="#csv-write_record">csv.write_record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L1111" target="_blank" rel="noopener" title="csv.write_record on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.write_record(mut out: std.bytes.Bytes, rec: OwnedRecord, opts: Options)
```

Append a decoded record and LF. The output dialect may differ from the input.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let rec = csv.OwnedRecord.new()
let _ = csv.parse_record("a,\"b c\"\n", 0, csv.Options.rfc4180(), 1, mut rec)?
let out = std.bytes.Bytes.new()
csv.write_record(mut out, rec, csv.Options.tsv())
std.sys.Stdio.write_out("${std.text.from_utf8_lossy(out.view_of())}")?
```

<div class="ref-item" id="csv-write_row"><a class="ref-name" href="#csv-write_row">csv.write_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L1073" target="_blank" rel="noopener" title="csv.write_row on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.write_row(mut out: std.bytes.Bytes, data: [u8], spans: [FieldSpan], opts: Options)
```

Append a borrowed row and LF. A single empty field emits two quotes, distinct from blank.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let data = "a,\"b,c\"\n"
let spans: Vec<csv.FieldSpan> = []
let _ = csv.parse_row(data, 0, csv.Options.rfc4180(), 1, mut spans)?
let out = std.bytes.Bytes.new()
csv.write_row(mut out, data, spans, csv.Options { delimiter: ';' })
std.sys.Stdio.write_out("${std.text.from_utf8_lossy(out.view_of())}")?
```

<div class="ref-item" id="csv-write_span"><a class="ref-name" href="#csv-write_span">csv.write_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood#L1053" target="_blank" rel="noopener" title="csv.write_span on GitHub">pkg/csv/csv.blood ↗</a></div>

```blood sig
pub fn csv.write_span(mut out: std.bytes.Bytes, data: [u8], span: FieldSpan, opts: Options)
```

Append a parsed span with the same quote byte. Escaped spans are already doubled.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow, csv.Error }" data-dep="csv">Example</p>

```blood show
let data = "x,\"y\"\n"
let spans: Vec<csv.FieldSpan> = []
let _ = csv.parse_row(data, 0, csv.Options.rfc4180(), 1, mut spans)?
let out = std.bytes.Bytes.new()
csv.write_span(mut out, data, spans[1], csv.Options.rfc4180())
std.sys.Stdio.write_out("${std.text.from_utf8_lossy(out.view_of())}\n")?
```


## Trait implementations

<p class="ref-impls"><code id="csv-BatchSpan_for_AllRows">BatchSpan for csv.AllRows</code> <code id="csv-BatchSpan_for_OneRow">BatchSpan for csv.OneRow</code> <code id="csv-BatchSpan_for_RowBatch">BatchSpan for csv.RowBatch</code> <code id="csv-Checkpoints_for_NoopSink">Checkpoints for csv.NoopSink</code> <code id="csv-Checkpoints_for_Vec_u64">Checkpoints for std.Vec&lt;u64></code> <code id="csv-CrMode_for_AnyCr">CrMode for csv.AnyCr</code> <code id="csv-CrMode_for_NoCr">CrMode for csv.NoCr</code> <code id="csv-Eq_for_CountResult">Eq for csv.CountResult</code> <code id="csv-Eq_for_Error">Eq for csv.Error</code> <code id="csv-Eq_for_FieldSpan">Eq for csv.FieldSpan</code> <code id="csv-Eq_for_Options">Eq for csv.Options</code> <code id="csv-Eq_for_Quoting">Eq for csv.Quoting</code> <code id="csv-Eq_for_Row">Eq for csv.Row</code> <code id="csv-Eq_for_ScanStats">Eq for csv.ScanStats</code> <code id="csv-Eq_for_StreamStep">Eq for csv.StreamStep</code> <code id="csv-FieldSink_for_BatchSink">FieldSink for csv.BatchSink</code> <code id="csv-FieldSink_for_NoopSink">FieldSink for csv.NoopSink</code> <code id="csv-FieldSink_for_StreamState">FieldSink for csv.StreamState</code> <code id="csv-FieldSink_for_Vec_FieldSpan">FieldSink for std.Vec&lt;FieldSpan></code> <code id="csv-LinePolicy_for_EagerLinePolicy">LinePolicy for csv.EagerLinePolicy</code> <code id="csv-LinePolicy_for_LazyLinePolicy">LinePolicy for csv.LazyLinePolicy</code> <code id="csv-Pending_for_NoopSink">Pending for csv.NoopSink</code> <code id="csv-Pending_for_StreamState">Pending for csv.StreamState</code> <code id="csv-Show_for_CountResult">Show for csv.CountResult</code> <code id="csv-Show_for_Error">Show for csv.Error</code> <code id="csv-Show_for_FieldSpan">Show for csv.FieldSpan</code> <code id="csv-Show_for_Options">Show for csv.Options</code> <code id="csv-Show_for_Quoting">Show for csv.Quoting</code> <code id="csv-Show_for_Row">Show for csv.Row</code> <code id="csv-Show_for_ScanStats">Show for csv.ScanStats</code> <code id="csv-Show_for_StreamStep">Show for csv.StreamStep</code></p>


## Files

| File | Items |
|---|---|
| [pkg/csv/count.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/count.blood) | 3 |
| [pkg/csv/csv.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/csv.blood) | 46 |
| [pkg/csv/escape.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/escape.blood) | 2 |
| [pkg/csv/grammar.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/grammar.blood) | 1 |
| [pkg/csv/mode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/mode.blood) | 0 |
| [pkg/csv/stream.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/csv/stream.blood) | 32 |
