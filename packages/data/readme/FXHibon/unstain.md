<p align="center">
  <img src="assets/logo.png" alt="UNSTAIN" width="640" />
</p>

<p align="center">
  <strong>Surgical PDF watermark removal, written in <a href="https://github.com/anomalyco/blood">Blood</a>.</strong>
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#build--test">Build</a> ·
  <a href="#usage">Usage</a> ·
  <a href="#options">Options</a> ·
  <a href="#license">License</a>
</p>

> [!WARNING]
> **Legal Notice & Acceptable Use**
>
> `unstain` is a general-purpose PDF utility intended **solely** for editing documents that you own or have explicit legal authorization to modify (for example, stripping `DRAFT`, `INTERNAL`, or review stamps from your own exports).
>
> - It does **not** decrypt, crack, or bypass PDF encryption, passwords, or DRM.
> - Removing copyright notices, attribution, or watermarks from copyrighted third-party material without authorization may violate applicable copyright and intellectual property laws (including DMCA §1202 and equivalent EU/national legislation).
> - You are solely responsible for ensuring your use of this software complies with all applicable laws and licenses. This software is provided "as is", without warranty of any kind (see [LICENSE](LICENSE)).

## Features

- **Structural / vector watermark removal**
  - Removes `/Subtype /Watermark` annotations (and annotations matching custom text patterns)
  - Removes `/Artifact << /Subtype /Watermark >> BDC ... EMC` marked-content blocks
  - Removes Optional Content Group (OCG) blocks whose layer name contains `watermark`
  - Removes Form XObjects marked as watermarks (by resource name, `/PieceInfo /ADBE_CompoundType`, or matching text)
  - Removes `BT ... ET` text blocks matching one or more `--text` patterns (case-insensitive)
- **Raster watermark un-blending**
  - Automatically detects a repeating flat chromatic watermark color across pages (`--color auto`), or targets an explicit color (`--color #RRGGBB`)
  - Performs exact Porter-Duff _source-over_ alpha un-blending on 8-bit `/DeviceRGB` images (both with `/SMask` transparency and opaque backgrounds), restoring underlying black/grayscale strokes while leaving unrelated colors untouched
- **Clean PDF 1.7 rewrite**
  - Copies untouched streams verbatim without re-encoding
  - Recompresses modified streams with `FlateDecode` and rebuilds a valid cross-reference table

## Requirements

- [Blood](https://github.com/anomalyco/blood) (`v0.0.19`+)
- Clang 16+ (for native binary builds)

## Build & Test

```sh
blood test
blood check
blood lint
blood build unstain.main -o ./unstain
```

## Usage

```sh
# Automatic detection and removal (writes <input>_clean.pdf by default)
./unstain draft.pdf

# Specify output path and verbose per-page report
./unstain draft.pdf -o final.pdf -v

# Inspect a PDF without writing any output
./unstain draft.pdf --inspect -v

# Remove specific vector text blocks (repeatable)
./unstain internal_report.pdf -o clean.pdf --text "DRAFT" --text "INTERNAL USE ONLY"

# Target a specific raster watermark color and page range
./unstain scanned.pdf -o clean.pdf --mode raster --color "#CC0000" --tolerance 18 --pages "2-10"
```

### Options

| Option                    | Description                                                                                   | Default             |
| ------------------------- | --------------------------------------------------------------------------------------------- | ------------------- |
| `-o, --output <path>`     | Output PDF path                                                                               | `<input>_clean.pdf` |
| `--mode <mode>`           | Removal strategy: `auto`, `all`, `raster`, `structural`                                       | `auto`              |
| `--color <auto\|#RRGGBB>` | Target watermark color for raster un-blending                                                 | `auto`              |
| `--tolerance <0..100>`    | Chromatic matching tolerance for raster un-blending                                           | `18`                |
| `--text <pattern>`        | Remove vector `BT..ET` blocks / Form XObjects / annotations matching `<pattern>` (repeatable) | _(none)_            |
| `--pages <spec>`          | 1-based page range to process (e.g. `1,3-5`, `2-`)                                            | all pages           |
| `--inspect`               | Analyze the PDF and print findings without writing an output file                             | off                 |
| `-v, --verbose`           | Print per-page statistics                                                                     | off                 |
| `-h, --help`              | Show help message                                                                             | —                   |

## Limitations

- Encrypted / password-protected PDFs are not supported.
- Raster un-blending supports uncompressed and `FlateDecode` 8-bit `/DeviceRGB` images (with optional `/SMask`); lossy formats such as JPEG (`DCTDecode`) are skipped safely.
- Chromatic raster un-blending assumes a neutral/grayscale background beneath the watermark; where a colored watermark overlaps colored artwork, those pixels are intentionally left untouched to avoid distorting the artwork.

## Project Layout

- `main.blood` — CLI argument parsing and reporting
- `remove.blood` — End-to-end inspection and removal pipeline
- `content.blood` — PDF content stream tokenizer and structural cleaner
- `raster.blood` — Multi-page watermark color detector and Porter-Duff alpha un-blender
- `rewrite.blood` — Clean PDF 1.7 serializer with stream/annotation patching
- `main_tests.blood` — Unit and synthetic end-to-end tests

## License

[MIT](LICENSE)
