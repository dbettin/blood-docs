# bpdf

PDF to Markdown, text, metadata and search, for developers and AI agents. One 0.8 MB native binary, no
dependencies, written in pure [Blood](https://github.com/anomalyco/blood).

A 65-page manual becomes Markdown in **13.5 ms**, process startup included. `pypdf` takes 364 ms.

```console
$ bpdf md paper.pdf --pages 1-5      # Markdown: headings, paragraphs, lists, code blocks
$ bpdf text paper.pdf                # plain text, original line breaks, form feed between pages
$ bpdf info paper.pdf --json         # title, author, dates, page count, file size
$ bpdf search paper.pdf "job control" --json
$ bpdf mcp                           # MCP server on stdin/stdout
```

`--pages` takes `3`, `1-5`, `4-` or `1,3-5`. Exit status is 0 for success, 1 if the file can't be read and 2
for bad usage. A search with no matches is still a success.

## Build

You need Blood 0.0.23 and Clang 16 or later, on macOS 15+ (arm64) or Linux.

```sh
blood build --release        # writes ./bpdf
install -m 755 bpdf ~/.local/bin/
```

## Use it from an AI agent

`bpdf mcp` speaks the Model Context Protocol and offers four read-only tools: `pdf_info`, `pdf_to_markdown`,
`pdf_extract_text` and `pdf_search`.

**Claude Code**

```sh
claude mcp add bpdf -- /absolute/path/to/bpdf mcp
```

**Cursor** (`~/.cursor/mcp.json`), **Antigravity**, and anything else that takes an `mcpServers` block:

```json
{
  "mcpServers": {
    "bpdf": { "command": "/absolute/path/to/bpdf", "args": ["mcp"] }
  }
}
```

The server can read any PDF your user account can. It never writes files, and `package.blood` grants it no
network or process access.

## Benchmarks

![bpdf benchmarks vs pypdf and pdfplumber](docs/benchmarks.svg)

Wall-clock time of a fresh process, as a script or agent would start it. Medians on an Apple M5 with macOS
27.2.1, Python 3.14.9, pypdf 7.4.2 and pdfplumber 0.11.11. The first two files ship with macOS in
`/usr/share/doc/bash`.

| File | bpdf md | pypdf | pdfplumber |
|---|--:|--:|--:|
| `bash.pdf`, 65 pages, 592 KB | **13.5 ms** | 364 ms (27x) | 3,851 ms (285x) |
| `bashref.pdf`, 158 pages, 539 KB | **16.0 ms** | 841 ms (53x) | 5,465 ms (342x) |
| Merged manuals, 2,964 pages, 1 MB | **260 ms** | 13,355 ms (51x), one run | not run |

- **Startup:** 2.0 ms for `bpdf --version`, 10.6 ms for an empty Python script, 74 ms for Python with
  `import pypdf`.
- **Memory:** 5.9 MB peak on `bash.pdf`.
- **Binary:** 799,265 bytes, linked only to the system C library.

The Python tools extract plain text here, while bpdf also works out the Markdown structure. Reproduce it with:

```sh
uv run --no-project --with pypdf --with pdfplumber python bench/bench.py [file.pdf ...]
```

**Accuracy:** macOS also ships `bash.html`, the same manual as `bash.pdf`. Counting words of two or more letters
against it, bpdf scores F1 0.980, pypdf 0.924 and pdfplumber 0.906. The gap is mostly ligatures ("file",
"specified") and word spaces in that file's fonts. On a PDF printed by Chrome all three extract the same words.

## What it handles

- Cross-reference tables, cross-reference streams, object streams, hybrid files and incremental updates
- Damaged files: it rebuilds a broken cross-reference table by scanning, and keeps what it can of a damaged stream
- Flate, LZW, ASCII85, ASCIIHex and RunLength filters, with PNG and TIFF predictors
- ToUnicode CMaps, WinAnsi, MacRoman and Standard encodings, `/Differences`, and encodings found only inside
  embedded Type 1 and CFF fonts
- Form XObjects, rotated pages and inherited page attributes

## What it doesn't

- **Scanned pages:** there is no OCR, so an image-only page gives no text.
- **Encrypted files:** refused with a clear message, even when the password is empty.
- **Tables:** each row comes out as a line of text, not a Markdown table.
- **Reading order:** text comes out in the order the file draws it. That suits most columns, but not every layout.
- **Type0 fonts with no ToUnicode map:** these characters appear as `U+FFFD`, unless the encoding is itself Unicode.
- **Markdown structure is inferred** from font size, weight and spacing, because most PDFs don't record it. Expect
  the odd wrong heading. Words split at a line end are rejoined, so "string-valued" broken at its hyphen becomes
  "stringvalued". Bare page numbers are left out; use `bpdf text` to see everything.

## How it works

```
file ─► object ─► document ─► content ─► layout ─► reader ─► bpdf (CLI)
        syntax    xref,       operators, lines,    pages,    mcp  (JSON-RPC)
                  streams,    fonts,     Markdown  search,
                  page tree   positions            metadata
```

| File in `src/` | Job |
|---|---|
| `object.blood` | Lexer and parser for PDF objects |
| `filters.blood` | Stream filters and predictors; inflate comes from Blood's `std` |
| `document.blood` | Cross-references, repair, object streams, page tree |
| `encoding.blood`, `font.blood`, `cff.blood` | Character codes to Unicode, and glyph widths |
| `content.blood` | Runs content streams and records positioned text |
| `layout.blood` | Groups text into lines, paragraphs, headings, lists and code |
| `reader.blood`, `render.blood` | Page ranges, search, metadata, JSON |
| `mcp.blood`, `bpdf.blood` | MCP server and command line |

## Develop

```sh
blood test       # builds its own PDFs in memory: compressed, damaged, multi-page, and full MCP sessions
blood check
```

## License

[MIT](LICENSE)
