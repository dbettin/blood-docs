# blood-woff (`woff`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero FFI) **WOFF 1.0** and **WOFF 2.0** web font container decoder producing valid 4-byte-aligned SFNT/OpenType bytes in memory.

Designed to compose cleanly with standalone OpenType parsers and shapers such as [`fibrin`](https://tangled.org/rockorager.dev/fibrin) (`font` / `shape`), with zero namespace collisions and only Blood's first-party `brotli` (`caps: []`) dependency.

## Features

- **WOFF 1.0 (`wOFF`)** — per-table zlib decompression via `std.compress.deflate`, strict header/directory/metadata/private bounds validation, and 4-byte-aligned SFNT reconstruction.
- **WOFF 2.0 (`wOF2`)** — single-stream RFC 7932 Brotli decompression via Blood's `brotli` package, W3C Table 1 known tags (`0..62`) plus explicit tags (`63`), `UIntBase128`, `255UInt16`, transformed `glyf`+`loca` (v0) including simple/curved/multi-contour/composite glyphs, instructions, explicit bboxes, and `overlapSimpleBitmap`, transformed `hmtx` (v1) LSB reconstruction, `head.indexToLocFormat` reconciliation, sorted SFNT table directory, per-table checksums, and `head.checkSumAdjustment` (`0xB1B0AFBA`).
- **Safe & bounded** — enforces a 32 MiB cap on inputs, table sizes, decompression output, and reconstructed SFNT buffers; rejects truncated/malformed containers with typed `woff.Error` values instead of trapping.
- **Pure Blood** — `caps: []`, no C dependencies, no unsafe code.

## Installation

Add `woff` to your Blood package (targets Blood `v0.0.19`):

```sh
blood pkg add --name woff github:adonm/blood-woff@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [Dep { name: "woff", source: .Git { url: "https://github.com/adonm/blood-woff.git", tag: "v0.1.0" } }]
```

## Usage

### Decode WOFF 1.0 or WOFF 2.0 directly into [`fibrin`](https://tangled.org/rockorager.dev/fibrin) (`shape` / `font`)

```blood
let raw = std.sys.Fs.read("Inter-Regular.woff2")?
let sfnt = woff.decode(raw)?
let face = shape.Face.open(sfnt)?
face.set_scale(16 * 64, 16 * 64)

let buf = shape.Buffer.new()
buf.push_str("Hello, WOFF2!")
let _ = face.shape(mut buf)
```

### Accept `.woff2`, `.woff`, `.ttf`, or `.otf` uniformly

Use `woff.decode_if_woff` when loading arbitrary font assets that may already be raw SFNT/OpenType:

```blood
let raw = std.sys.Fs.read(font_path)?
let sfnt = woff.decode_if_woff(raw)?
let face = shape.Face.open(sfnt)?
```

### Format-specific checks and error handling

```blood
if woff.is_woff(raw) {
    let sfnt = try {
        woff.decode(raw)?
    } catch {
        err => {
            std.sys.Stdio.eprintln(woff.Error.message(err))
            return 1u8
        }
    }
    // `sfnt` is a valid 4-byte-aligned OpenType/TrueType buffer
}
```

## Public API (`namespace woff`)

| Symbol | Signature | Description |
|---|---|---|
| `Error` | `@derive(Eq, Show) pub enum Error { Truncated(str), UnsupportedFormat(str) }` | Typed decoding error |
| `Error.message` | `(e: Error) -> str` | Human-readable error description |
| `is_woff1` | `(bytes: [u8]) -> bool` | `true` if `bytes` starts with `wOFF` |
| `is_woff2` | `(bytes: [u8]) -> bool` | `true` if `bytes` starts with `wOF2` |
| `is_woff` | `(bytes: [u8]) -> bool` | `true` if `bytes` starts with `wOF2` or `wOFF` |
| `decode_woff1` | `(bytes: [u8]) -> Vec<u8> fails { Error }` | Decode WOFF 1.0 to 4-byte-aligned SFNT |
| `decode_woff2` | `(bytes: [u8]) -> Vec<u8> fails { Error }` | Decode WOFF 2.0 to 4-byte-aligned SFNT |
| `decode` | `(bytes: [u8]) -> Vec<u8> fails { Error }` | Auto-detect and decode WOFF 2.0 or WOFF 1.0 |
| `decode_if_woff` | `(bytes: [u8]) -> Vec<u8> fails { Error }` | Decode WOFF 2.0/1.0, or return an owned copy unchanged |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint woff
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
