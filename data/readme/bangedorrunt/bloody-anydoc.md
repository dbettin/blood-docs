# bloody-anydoc

A pure-Blood port of [firecrawl/anydoc](https://github.com/firecrawl/anydoc)
v0.2.5 (MIT, pinned at `6feb6c2aedd69b97fa8af112ffeb187dcf79986e`): a fast
library that converts documents (Word, PowerPoint, Excel, OpenDocument, RTF,
EPUB, CSV, PDF) into GitHub-Flavored Markdown.

**Scope (user directive):** the core Rust library only — format detection,
`to_markdown` / `to_markdown_bytes` / `to_document`, `ConvertError`, the
document model, the Markdown renderer, the package layer, and the format
parsers. The Node.js, Python, and WebAssembly bindings are **not** ported, and
there are no hosted OCR or network options (the Rust crate has none). A
minimal CLI entry exists only to build and run differential tests.

**Status: Phase 3 complete.** Phase 0 shipped the scaffold,
error/model/render/package/detect, CSV, EPUB, and a PDF seam. Phase 1 added
the modern ZIP+XML formats — DOCX/DOCM, ODT/ODS/ODP, PPTX/PPTM/PPSX/PPSM, and
XLSX/XLSM. Phase 2 added the legacy formats — binary Word 97-2003 (`.doc`),
binary PowerPoint (`.ppt`/`.pps`/`.pot`), OLE/BIFF `.xls`, binary `.xlsb`,
and RTF — plus the shared legacy layer they need: a pure-Blood OLE2/CFB
compound-file reader (header, FAT/DIFAT, directory tree, mini stream),
checked little-endian readers, OfficeArt blip extraction, and
WHATWG/encoding_rs-compatible code-page tables shared by DOC, RTF, and XLS.
Phase 3 swaps the PDF seam to the pure-Blood **pdf-inspector** port
(`bangedorrunt/bloody-pdf-inspector`, package `pdf_inspector`, Git dep pinned
in `package.blood`/`package.lock`): PDF conversion now emits pdf-inspector
Markdown (headings, tables, lists, reading order, bidi) instead of plain
extracted text, and maps `/Encrypt` to `Encrypted`, scanned/image-only pages
to `NeedsOcr` with page numbers, and malformed/unsupported inputs as the
reference does. Every format is wired into
`to_markdown`/`to_markdown_bytes`/`to_document` and format detection;
snapshot tests cover every fixture, the gated differential harness compares
them against the Rust reference binary, and `pkg/verify` models cover the
CFB FAT/directory walk, the PPT record stream, the XLS BIFF record stream,
the RTF lexer/group state machine, and the PDF seam protocol. Phase 4 closed
the CHIE-43 parity review: XML numeric-entity overflow safety, lenient
ZIP/package recovery, CSV limits removed, XML/ODF/RTF/XLS/CFB parity fixes,
and test parity with the reference suite (robustness sweep, header collision
across CSV/XLSX/ODS, all 8 abuse fixtures, and the missing direct unit
tests).

## Requirements

- Blood 0.0.21 (`export PATH="$HOME/.blood/bin:$PATH"`).
- Built-in Blood packages resolved from the package registry: `zip`, `csv`,
  `verify`, and `pdf` (transitive via `pdf_inspector`; declared in
  `package.blood`/`package.lock`, cached under `.blood/pkgs/`).
- Git dependency `pdf_inspector` from
  `https://github.com/bangedorrunt/bloody-pdf-inspector.git`, pinned to
  `e561bb0961b1288fba9d62fe74cb24be3ef8f678` (Blood pdf-inspector main at
  `e561bb0`, including the URL boundary fix `c900117` and the `cluster_rects`
  fix `e561bb0`; hash `blake3:96a2ed0a…`). It depends on `pkg/pdf`; the
  anydoc seam grants it `.Fs` for its file entry points.
- The Rust reference source is vendored under `reference/anydoc/` at the
  pinned commit (`reference/anydoc/PINNED_COMMIT`) for fixtures, snapshots,
  and differential comparison. It is not built by the Blood gates.

## Build, test, lint

```bash
export PATH="$HOME/.blood/bin:$PATH"

blood check              # type/ownership/effect check
blood test               # 576 tests (unit, fixture snapshot, property, verify model, robustness)
blood lint src cli/src   # 0 warnings (advice only)
blood build              # builds ./anydoc
./anydoc reference/anydoc/tests/fixtures/csv/sheet.csv

# Optimized release build: full LTO, or PGO + full LTO with PGO=1
scripts/build-release.sh
PGO=1 scripts/build-release.sh
```

Gated differential test against the Rust reference binary:

```bash
# Build the release reference example from a full firecrawl/anydoc checkout:
#   cargo build --release --example convert
ANYDOC_DIFF=1 ANYDOC_REF_BIN=/path/to/anydoc/target/release/examples/convert \
  scripts/diff.sh
```

## Benchmarks

`scripts/bench.py` compares release builds of Blood `./anydoc` and the Rust
reference `examples/convert` on the same machine: interleaved runs, multiple
samples, median reported. It covers every fixture (per-format and total), the
biggest corpus files, generated large fixtures (`scripts/gen_bench_fixtures.py`),
repeated conversions, CLI startup, and `--assets`, and checks output parity for
every benchmarked fixture.

```bash
(cd /tmp/anydoc-ref && cargo build --release --example convert)
PGO=1 scripts/build-release.sh
python3 scripts/bench.py --ref /tmp/anydoc-ref/target/release/examples/convert
```

Latest results on Mikasa (macOS arm64, Apple M4 Max): Blood wins all 114
benchmarks (99 individual + 14 format totals + total), 1.05x-3.54x faster;
full table in `reports/bench.md`.

`scripts/diff.sh` builds `./anydoc` if needed and runs the differential tests
(`src/differential_tests.blood`): 73 fixture cases (53 format fixtures across
the 13 CSV/EPUB/DOCX/ODT/ODS/ODP/PPTX/XLSX/DOC/PPT/XLS/XLSB/RTF directories,
10 malformed fixtures, all 8 abuse fixtures, and the 2 `NeedsOcr` PDF
fixtures) plus 6 CLI edge cases (missing file, directory input, dangling
`-o`/`--assets`/`-f`, unknown format) and the `--help` extension list. It
compares stdout, exit code, and (on failure) stderr. `pdf/text.pdf` must
succeed for both converters and match the recorded Blood pdf-inspector
snapshot (`tests/snapshots/pdf_text.md`); its bytes differ from the reference
binary because the reference anydoc uses pdf-inspector 1.14.2 while the Blood
port tracks pdf-inspector main (see gaps).

## Public API

The library lives in `src/lib.blood` (`namespace anydoc`):

```blood
pub enum Format { Doc, Docx, Odt, Pdf, Ppt, Pptx, Rtf, Epub, Excel, Ods, Odp, Csv }

pub fn Format.from_bytes(bytes: Vec<u8>) -> Option<Format>
pub fn Format.from_extension(ext: str) -> Option<Format>
pub fn Format.from_path(path: str) -> Option<Format>

pub fn to_markdown(path: str) -> Result<str, anydoc.error.ConvertError> needs { std.sys.Fs }
pub fn to_markdown_bytes(bytes: Vec<u8>, format: Option<Format>) -> Result<str, anydoc.error.ConvertError>
pub fn to_document(bytes: Vec<u8>, format: Option<Format>) -> Result<anydoc.model.Document, anydoc.error.ConvertError>
```

`ConvertError` (`anydoc.error`) mirrors the Rust variants: `Unsupported`,
`NeedsOcr { pages, page_count }`, `Malformed { part, detail }`, `Encrypted`,
`ResourceLimit { limit, detail }`, `MissingPart { part }`, `Io`. Its
`message()` matches the Rust `Display` output and `code()` matches the stable
machine-readable names (`unsupported`, `needsOcr`, `malformed`, `encrypted`,
`resourceLimit`, `missingPart`, `io`).

The document model (`anydoc.model`) is the same information-preserving model:
`Document { blocks, notes, assets }`, `Block`, `Inline`, `Style`,
`LinkTarget`, `ImageSource`, `List`/`ListItem`/`MarkerKind`,
`Table`/`Cell`/`CellSlot`/`TableKind`, `Note`/`NoteKind`, `Asset`/`AssetId`,
and `GridBuilder` (the sole table-grid constructor enforcing the
exactly-once span invariant).

## Module map

| Blood module | Ported from | Role |
| --- | --- | --- |
| `src/lib.blood` | `src/lib.rs` | `Format`, public API, format resolution |
| `src/error.blood` | `src/error.rs` | `ConvertError`, messages, codes |
| `src/model.blood` | `src/model/*.rs` | document model + `GridBuilder` |
| `src/render/escape.blood` | `src/render/markdown/escape.rs` | context-sensitive escaping, URLs, fences |
| `src/render/anchors.blood` | `src/render/markdown/anchors.rs` | GFM slugs, unique ids, anchor map |
| `src/render/inline.blood` | `src/render/markdown/inline.rs` | inline normalization/rendering |
| `src/render/table.blood` | `src/render/markdown/table.rs` | table rendering |
| `src/render/markdown.blood` | `src/render/markdown/mod.rs` | block rendering, lists, notes |
| `src/render/ctx.blood` | `src/render/markdown/mod.rs` | shared render context |
| `src/package/limits.blood` | `src/package/limits.rs` | fixed safety limits |
| `src/package/path.blood` | `src/package/path.rs` | OPC/EPUB URI resolution |
| `src/package/xml.blood` | `src/package/xml.rs` | namespace-aware lenient XML DOM |
| `src/package/archive.blood` | `src/package/archive.rs` | ZIP package access, cache, budgets |
| `src/package/zipread.blood` | `zip` crate | lenient ZIP reader (EOCD/EOCD64, central directory, deflate, CRC, limits) |
| `src/package/relationships.blood` | `src/package/relationships.rs` | typed OPC relationships |
| `src/shared/text.blood` | `src/shared/text.rs` | text cleaning, char helpers, Rust Debug escaping |
| `src/shared/io_error.blood` | — | Rust `io::Error` Display text (`message (os error N)`) |
| `src/shared/printable_tables.blood` | — | generated Rust `char::escape_debug` printable ranges |
| `src/shared/uri.blood` | `src/shared/uri.rs` | URI classification |
| `src/shared/delta.blood` | `src/shared/delta.rs` | tri-state style deltas |
| `src/shared/assets.blood` | `src/shared/assets.rs` | embedded asset sink |
| `src/shared/header.blood` | `src/shared/header.rs` | header-row detection |
| `src/shared/math/tex.blood` | `src/shared/math/tex.rs` | LaTeX emission + Unicode tables |
| `src/shared/math/mathml.blood` | `src/shared/math/mathml.rs` | MathML → LaTeX |
| `src/shared/html.blood` | `src/shared/html.rs` | (X)HTML → blocks, minimal CSS |
| `src/shared/list.blood` | `src/shared/list.rs` | nested-list assembly with numbering identity |
| `src/shared/numbering.blood` | `src/shared/numbering.rs` | list-number pattern IR and composite labels |
| `src/shared/chain.blood` | `src/shared/chain.rs` | style-chain traversal with cycle detection |
| `src/shared/blockstyle.blood` | `src/shared/blockstyle.rs` | styled quote/code runs |
| `src/shared/fields.blood` | `src/shared/fields.rs` | Word field instructions and HYPERLINK targets |
| `src/shared/grid.blood` | `src/shared/grid.rs` | edge-based table assembly |
| `src/shared/mc.blood` | `src/shared/mc.rs` | `mc:AlternateContent` branch selection |
| `src/shared/drawingml.blood` | `src/shared/drawingml.rs` | chart and SmartArt text extraction |
| `src/shared/floatfmt.blood` | — | Rust-Display shortest float and spreadsheet 15-digit formatting |
| `src/shared/binary.blood` | `src/shared/binary.rs` + `cfb` crate | checked LE readers, UTF-16LE units, OLE2/CFB compound-file reader (header, FAT/DIFAT, directory, mini stream) |
| `src/shared/officeart.blood` | `src/shared/officeart.rs` | OfficeArt record walk and blip extraction (DOC pictures, PPT Pictures stream) |
| `src/shared/encoding.blood` | `encoding_rs` 0.8.35 | WHATWG code-page decoding (single-byte and East Asian double-byte pages, reconsume rule) |
| `src/shared/encoding_tables.blood` | `encoding_rs` 0.8.35 | generated hex tables for the shared code pages |
| `src/shared/math/omml.blood` | `src/shared/math/omml.rs` | OMML → LaTeX |
| `src/shared/math/mod.blood` | `src/shared/math/mod.rs` | math-line extraction |
| `src/formats/detect.blood` | `src/formats/detect.rs` | content-based format detection |
| `src/formats/csv.blood` | `src/formats/csv.rs` | CSV/TSV/semicolon/pipe parser |
| `src/formats/epub.blood` | `src/formats/epub/mod.rs` | EPUB spine parser |
| `src/formats/pdf.blood` | `src/formats/pdf.rs` | PDF seam over the Blood `pdf_inspector` port (Markdown, OCR routing, error mapping) |
| `src/formats/docx/*.blood` | `src/formats/docx/*.rs` | DOCX/DOCM parser (styles, numbering, content) |
| `src/formats/odf/*.blood` | `src/formats/odf/*.rs` | ODT/ODS/ODP parser (styles, tables, text) |
| `src/formats/pptx/*.blood` | `src/formats/pptx/*.rs` | PPTX/PPTM/PPSX/PPSM parser and cascade |
| `src/formats/sheet/*.blood` | `src/formats/sheet/{mod,xlsx,numfmt,controls}.rs` | XLSX/XLSM parser, number formats, VML checkboxes |
| `src/formats/sheet/xls.blood` | `src/formats/sheet/xls.rs` | OLE/BIFF `.xls` parser (BIFF5–BIFF8, SST/CONTINUE, RK/MULRK, XF/FORMAT, checkboxes) |
| `src/formats/sheet/xlsb.blood` | `src/formats/sheet/xlsb.rs` | binary SpreadsheetML `.xlsb` parser |
| `src/formats/doc/*.blood` | `src/formats/doc/*.rs` | binary Word 97-2003 `.doc` parser (FIB, piece table, FKP CHPX/PAPX, STSH, lists, sprm) |
| `src/formats/ppt/*.blood` | `src/formats/ppt/*.rs` | binary PowerPoint `.ppt`/`.pps`/`.pot` parser and style text |
| `src/formats/rtf/*.blood` | `src/formats/rtf/*.rs` | RTF lexer, tables, list/font/style tables, parser |
| `src/formats/parse.blood` | `src/formats/mod.rs` | format dispatch |
| `src/verify/grid_model.blood` | — | `pkg/verify` table grid model + conformance SUT |
| `src/verify/numbering_model.blood` | — | `pkg/verify` OOXML numbering counter model + conformance SUT |
| `src/verify/list_model.blood` | — | `pkg/verify` list assembly model + conformance SUT |
| `src/verify/style_model.blood` | — | `pkg/verify` style cascade model + conformance SUT |
| `src/verify/cfb_model.blood` | — | `pkg/verify` CFB FAT/directory walk model + conformance SUT over the real reader |
| `src/verify/ppt_record_model.blood` | — | `pkg/verify` PPT record-stream model + conformance SUT over `walk_bounded` |
| `src/verify/biff_model.blood` | — | `pkg/verify` XLS BIFF record-stream model + conformance SUT over `biff_walk_step` |
| `src/verify/rtf_lexer_model.blood` | — | `pkg/verify` RTF lexer/group state model + conformance SUT over the real lexer |
| `src/verify/pdf_seam_model.blood` | — | `pkg/verify` PDF seam protocol model + conformance SUT over the real seam helpers |
| `cli/src/main.blood` | `examples/convert.rs` | minimal CLI for tests/differential (`-f`, `-o`, `--assets`, help/version, timing line) |
| `src/robustness_tests.blood` | `tests/robustness.rs` | deterministic mutation smoke sweep over every fixture |

## Verification

- **Fixture snapshots** (`src/formats_tests.blood`): every CSV, EPUB, and PDF
  fixture under `reference/anydoc/tests/fixtures/` is converted and compared
  to the reference insta snapshot (or expected `NeedsOcr` error).
- **Format detection** (`src/formats_tests.blood`): every well-formed fixture
  in all 14 format directories is detected from bytes alone; OLE stream
  names, ZIP mimetype, OPC content types/root elements, manifest/container
  fallbacks, and conventional paths are covered.
- **Unit tests**: ported from the reference tests for error messages/codes,
  model/`GridBuilder` (including the accumulated span budget), package
  path/XML/archive/relationships, shared text/URI/delta/assets/header
  (including `classify` value kinds)/MathML/OMML/HTML/blockstyle/chain/
  fields/numbering composite and legal labels/list assembly, anchors
  (including 10,000 duplicate slug suffixes), the full Markdown renderer
  suite (59 tests), and the `numfmt` closest-rational exhaustive search
  (2,000 iterations, places 1..=4).
- **Robustness sweep** (`src/robustness_tests.blood`): port of
  `tests/robustness.rs` — every non-abuse fixture is converted after 25
  deterministic byte mutations (1,625 conversions); typed errors are allowed,
  panics/traps are not.
- **Header collision** (`src/formats_tests.blood`): CSV, XLSX and ODS × 8
  collision cases keep the header row.
- **Abuse fixtures** (`src/formats_tests.blood`): all 8 abuse fixtures return
  `ResourceLimit` and match the Rust reference in the differential harness.
- **Differential harness** (`src/differential_tests.blood`): 73 fixture cases
  plus 6 CLI edge cases and the `--help` extension list.
- **Property tests** (`src/property_tests.blood`): `gfm_slug`,
  `sanitize_id`, `clean_text`, `backtick_fence`, CSV delimiter sniffing,
  header detection, and `escape_text`.
- **Phase 1 fixture snapshots** (`src/phase1_snapshot_tests.blood`): every
  DOCX (11), ODT (6), ODS (3), ODP (1), PPTX (7), and XLSX (2) fixture plus
  the malformed DOCX/ODT fixtures match the reference insta snapshots.
- **Phase 1 property tests** (`src/phase1_property_tests.blood` and
  `src/shared_property_tests.blood`): ODF duration formatting, XLSX number
  formats and RK decoding, percent-pattern round-trips, composite labels,
  style-delta merge precedence, style-chain walks/cycles, list assembly
  splits, HYPERLINK field parsing, and shortest/15-digit float formatting.
- **`pkg/verify` grid model** (`src/verify/grid_model.blood` +
  `grid_model_tests.blood`): a bounded 3×3 `GridBuilder` state machine with
  exhaustive exploration (`Proved`), conformance over the real
  `GridBuilder` (`Proved`), five planted model bugs caught by
  `verify.breaks` (`skip-pending`, `ignore-budget`, `no-trim`, `no-clamp`,
  `no-materialize`), an honest proof that survives the mutation gate, three
  broken conformance SUTs caught as `ConformDrift`, and a 200-trial property
  test over random builder sequences.
- **`pkg/verify` numbering model** (`src/verify/numbering_model.blood` +
  `numbering_model_tests.blood`): three-level OOXML counter protocol with
  starts, `lvlRestart`, composite labels, and a six-step bound; conformance
  over the real `docx.numbering.parse` + `Counters`; five planted bugs
  (`ignore-restart`, `no-increment`, `no-restart-schedule`, `start-zero`,
  `no-label`) caught by `verify.breaks`; honest proof survives; three broken
  SUTs caught as `ConformDrift`.
- **`pkg/verify` list model** (`src/verify/list_model.blood` +
  `list_model_tests.blood`): bounded flat-entry list assembly with
  identity/marker/restart splits and nesting; conformance over the real
  `shared.list.flush_list`; five planted bugs (`no-restart-split`,
  `no-instance-split`, `no-marker-split`, `no-nesting`, `empty-list`) caught;
  honest proof survives; three broken SUTs caught.
- **`pkg/verify` style model** (`src/verify/style_model.blood` +
  `style_model_tests.blood`): bounded style-chain cascade with tri-state
  deltas, child precedence, and cycle rejection; conformance over the real
  `shared.chain.StyleChains` + `shared.delta.StyleDelta`; four planted bugs
  (`parent-wins`, `no-cycle`, `ignore-parent`, `default-on`) caught; honest
  proof survives; three broken SUTs caught.
- **Phase 2 fixture snapshots** (`src/phase2_doc_tests.blood`,
  `src/phase2_ppt_tests.blood`, `src/phase2_xls_tests.blood`,
  `src/phase2_rtf_tests.blood`): every DOC (4), PPT (3), XLS (1), XLSB (1),
  and RTF (6) fixture plus the malformed DOC/PPT/RTF fixtures match the
  reference insta snapshots byte-for-byte; `deepnest--errors.ppt` returns
  `ResourceLimit`; inline picture assets are retained for DOC and RTF.
- **Phase 2 property tests**: piece-table/FKP/sprm decoding, PPT record
  headers and style runs, RK decoding, BIFF/XLSB record parsing, RTF lexer
  tokenization, hex/unicode escapes, codepage decoding, table edge assembly,
  and list patterns.
- **`pkg/verify` CFB model** (`src/verify/cfb_model.blood` +
  `cfb_model_tests.blood`): bounded compound file with a 2-entry FAT, open
  validation (duplicate pointees, invalid entries, out-of-range pointers)
  and the stream chain walk (termination, cycles, invalid next pointers,
  short reads, byte backing); conformance over the real
  `CompoundFile.open` + `read_ole_stream` on synthetic CFB images; six
  planted mutants (`ignore-duplicate`, `ignore-invalid`, `ignore-range`,
  `ignore-cycle`, `ignore-short`, `ignore-invalid-next`) caught by
  `verify.breaks`; honest proof survives; three broken SUTs caught as
  `ConformDrift`; 200-trial property test over random FAT shapes.
- **`pkg/verify` PPT record model** (`src/verify/ppt_record_model.blood` +
  `ppt_record_model_tests.blood`): bounded record-stream walk (8-byte
  headers, container descent, depth limit, record budget, truncated bodies);
  conformance over the real `ppt.walk_bounded`; five planted mutants
  (`ignore-depth-limit`, `ignore-record-budget`, `skip-container-descent`,
  `accept-truncated-body`, `wrong-header-size`) caught; honest proof
  survives; three broken SUTs caught.
- **`pkg/verify` BIFF model** (`src/verify/biff_model.blood` +
  `biff_model_tests.blood`): bounded BIFF record walk (4-byte headers, body
  bounds, CONTINUE continuation, BOF/EOF substream nesting, record budget,
  truncation); conformance over the real `xls.biff_walk_step`; five planted
  mutants (`ignore-length`, `ignore-continue`, `ignore-eof`, `ignore-budget`,
  `accept-truncated-header`) caught; honest proof survives; three broken
  SUTs caught.
- **`pkg/verify` RTF lexer model** (`src/verify/rtf_lexer_model.blood` +
  `rtf_lexer_model_tests.blood`): bounded lexer/group state machine (brace
  depth, control words and delimiters, control symbols, hex escapes,
  `\binN` skip, `\uN` unicode with fallback, destination groups);
  conformance over the real `rtf.lexer.Lexer`; five planted mutants
  (`ignore-depth`, `ignore-bin-skip`, `ignore-hex`,
  `ignore-unicode-fallback`, `wrong-delimiter`) caught; honest proof
  survives; three broken SUTs caught.

- **PDF seam tests and property tests** (`src/pdf_tests.blood`): error
  mapping for every `PdfError` variant, `PdfType` debug names, OCR decision
  invariants, trailing-newline/empty-Markdown finalization, the `text.pdf`
  Markdown snapshot (`tests/snapshots/pdf_text.md`), `NeedsOcr` page numbers
  for `handmade-mixed.pdf`/`handmade-scanned.pdf`, malformed/encrypted
  errors, `to_document` unsupported, path conversion, and format detection.
- **`pkg/verify` PDF seam model** (`src/verify/pdf_seam_model.blood` +
  `pdf_seam_model_tests.blood`): bounded process → optional extraction →
  OCR decision → finalize protocol over 4 PDF types, 2 page counts, 4
  Markdown shapes, and 5 PDF error kinds; conformance over the real
  `map_error`/`ocr_decision`/`finalize_markdown` helpers; five planted bugs
  (`skip-extraction`, `encrypted-to-malformed`, `drop-newline`,
  `wrong-type-name`, `empty-as-ok`) caught by `verify.breaks`; honest proof
  survives; five broken SUTs caught as `ConformDrift`.

## Documented gaps and divergences

- **PDF backend and pdf-inspector version drift**: PDFs now go through the
  pure-Blood `pdf_inspector` port (Git dep pinned to
  `e561bb0961b1288fba9d62fe74cb24be3ef8f678`), which emits Markdown directly
  and mirrors the reference `src/formats/pdf.rs` call sequence
  (`process_pdf_mem`, then `extract_pages_markdown_mem` for flagged pages,
  then `NeedsOcr`/`Unsupported`/`Encrypted`/`Malformed` mapping). The
  reference anydoc binary uses pdf-inspector **1.14.2**, while the Blood port
  tracks pdf-inspector **main** (`e561bb0`, including the URL boundary fix
  `c900117` and the `cluster_rects` fix `e561bb0`). On `pdf/text.pdf` the Markdown therefore
  differs from the reference 1.14.2 snapshot in heading/table layout (the H2
  overuse threshold is tipped by main's line grouping), endnote superscript
  (`<sup>i</sup>` vs inline `i`), and bidi order (logical Persian
  `میخواهم` vs 1.14.2 visual `مهاوخیم`); the Blood output matches the Rust
  pdf-inspector main output and is recorded in
  `tests/snapshots/pdf_text.md`. The OCR error cases match the reference
  exactly. Remaining pdf-inspector Phase 1 gaps: structure-tree table
  detection for `2013-app2` (deferred to pdf-inspector Phase 2), full
  layout/table complexity, complete bidi/RTL, embedded TrueType glyph names,
  region/table APIs, math, furniture stripping, and Symbol/ZapfDingbats
  base-14 widths. pdf-inspector has no `ResourceLimit` error variant; its
  parse/limit failures map through `Parse` to `Malformed`, matching the
  reference `map_error`. OCR/vision (pdfium/ort/oar-ocr, hosted OCR) is out
  of scope.
- **Legacy format gaps**: all legacy parsers are ported with no stubs. The
  CFB reader implements the `cfb` crate's permissive mode (header, FAT/DIFAT,
  directory tree with sorted root-storage traversal, mini stream reading only
  the requested mini sectors, uppercase exception table, read cap); it is
  read-only and does not implement strict-mode-only checks. `xls.workbook_stream`
  filters root entries to streams (`obj_type == 2`) in sorted in-order
  traversal, matching `cfb`'s `read_root_storage`. Code-page decoding uses
  generated WHATWG tables matching `encoding_rs` 0.8.35 for the code pages
  DOC, RTF, and XLS select, including whole-slice GBK/GB18030 decoding for
  BIFF5 cp936 byte strings. XLS record field reads are bounded by the record
  body length, matching the reference slice reads.
- **ZIP/package recovery**: `src/package/zipread.blood` is a lenient ZIP
  reader matching the Rust `zip` crate's lazy behavior: open parses EOCD +
  central directory only, and local headers, names, flags, CRC and data
  descriptors are validated when an entry is read. Per-entry zip failures map
  to `Malformed { part, detail: "unreadable/corrupt archive entry: …" }`;
  `Encrypted` is reserved for ODF manifest encryption, OLE
  `EncryptionInfo`/`EncryptedPackage`, PDF `/Encrypt`, and BIFF `FILEPASS`
  (an encrypted ZIP entry is a per-entry `Malformed` error that optional parts
  skip). `InflatedTooLarge` during optional-part reads is `Malformed`, not a
  fatal `ResourceLimit`. The blanket EOCD rewrite in `docx.parse` and the
  blanket `not a readable workbook container` mapping in `sheet.parse` are
  removed, preserving the underlying zip error detail. The reader keeps the
  reference limits (100,000 entries, 128 MiB per entry, 512 MiB total) and a
  1 GiB archive byte cap; the central-directory size threshold assumes a
  128-byte entry record and is only reachable with absurd EOCD64 values.
- **Spreadsheet float formatting**: `numfmt` uses `std.text.fmt_f64_sci`
  (half-away rounding) instead of Rust `{:.14e}` (ties-to-even); only exact
  15-significant-digit decimal ties could differ. `render_scientific` uses
  `std.f64.pow` vs Rust `powi`; all ported cases match.
- **XML entity overflow**: numeric character references accumulate with
  checked arithmetic and fall through to literal text on overflow
  (`&#x100000000;`, `&#99999999999;`), matching Rust. There is no entity
  length cap, and a leading `+` is accepted in text references like Rust.
- **XML parser strictness**: the DOM parser matches quick-xml's strictness —
  syntax errors (unclosed tags/attributes, unclosed references, unmatched end
  tags) return `Malformed` with quick-xml's error text, comments/CDATA/PI/
  DOCTYPE are handled, duplicate and valueless attributes are dropped (so
  `<ol reversed>` renders `1. a`/`2. b` like Rust), entity references count as
  nodes, and `xmlns=""` undeclares the default namespace. One invalid-UTF-8
  namespace URI mutation differs in stderr text only (lossy UTF-8 decode).
- **XML namespaces and attributes**: the `xml:` prefix is implicitly bound to
  `http://www.w3.org/XML/1998/namespace`, so ODF `xml:id` list continuation
  and form checkbox anchors resolve without an explicit declaration. Literal
  `\t`/`\r`/`\n` in attribute values are normalized to spaces per XML 1.0
  attribute-value normalization. `xmlns=""` is stored as `None`.
- **Unicode whitespace**: shared trim/split helpers use Unicode `White_Space`
  (matching Rust) for hyperlink field instructions, `mc:Choice/@Requires`,
  header detection/rendering, XLSX boolean cells, and blockstyle names.
- **RTF BOM**: RTF decoding sniffs and strips a leading UTF-8/UTF-16 BOM like
  `encoding_rs::Encoding::decode` (text, list patterns, style names).
- **CSV limits removed**: the CSV parser no longer caps field size or fields
  per row (previously 16 MiB / 65,536 with silent record drops); malformed
  quoting recovers like the Rust `csv` crate and a trailing odd UTF-16 byte
  becomes a replacement character.
- **XLS record bounds**: BIFF record field reads are bounded by the record
  body length, so short records no longer read the next record's header
  bytes.
- **Logging**: reference `log::debug`/`log::warn` calls are omitted; they do
  not change conversion behavior.
- **XML encoding**: the lenient DOM parser handles UTF-8, UTF-16LE/BE BOMs,
  and a `windows-1252`/`latin1` declaration; other declared encodings fall
  back to lossy UTF-8 (the reference uses `encoding_rs`).
- **API shape**: `to_markdown_bytes`/`to_document` take `Option<Format>`
  rather than `impl Into<Option<Format>>`; `Format::from_path` takes `str`.
- **CLI**: minimal mirror of `examples/convert.rs` (`<file>`, `-f/--format`,
  `-o/--output`, `--assets <dir>` writing embedded assets with the reference
  naming/extension/count message) plus `--version`/`-V` and `--help`/`-h`.
  `--help` lists all 21 accepted extensions; a dangling `-o`/`--assets`/`-f`
  resets the option to unset like Rust; missing-file and `to_markdown` I/O
  errors use Rust's `message (os error N)` text; successful conversion prints
  the `converted <input> in <ms>` timing line on stderr. No stdin and no OCR
  options.

## Reference

`reference/anydoc/` is the upstream Rust crate at
`6feb6c2aedd69b97fa8af112ffeb187dcf79986e` (src, tests, fixtures, snapshots,
Cargo files, README, LICENSE, examples, scripts). The Node/Python/WASM
bindings, benchmarks, and fuzz targets are intentionally not vendored.
