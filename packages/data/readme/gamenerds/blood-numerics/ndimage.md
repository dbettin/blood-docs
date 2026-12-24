# ndimage

Filters, warps, morphology and measurements for images of any number of dimensions, as `scipy.ndimage` has them. Works on [`nd`](../nd) arrays.

```blood
let smooth = ndimage.gaussian_filter(a, [2.0, 2.0], mode: .Nearest)
let turned = ndimage.rotate(a, 30.0, (1, 0), false, order: 3)
let (labels, count) = ndimage.label(mask, ndimage.generate_binary_structure(2, 1))
```

`labeled` does the work of `labeled_comprehension`, `generic_filter` that of `vectorized_filter`, and `gaussian_filter` with a sigma of 0 along the other dimensions that of `gaussian_filter1d`.

Results are `f64`. Where scipy keeps whole numbers and lets them wrap round, `cells: .Unsigned(8)` and so on does the same.

## How it was checked

scipy 1.18.1's own tests ran with a recorder around the functions. Of the 6,188 recorded calls, 6,167 give the same answer. For the other 21 scipy's own answer is wrong or left open:

- `distance_transform_cdt` with a metric of your own (10 calls). scipy reads its bytes as if they were `bool` or `int8`, so any other type gives wrong distances.
- `median_filter` of numbers with `nan` among them (9). The answer changes from call to call.
- `white_tophat` of a `bool` image with a structure (2).

336 more cases for the functions that its tests do not call by name all agree. 849 of the calls are kept as tests in [`image_check`](../image_check).

## Speed

Milliseconds for a picture of 512 × 512, the best of five, one core, Apple Silicon.

| | Blood | scipy |
| --- | --- | --- |
| `gaussian_filter`, 3 | 3.6 | 2.9 |
| `uniform_filter`, 9 | 3.5 | 1.5 |
| `median_filter`, 5 | 59 | 63 |
| `maximum_filter`, 9 | 4.1 | 3.9 |
| `convolve`, 7 × 7 | 3.0 | 6.8 |
| `rotate`, cubic | 13 | 13 |
| `distance_transform_edt` | 9.7 | 8.1 |
| `label` | 1.7 | 0.7 |
