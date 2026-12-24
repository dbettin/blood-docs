# blood-xlsx (`xlsx`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero FFI) **Excel `.xlsx` (OOXML SpreadsheetML)** workbook and worksheet reader and writer in memory.

Built solely on Blood's standard library (`std.compress.deflate`, `std.hash.crc32`) and first-party streaming `xml` (`caps: []`) scanner, with zero `unsafe` code and zero native dependencies.

## Features

- **Spec-compliant OOXML reader** — parses `xl/workbook.xml`, `xl/_rels/workbook.xml.rels`, `xl/sharedStrings.xml`, and `xl/worksheets/*.xml` across single- and multi-sheet workbooks, including rich text runs (`<r><t>`), phonetic run filtering (`<rPh>`), inline strings (`t="inlineStr"`), cached formula values (`t="str"` / numeric `<f>+<v>`), CDATA sections, ISO date cells (`t="d"`), booleans (`t="b"`), sparse cell/row coordinates up to `XFD` (16,384 columns), out-of-order rows/cells, and namespace-prefixed SpreadsheetML.
- **Multi-sheet Deflate writer** — emits valid Deflate-compressed `.xlsx` archives (`[Content_Types].xml`, `_rels/.rels`, `xl/workbook.xml`, `xl/_rels/workbook.xml.rels`, deduplicated `xl/sharedStrings.xml` with `xml:space="preserve"` and entity escaping, and `xl/worksheets/sheetN.xml`).
- **Built-in ZIP32 & ZIP64 framing** — reads Store and Deflate ZIP entries (including ZIP64 extended headers, trailing comments, streaming data-descriptor local headers, and case-insensitive member paths) with IEEE CRC32 and exact uncompressed length verification.
- **Safe & bounded** — enforces strict limits on ZIP entry count, decompressed member size (64 MiB), Excel grid dimensions (1,048,576 rows × 16,384 columns), sparse row padding, and worksheet cell count; returns typed `xlsx.Error` values instead of trapping on corrupt or adversarial inputs.
- **Pure Blood** — `caps: []`, single `.Blood` dependency (`xml`), no `unsafe`, no FFI.

## Installation

Add `xlsx` to your Blood package (targets Blood `v0.0.22`):

```sh
blood pkg add --name xlsx github:adonm/blood-xlsx@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [Dep { name: "xlsx", source: .Git { url: "https://github.com/adonm/blood-xlsx.git", tag: "v0.1.0" } }]
```

## Usage

### Write and read a multi-sheet workbook

```blood
let sales = xlsx.Sheet.new("Sales", [
    [.Text("item"), .Text("qty"), .Text("price"), .Text("in_stock")],
    [.Text("Widget"), .Integer(12), .Number(19.95), .Bool(true)],
    [.Text("Gadget"), .Integer(3), .Number(42.0), .Bool(false)],
])
let notes = xlsx.Sheet.new("Notes", [[.Text("Q1 report & summary")]])

let bytes = xlsx.write_workbook(xlsx.Workbook.new([move sales, move notes]))?
std.sys.Fs.write("report.xlsx", move bytes)?
```

### List sheets and read a single worksheet

```blood
let raw = std.sys.Fs.read("report.xlsx")?
let names = xlsx.list_sheets(raw.view_of())?

let sheet = xlsx.read_sheet(raw.view_of(), "Sales")?
for r in 0..sheet.row_count() {
    let item = sheet.cell(r, 0).as_text() ?? ""
    let price = sheet.cell(r, 2).as_number() ?? 0.0
    // ...
}
```

### Read an entire workbook and handle typed errors

```blood
let wb = try {
    xlsx.read_workbook(raw.view_of())?
} catch {
    err => {
        std.sys.Stdio.eprintln(err.message())
        return 1u8
    }
}

if wb.sheet("Sales") is .Some(sales) {
    let total_rows = sales.row_count()
}
```

## Public API (`namespace xlsx`)

| Symbol | Signature | Description |
|---|---|---|
| `Error` | `@derive(Eq, Show) pub enum Error { InvalidArchive(str), InvalidXml(str), SheetNotFound(str), InvalidInput(str) }` | Typed archive, XML, lookup, and input error |
| `Error.message` | `(e: Error) -> str` | Human-readable error description |
| `Cell` | `@derive(Eq, Show) pub enum Cell { Empty, Text(str), Number(f64), Integer(i64), Bool(bool) }` | Single worksheet cell value |
| `Cell.is_empty` | `(c: Cell) -> bool` | `true` when `c` is `Cell.Empty` |
| `Cell.as_text` | `(c: Cell) -> Option<str>` | Extract `Cell.Text` string |
| `Cell.as_integer` | `(c: Cell) -> Option<i64>` | Extract `Cell.Integer` value |
| `Cell.as_number` | `(c: Cell) -> Option<f64>` | Extract `Cell.Number` or widened `Cell.Integer` |
| `Cell.as_bool` | `(c: Cell) -> Option<bool>` | Extract `Cell.Bool` value |
| `Cell.to_str` | `(c: Cell) -> str` | Plain display string (`""` for `Cell.Empty`) |
| `Sheet` | `@derive(Eq, Show) pub struct Sheet { pub name: str, pub rows: Vec<Vec<Cell>> = [] }` | Named worksheet grid |
| `Sheet.new` | `(name: str, move rows: Vec<Vec<Cell>>) -> Sheet` | Construct a worksheet |
| `Sheet.empty` | `(name: str) -> Sheet` | Construct an empty worksheet |
| `Sheet.row_count` | `(s: Sheet) -> u64` | Number of rows |
| `Sheet.col_count` | `(s: Sheet) -> u64` | Maximum column width across rows |
| `Sheet.is_empty` | `(s: Sheet) -> bool` | `true` when `s` has no rows |
| `Sheet.cell` | `(s: Sheet, row: u64, col: u64) -> Cell` | 0-based cell lookup (`.Empty` out of bounds) |
| `Sheet.push_row` | `(mut s: Sheet, move row: Vec<Cell>)` | Append a row to `s` |
| `Workbook` | `@derive(Eq, Show) pub struct Workbook { pub sheets: Vec<Sheet> = [] }` | Ordered collection of worksheets |
| `Workbook.new` | `(move sheets: Vec<Sheet>) -> Workbook` | Construct a workbook |
| `Workbook.sheet_names` | `(wb: Workbook) -> Vec<str>` | Worksheet names in tab order |
| `Workbook.sheet` | `(wb: Workbook, name: str) -> Option<view Sheet>` | Borrow worksheet by name (case-insensitive fallback) |
| `Workbook.push_sheet` | `(mut wb: Workbook, move sheet: Sheet)` | Append a worksheet to `wb` |
| `list_sheets` | `(bytes: [u8]) -> Vec<str> fails { Error }` | List worksheet names from `.xlsx` bytes |
| `read_workbook` | `(bytes: [u8]) -> Workbook fails { Error }` | Read all worksheets in tab order |
| `read_sheet` | `(bytes: [u8], sheet: str) -> Sheet fails { Error }` | Read a single named worksheet |
| `write_workbook` | `(wb: Workbook) -> Vec<u8> fails { Error }` | Encode a workbook as a Deflate `.xlsx` archive |
| `write_sheet` | `(sheet: Sheet) -> Vec<u8> fails { Error }` | Encode a single worksheet as a Deflate `.xlsx` archive |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint xlsx
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
