# caliblood

A fast, pure-[Blood](https://github.com/anomalyco/blood) Calibre-compatible CLI toolkit for **EPUB** metadata, polishing, conversion, and **Calibre library (`metadata.db`)** management.

Zero external C libraries required for EPUB/ZIP/XML processing — compiles to a single **~880 KB** native executable.

## Features

- **`calibredb`** — Manage Calibre libraries (`metadata.db` via `sqlite3` CLI):
  - `list`, `search`, `show_metadata`, `set_metadata`, `add`, `remove`, `add_format`, `remove_format`, `backup_metadata`, `list_categories`, `custom_columns`, `saved_searches`, `check_library`, `export`, `embed_metadata`
  - Machine-readable JSON output via `--for-machine`
- **`meta` (`ebook-meta` parity)** — Read and write full OPF 2/3 metadata (`title`, `title-sort`, `authors`, `author-sort`, `series`, `index`, `tags`, `isbn`, `publisher`, `pubdate`, `language`, `comments`, `rating`), plus cover extraction (`--get-cover`) and replacement (`--cover`)
- **`polish` (`ebook-polish` parity)** — Upgrade EPUB 2 → 3 (`--upgrade-epub3`), smarten punctuation (`--smarten`), and strip unused archive files (`--remove-unused`)
- **`convert` (`ebook-convert` core)** — Convert `EPUB ↔ TXT / MD / HTML`, `KFX / AZW3 / MOBI → EPUB / TXT / MD / HTML`, and `CBZ → EPUB`
- **`mobi` (`AZW3/KF8` & `MOBI`)** — Pure-Blood PalmDOC LZ77 decompressor, PDB/MOBI/EXTH metadata & image extractor
- **`kfx`** — Pure-Blood Amazon Ion 1.0 binary decoder & KFX (`CONT`/`ENTY`) container reader with metadata, chapter splitting, TOC, and image/cover extraction
- **`chapter`** — Extract any chapter by spine index as plain text

## Benchmark (Release vs `ebook-rs` 0.23.1)

Measured on *Alice in Wonderland* EPUB3 (`956 KB`, `alice.txt` = `145,057 B`), 1 warmup + 5 timed runs:

| Metric | `caliblood` | `ebook-rs` | Ratio |
| --- | --- | --- | --- |
| Binary size | **900 KB** | 6.38 MB | **7.1× smaller** |
| `EPUB3 → TXT` (median) | **57.9 ms** | 262.1 ms | **4.5× faster** |
| `EPUB3 → MD` (median) | **72.7 ms** | 270.1 ms | **3.7× faster** |
| `EPUB3 → HTML` (median) | **57.4 ms** | 274.1 ms | **4.8× faster*** |
| `TXT → EPUB` (median) | **68.5 ms** | 163.5 ms | **2.4× faster** |
| `MD → EPUB` (median) | **67.8 ms** | 157.6 ms | **2.3× faster** |

*\*`ebook-rs` outputs a larger self-contained HTML file (1.07 MB vs 192 KB). Part of `caliblood`'s edge also reflects its focused feature set and lower startup overhead.*

## Build & Test

Requires **Blood 0.0.21+** and **LLVM 18+** (`clang`, `lld-link`, `LLVM-C.dll`). For `calibredb` commands, `sqlite3` must be on `PATH`.

```powershell
blood check
blood test
blood build --release -o caliblood.exe
```

## Quick Start

```powershell
# Inspect EPUB metadata & TOC
./caliblood.exe meta book.epub

# List your Calibre library
./caliblood.exe calibredb list --with-library "C:\Users\you\Calibre Library"

# Convert EPUB -> Markdown
./caliblood.exe convert book.epub book.md
```

See [API.md](API.md) for the ebook reader backend JSON API, [USAGE.md](USAGE.md) for the full command reference, and [CHANGELOG.md](CHANGELOG.md) for release notes.

## Project Structure

- `zip.blood` — ZIP reader/writer (STORE & DEFLATE via `std.compress.deflate` + CRC-32 verification)
- `xml.blood` — XML/XHTML parser, entity decoder, XML escaper, smart punctuation, HTML → text/Markdown
- `epub.blood` — EPUB 2/3 OPF metadata reader/writer, TOC (`nav.xhtml` & `toc.ncx`), cover handling, polish repackager
- `convert.blood` — `EPUB ↔ TXT / MD / HTML`, `KFX → EPUB / TXT / MD / HTML`, and `CBZ → EPUB`
- `kfx.blood` — Clean-room Amazon Ion 1.0 decoder, KFX `CONT`/`ENTY` parser, real `SYM_NAVIGATION_TOC` extraction, chapter grouping, and media/cover extraction
- `mobi.blood` — Pure-Blood PDB/PalmDOC LZ77/MOBI/EXTH parser for `.azw3` and `.mobi` with image extraction
- `calibredb.blood` — Calibre `metadata.db` CLI operations
- `main.blood` — Unified CLI entrypoint
