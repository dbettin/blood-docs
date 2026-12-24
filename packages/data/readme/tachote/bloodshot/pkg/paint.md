# paint

A small CPU canvas: fills, rounded rectangles, strokes, discs, drop shadows and coverage masks, all
anti-aliased. It also has the color math for readable text. It is pure Blood (`caps: []`).

```sh
blood pkg add github:tachote/bloodshot@v0.1.0 --name paint --path pkg/paint
```

```blood
let c = paint.Canvas.new(400, 240, paint.rgb(0xe8eaed))
let card = paint.Rect { x0: 40, y0: 40, x1: 360, y1: 200 }
c.shadow(card, 12.0, paint.Shadow { offset: 6, spread: 24.0, peak: 0.3, power: 2.0 })
c.fill_rounded(card, 12.0, paint.rgb(0x1e1e2e), 1.0)
c.stroke_rounded(card, 12.0, 2.0, paint.rgb(0x89b4fa))
c.disc(80.0, 80.0, 10.0, paint.rgb(0xf38ba8))
```

Draw the shadow before the shape: it is only worked out near the edges, and the shape must cover the
rest.

`stamp` paints a color through a mask of one byte per pixel, such as a glyph from
[`truetype`](../truetype). [`flatpng`](../flatpng) turns the result into a file:

```blood
let file = flatpng.encode(c.width, c.height, c.rows())
```

## Tall pictures

A canvas can hold one band of a larger picture. Coordinates stay those of the picture and the rest is
clipped, so the same drawing code runs once per band:

```blood
let c = paint.Canvas.new(width, 0, paint.WHITE)
let e = flatpng.Encoder.new(width, height)
let y: u64 = 0
while y < height {
    let n = std.num.min(64, height - y)
    c.move_down(y.to_i64(), n)
    scene(mut c)
    e.rows(c.pixels)
    y += n
}
```

`move_down` leaves old pixels in the band, so `scene` has to paint all of it.

## Pictures, gradients and clear backgrounds

- `paint.Picture.from_rgba(width, height, rgba)` holds a picture with alpha, `resized` shrinks it, and
  `canvas.place(x, y, picture, veil, fade)` paints it, moved toward the color `veil` by `fade` (0 to 1).
- `canvas.cover(picture, width, height, rect)` paints a picture as the background of a `width` by `height`
  scene: it fills it whole, cut to fit and smoothed. Only the part inside `rect` is painted.
- `canvas.fill_across(a, b)` fills the canvas with a gradient from left to right.
- `paint.see_through(black, white, mut out)` finds the alpha of a scene: paint it once on black and once
  on white, and it returns what lets the background through. `flatpng.Encoder.with_alpha` takes the result.

## Color

- `paint.contrast(a, b)` is the WCAG 2 contrast ratio.
- `paint.readable(fg, bg)` returns `fg`, moved toward black or white until it reaches 4.5:1 on `bg`.

Colors are opaque and mix in sRGB space, as browsers do.
