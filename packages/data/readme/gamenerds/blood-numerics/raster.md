# raster

Drawing and filters for pictures. Pixels are those of OpenCV 5.1.0 on Apple Silicon, bit by bit, in all the 54 comparisons of the tests.

```blood
let m = raster.Mask.new(64, 64)
raster.disc(mut m, raster.Pt { x: 32, y: 32 }, 20, 0, raster.grey(255.0))
raster.line(mut m, raster.Pt { x: 0, y: 0 }, raster.Pt { x: 63, y: 63 }, 3, 0, raster.grey(255.0))
```

`Mask` holds bytes of one channel, `Image` numbers in single precision with one to four channels.

| Here | OpenCV |
| --- | --- |
| `line`, `polyline`, `disc`, `polygon` | `line`, `polylines`, `circle` (filled), `fillPoly`; smooth edges (`LINE_AA`) in a `Mask`, hard ones in an `Image` |
| `Image.blurred` | `GaussianBlur` with a size of (0, 0) |
| `Image.shrunk`, `Mask.halved` | `resize` with `INTER_AREA`, by a whole number |
| `Image.resized`, `Image.grown_cubic` | `resize` with `INTER_LINEAR`, `INTER_CUBIC` |
| `Image.remapped`, `Image.warped` | `remap`, `warpAffine`, linear |
| `Mask.distances` | `distanceTransform`, `DIST_L2`, 5 |
| `Mask.parts` | `connectedComponents` with 4 neighbours |
| `Mask.eroded` | `erode` with a square |

Reading and writing of picture files is not here; Blood's own `image` package does that.
