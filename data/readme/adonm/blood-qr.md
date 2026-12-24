# blood-qr (`qr`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero dependencies, zero `unsafe`) **ISO/IEC 18004 QR Code** encoder (Versions 1–9, Error Correction Level L, Byte mode) and compact UTF-8 half-block terminal renderer.

## Features

- **ISO/IEC 18004 compliant** — Byte mode encoding (up to 230 bytes across Versions 1–9), GF(256) Reed-Solomon error correction with multi-block interleaving (Versions 6–9), BCH(15, 5) format strings, BCH(18, 6) version info blocks (Versions 7–9), finder/separator/timing/alignment patterns, and automatic 8-mask penalty evaluation.
- **Terminal renderer** — packs 2 module rows per line using UTF-8 half-block glyphs (`▀`, `▄`, `█`, ` `) with a 2-module white quiet zone for direct camera scanning on dark-background terminals.
- **Zero dependencies & pure** — `caps: []`, `deps: []`, no FFI, no `unsafe`.

## Installation

Add `qr` to your Blood package (targets Blood `v0.0.19`):

```sh
blood pkg add --name qr github:adonm/blood-qr@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [Dep { name: "qr", source: .Git { url: "https://github.com/adonm/blood-qr.git", tag: "v0.1.0" } }]
```

## Quickstart

```blood
pub fn main() -> u8 {
    provide { std.sys.Host } {
        let .Some(matrix) = qr.encode_str("https://example.org/") else {
            std.sys.Stdio.eprintln("payload exceeds 230 bytes")
            return 1
        }
        let art = matrix.to_terminal()
        let raw: [u8] = art
        let _ = try { std.sys.Stdio.write_out(raw)?; true } catch {
            std.sys.IoError { .. } => false
        }
        0
    }
}
```

### Encoding raw bytes and inspecting modules

```blood
let payload: Vec<u8> = [0xde, 0xad, 0xbe, 0xef]
if qr.encode(payload.view_of()) is .Some(m) {
    let dark = m.at(0, 0) // true (top-left finder corner)
    let text = qr.render_terminal(m)
}
```

## Public API (`namespace qr`)

| Symbol | Signature | Description |
|---|---|---|
| `MAX_BYTES` | `pub const MAX_BYTES: u64 = 230` | Maximum byte payload length (Version 9, EC-L) |
| `QrMatrix` | `@derive(Eq, Show) pub struct QrMatrix { pub version: u8, pub size: u64, pub modules: Vec<bool> }` | Square row-major QR matrix (`true` = dark module) |
| `QrMatrix.at` | `(m: QrMatrix, x: u64, y: u64) -> bool` | Read module at `(x, y)` (`false` out of bounds) |
| `QrMatrix.encode` | `(text: str) -> Option<QrMatrix>` | Encode UTF-8 string into a QR matrix |
| `QrMatrix.to_terminal` | `(m: QrMatrix) -> str` | Render matrix to UTF-8 half-block terminal art |
| `encode` | `(data: [u8]) -> Option<QrMatrix>` | Encode raw bytes into a QR matrix |
| `encode_str` | `(text: str) -> Option<QrMatrix>` | Encode UTF-8 string into a QR matrix |
| `render_terminal` | `(m: QrMatrix) -> str` | Render matrix to UTF-8 half-block terminal art |
| `rs_remainder` | `(data: [u8], ec_len: u64) -> Vec<u8>` | GF(256) Reed-Solomon remainder bytes |
| `format_bits_l` | `(mask: u8) -> u64` | 15-bit BCH format string for EC Level L and mask `0..7` |
| `version_bits` | `(version: u8) -> u64` | 18-bit BCH version string for versions `>= 7` |

## Development

```sh
blood check --all-errors
blood lint
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
