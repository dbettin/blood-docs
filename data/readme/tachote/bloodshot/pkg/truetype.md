# truetype

Reads TrueType and OpenType fonts and draws their glyphs with anti-aliasing. It is pure Blood: no capabilities and
no C code. Coverage is the exact area of the outline over each pixel, not a sample of it.

```sh
blood pkg add github:tachote/bloodshot@v0.1.0 --name truetype --path pkg/truetype
```

## Draw text

A `Face` holds the glyphs you load, at one size. Each one has a mask, with a byte of coverage per
pixel, and says how far to move the pen.

```blood
let font = truetype.Font.parse(ttf)?
let face = truetype.Face.new(font, 32.0)
if !face.load_text(font, text) { warn("some characters are drawn as boxes") }

let pen = 0.0
for code in text.chars() {
    let g = face.glyph(code)
    // The mask's corner is `left` pixels from the pen and `top` from the baseline, which is negative above it.
    draw(std.f64.round(pen).to_i64() + g.mask.left, baseline + g.mask.top, g.mask.width, g.mask.coverage)
    pen += g.advance
}
```

`face.width(text)` measures a line. `face.ascent` and `face.descent` are the pixels it takes above and
below the baseline.

## Go lower

`font.glyph_index(code)` finds a glyph, `font.rasterize(gid, px)` draws it, and `font.outline(gid)`
returns its lines and quadratic curves in font units.

## Ligatures

Code fonts draw `->` or `!=` as one sign, with a glyph per character still. `Ligatures` finds those glyphs:

```blood
let gids: Vec<u64> = [font.glyph_index(c) ?? 0 for c in "!=".chars()]
font.ligatures().apply(font, mut gids)
for gid in gids { let mask = font.rasterize(gid, 32.0)? }
```

It applies the `calt` feature, minus the substitutions that change how many glyphs there are.

## Color emoji

`font.picture(gid)` returns the PNG file that fonts such as Noto Color Emoji or Apple Color Emoji keep for
a glyph. Decode it with Blood's `image`.

## Limits

- It reads `.ttf`, `.otf` and the first font of a `.ttc`. A variable font is drawn at its default weight,
  and `CFF2` outlines and `COLR` emoji are not read.
- There is no hinting, kerning or shaping, so scripts that need it, such as Arabic, won't look right.
- A damaged font fails with `truetype.Error` instead of trapping.
