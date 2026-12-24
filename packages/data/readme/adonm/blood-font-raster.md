# blood-font-raster (`font_raster`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero FFI, zero `unsafe`) TrueType/OpenType/WOFF font engine providing an analytic anti-aliased Bézier glyph rasterizer, bounded `GlyphCache` + `ShapedRunCache`, single-open batch `fibrin` shaping, and a CSS `font-family` `FaceSet`.

## The Pure-Blood Font Trilogy

`blood-font-raster` completes the zero-C pure-Blood text rendering stack:

1. **[`adonm/blood-woff`](https://github.com/adonm/blood-woff)** (`woff`) — WOFF 1.0 & WOFF 2.0 container decoding to valid 4-byte-aligned SFNT bytes.
2. **[`rockorager.dev/fibrin`](https://tangled.org/rockorager.dev/fibrin)** (`shape`) — HarfBuzz-compatible OpenType/AAT/variable-font shaper (Arabic/RTL joining, GPOS mark/mkmk/kerning, GSUB ligatures, canonical NFC composition).
3. **`adonm/blood-font-raster`** (`font_raster`) — SFNT/TTC outline decoding (simple + composite `glyf`), analytic signed-area AA Bézier scanline rasterizer, bounded `GlyphCache` and `ShapedRunCache` with single-open batch `prewarm_shaped`, and CSS `font-family` stack resolution via `FaceSet`.

## Features

- **Uniform font loading** — `Font.parse` and zero-copy `Font.parse_owned` accept `.ttf`, `.otf`, `.ttc`, `.woff`, and `.woff2` transparently.
- **High-throughput shaping & caching** — `GlyphCache.prewarm_shaped` opens each referenced `shape.Face` once per batch, reuses compiled `shape.Plan`s and a single `shape.Buffer`, and populates a bounded 4,096-entry `ShapedRunCache` (`shape_cached`, `shape_cached_into`).
- **Analytic anti-aliased rasterizer** — flattens quadratic TrueType Béziers (including implied midpoints and recursive composite transforms) via forward differencing and computes exact signed-area scanline coverage into R8 alpha bitmaps (`RasterGlyph`), cached in a bounded 4,096-entry `GlyphCache` with zero-copy `get_raster_view` lookups.
- **CSS `font-family` `FaceSet`** — standard typographic slots (`0=Regular`..`7=MonoBold`), zero-clone slot aliasing (`alias_slot`), unlimited extended `@font-face` slots (`8+` via `register_family`), CSS stack matching (`resolve_family_slot`), per-glyph fallback, and a built-in 5×7 scalable ASCII bitmap fallback when no fonts are loaded.
- **Pure Blood** — `caps: []` for the library (`test_caps: [.Fs]` for optional system-font integration tests), zero C dependencies, zero `unsafe`.

## Installation

Add `font_raster` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name font_raster github:adonm/blood-font-raster@v0.2.0
```

Or add it directly in `package.blood`:

```blood
deps: [
    Dep {
        name: "font_raster"
        source: .Git { url: "https://github.com/adonm/blood-font-raster.git", tag: "v0.2.0" }
    }
]
```

## Quickstart

```blood
let raw = std.sys.Fs.read("Inter-Regular.woff2")?
let font = font_raster.Font.parse_owned(move raw, 0u32)?

let fs = font_raster.FaceSet.new()
fs.set_face_owned(0u8, move font)
fs.alias_slot(1u8, 0u8)

let cache = font_raster.GlyphCache.new()

// Pre-warm a batch of text runs (opens fibrin's shape.Face once per active slot)
let requests: Vec<font_raster.ShapeRequest> = [
    font_raster.ShapeRequest { slot: 0u8, size_pt: 18.0, text: "Hello, Blood!" }
    font_raster.ShapeRequest { slot: 0u8, size_pt: 18.0, text: "AV To fi café" }
]
cache.prewarm_shaped(fs, requests.view_of())

// Query cached shaped glyphs and rasterize anti-aliased R8 bitmaps
let shaped = cache.shape_cached(fs, 0u8, "Hello, Blood!", 18.0)
for g in shaped {
    let bmp = cache.rasterize(fs, g.face_slot, g.gid, g.codepoint, 18.0)
    // bmp.width, bmp.height, bmp.bearing_x, bmp.bearing_y, bmp.alpha (R8)
}
```

## Public API (`namespace font_raster`)

| Symbol | Description |
|---|---|
| `Error`, `Error.message` | Typed SFNT/WOFF parsing errors (`Truncated`, `InvalidMagic`, `MissingTable`, `UnsupportedFormat`) |
| `is_woff1`, `is_woff2`, `decode_woff1`, `decode_woff2`, `decode_woff1_into`, `decode_woff2_into`, `decode_woff_into` | WOFF 1.0/2.0 detection and buffer-reusing SFNT decoding helpers |
| `Font`, `Font.parse`, `Font.parse_owned` | Parse `.ttf`/`.otf`/`.ttc`/`.woff`/`.woff2` font faces with O(1) ASCII cmap/advance/kern tables |
| `Font.glyph_id`, `advance_width`, `left_side_bearing`, `kerning` | Direct cmap, hmtx, and GPOS/kern queries |
| `Metrics`, `ShapedGlyph`, `RasterGlyph`, `FamilyStyle`, `ShapeRequest` | Core metrics, shaping, rasterization, bold/italic/monospace style, and batch request types |
| `FaceSet` (`new`, `set_face`, `set_face_owned`, `alias_slot`, `register_family`, `register_family_style`, `resolve_family_slot`, `metrics`, `char_advance`, `shape`, `measure_width`, `caret_offsets`) | Multi-slot font registry, CSS `font-family` resolution with bold/italic fallback, metrics, and shaping |
| `GlyphCache` (`new`, `sync_face_set`, `raster_key`, `get_raster_view`, `raster_count`, `shaped_bucket_key`, `has_shaped`, `has_shaped_bytes`, `get_shaped_bytes_view`, `prewarm_shaped`, `shape_cached`, `shape_cached_into`, `shape_cached_bytes_into`, `rasterize`) | O(1) open-addressed raster & shaped-run caches with zero-alloc byte-slice lookups and reusable raster scratch buffers |
| `default_sans_paths`, `default_bold_paths`, `default_italic_paths`, `default_mono_paths`, `default_mono_bold_paths`, `default_mono_italic_paths` | Cross-platform system font candidate paths |

## Development

```sh
blood pkg lock
blood pkg fetch
blood check --all-errors
blood lint font_raster
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
