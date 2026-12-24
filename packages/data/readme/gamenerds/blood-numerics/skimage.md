# skimage

Image processing as scikit-image has it: colours, drawing, exposure, filters, morphology, measurements, features, segmentation, warps, restoration, registration and region graphs.

```blood
let smooth = skimage.gaussian(image, [1.0, 1.0])
let level = skimage.threshold_otsu(skimage.histogram(smooth, 256, .None))
let bright = smooth.is(.Greater, nd.scalar(level))
let (labels, count) = skimage.label(bright.to_i64(), 0, 2)
let regions = skimage.regionprops(labels, .None, [1.0, 1.0])
let small = skimage.resize(image, [30, 50], .Auto)
```

Images are `nd.Array<f64>` with the channels last, masks are `nd.Array<bool>`, labels are `nd.Array<i64>`. Transforms are plain matrices.

## How it was checked

scikit-image 0.26.0's own tests ran with a recorder around the functions. The recorder does not see classes, rank filters and functions that the tests do not call by their public name, so these got cases of their own.

| | Calls | Same answer | The original's answer is no measure | Not offered here |
| --- | --- | --- | --- | --- |
| From scikit-image's tests | 6,837 | 6,710 | 31 | 96 |
| Cases of their own | 2,606 | 2,603 | 3 | 0 |

- All 96 calls not offered read or write files, or keep a stack of them.
- For 22 of the 31, the original's own answer moves as much when its input changes in the last bits. The others draw numbers without the seed (7) or miss the best split in `float32` (2).
- The 3 are BRIEF with `mode='uniform'`, which reads pixels outside of the image.

1,619 of all these are kept as tests in [`image_check`](../image_check).

Four functions of scikit-image 0.26.0 have mistakes that are not copied. The calls above were compared with a version in which they are corrected:

- `unsharp_mask` with `channel_axis=-1` gives wrong numbers; `channel_axis=2` is right ([reported](https://github.com/scikit-image/scikit-image/issues/7264)).
- `denoise_bilateral` reads its table of weights with the wrong width ([reported](https://github.com/scikit-image/scikit-image/issues/8433)).
- `denoise_tv_bregman` carries state from one channel into the next.
- `random_walker` shifts its equations by one when a seed has no neighbours to solve for.

## Speed

Milliseconds for a picture of 512 × 512, the best of five, one core, Apple Silicon.

| | Blood | scikit-image |
| --- | --- | --- |
| `resize` to 300 × 300 | 4.9 | 2.5 |
| `rgb2lab` | 15 | 13 |
| `canny` | 15 | 12 |
| `watershed` | 21 | 28 |
| `slic`, 100 | 104 | 89 |
| `find_contours` | 2.3 | 19 |
| `hog` | 9.3 | 27 |
| `denoise_nl_means` | 543 | 303 |
| `orb` | 69 | 49 |
| `sift` | 133 | 160 |

## Not here

Reading and writing of files, the viewer, sample pictures, anything that draws a plot, the `Cascade` face detector, `learn_gmm` and the trainable segmenter, which need scikit-learn.

Some things go by another name: all of `filters.rank` is `rank(image, footprint, .Median)` and so on, the path finders of `graph` are `cheapest_paths`, and `PiecewiseAffineTransform` is `piecewise_affine`. `denoise_wavelet` takes a wavelet, such as `daubechies(4)` or `orthogonal(filter)`, instead of a name.
