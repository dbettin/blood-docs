# flatwebp

A lossless WebP encoder for flat pictures: text, code, diagrams, user interfaces. It is pure Blood
(`caps: []`), and pictures of code come out at about a third of their size as PNG.

It has the same functions as [`flatpng`](../flatpng) and takes the same pixels, so a program that writes
one can write the other.

```sh
blood pkg add github:tachote/bloodshot@v0.1.0 --name flatwebp --path pkg/flatwebp
```

## A whole picture

Pixels are sRGB, one `u32` each: `0xBBGGRR`.

```blood
let pixels: Vec<u32> = []
for y in 0..64u64 {
    for x in 0..64u64 { pixels.push(if (x / 8 + y / 8) % 2 == 0 { 0x2626dcu32 } else { 0xffffffu32 }) }
}
let file = flatwebp.encode(64, 64, pixels)
```

## In bands

Give `rows` as many rows at a time as you like. The slice starts with a copy of the last row of the
previous call. On the first call that row is ignored, but it must be there.

```blood
let width: u64 = 640
let height: u64 = 9600
let e = flatwebp.Encoder.new(width, height)
let band: Vec<u32> = Vec.filled(width * 2, 0)
for y in 0..height {
    // Row 0 of the band is the previous row; row 1 is the new one.
    band.copy_within(0, width, width)
    for x in 0..width { band[width + x] = (y / 40).to_u32() }
    e.rows(band)
}
let file = e.finish()
```

The encoder keeps up to 800,000 pixels to find repetitions in, and a list of what it found. The file is
made in `finish`, because the format puts its codes first.

## With alpha

`Encoder.with_alpha(width, height)` takes pixels with their opacity in the top byte (`0xAABBGGRR`), not
multiplied into the color.

## When not to use it

- It leaves out the format's predictors, so photographs come out larger than with libwebp. Pictures of
  code are about 40% larger than libwebp's.
- It writes no lossy WebP, animations or metadata.
- Pictures go up to 16383 pixels a side, which is as far as the format goes. Sizes that don't add up
  trap.
