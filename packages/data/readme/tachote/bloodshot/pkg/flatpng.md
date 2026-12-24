# flatpng

A PNG encoder for flat pictures: text, code, diagrams, user interfaces. It is pure Blood (`caps: []`).

It looks for repeated *pixels* instead of repeated bytes, so a letter drawn twice or a stretch of
background costs almost nothing. It can also take the picture in bands, so it never has to be in
memory whole.

```sh
blood pkg add github:tachote/bloodshot@v0.1.0 --name flatpng --path pkg/flatpng
```

## A whole picture

Pixels are sRGB, one `u32` each. `flatpng.pixel` makes them.

```blood
let red = flatpng.pixel(220, 38, 38)
let white = flatpng.pixel(255, 255, 255)
let pixels: Vec<u32> = []
for y in 0..64u64 {
    for x in 0..64u64 { pixels.push(if (x / 8 + y / 8) % 2 == 0 { red } else { white }) }
}
let file = flatpng.encode(64, 64, pixels)
```

## In bands

Give `rows` as many rows at a time as you like. The slice starts with a copy of the last row of the
previous call, because matches may point back to it. On the first call that row is ignored, but it
must be there.

```blood
let width: u64 = 640
let height: u64 = 48000
let e = flatpng.Encoder.new(width, height)
let band: Vec<u32> = Vec.filled(width * 2, 0)
for y in 0..height {
    // Row 0 of the band is the previous row; row 1 is the new one.
    band.copy_within(0, width, width)
    for x in 0..width { band[width + x] = flatpng.pixel((y / 200).to_u8(), 0, 0) }
    e.rows(band)
}
let file = e.finish()
```

`paint.Canvas` keeps its pixels in this layout: pass `canvas.pixels` to `rows`, or `canvas.rows()` to
`encode`.

## With alpha

`Encoder.with_alpha(width, height)` takes pixels with their opacity in the top byte (`0xAABBGGRR`), not
multiplied into the color:

```blood
let e = flatpng.Encoder.with_alpha(2, 1)
// The first row is the one before, as above. Then a solid red and nothing at all.
e.rows([0u32, 0, 0xff0000ff, 0])
let file = e.finish()
```

## When not to use it

- Rows are stored unfiltered, so photographs come out larger than with an encoder that filters. Use
  Blood's `image` for those.
- There is no palette or 16-bit color.
- Pictures go up to 65535 pixels wide and 65534 tall. Sizes that don't add up trap.
