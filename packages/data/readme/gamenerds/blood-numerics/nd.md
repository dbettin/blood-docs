# nd

Arrays of any number of dimensions, and most of what numpy does with them.

```blood
let a = nd.arange(0.0, 12.0, 1.0).reshape([3, 4])
let b = a.with(.Mul, 2.0).add(a.max_axis(0))      // a * 2 + a.max(axis=0)
let corner = a.slice([.To(2), .From(-2)])         // a[:2, -2:]
let g = nd.matmul(a, a.t())                       // a @ a.T
let spread = a.std_axis(-1, 1)                    // a.std(axis=-1, ddof=1)
let high = nd.where(a.is(.Greater, nd.scalar(5.0)), a, nd.scalar(0.0))
```

What is here: broadcasting, slices, reductions, elementwise maths, sorting and sets, statistics and quantiles, histograms, `linalg`, `fft`, `einsum`, padding, polynomials of six families, windows, `interp`, `gradient`, `.npy`, `.npz` and text files, the methods of functions (`add.reduceat` is `a.reduce_at(.Add, at, axis)`), and printing as numpy prints.

## What differs from numpy

- Blood has no operators of your own, so `a + b` is `a.add(b)` and `a[1:3]` is `a.slice([.Span(1, 3)])`. `a == b` compares whole arrays.
- The type of the elements is part of the type of the array: `nd.Array<f64>`, `nd.Array<i64>`, `nd.Array<bool>`. Maths works on `f64`, `f32`, `i64` and `fourier.Complex`.
- A slice or a transposed array is a copy, not a view.
- Shapes that do not fit stop the program.

## How it was checked

numpy 2.5.5's own tests ran with a recorder around its functions, and its functions that those tests do not call by name got cases of their own. All the calls were made again here:

| | Calls | Same answer | numpy's own answer is wrong | Not offered here |
| --- | --- | --- | --- | --- |
| From numpy's tests | 49,420 | 49,343 | 2 | 75 |
| Cases of their own | 17,109 | 17,109 | 0 | 0 |
| Larger arrays, to 131,072 numbers | 127,575 | 127,241 | 0 | 334 |

- "Same" means to about 9 digits, and to 6 for `float32`. Factors of matrices may differ in sign, so for these the product counts.
- Of the calls not offered, 73 ask `iscomplexobj` about text or objects. One sorts text and one looks for `None`. The 334 ask `searchsorted` for its `sorter`.
- numpy's two: `digitize` loses the last bits of whole numbers above 2^53, and `lstsq` with a negative `rcond` returns rounding noise.
- Not recorded: `float16`, `complex64`, `longdouble`, text, dates, objects, records, masked arrays, and calls that raise an error.

About 4,100 of the calls are kept as tests in [`nd_check`](../nd_check).

## Speed

Milliseconds, the best of 14, on an Apple Silicon laptop with 14 cores. numpy uses one core, except in Apple's matrix library.

| | Blood, one core | Blood, many cores | numpy |
| --- | --- | --- | --- |
| add, 10M numbers | 4.8 | 4.7 | 4.4 |
| `a * 2 + 1`, 10M | 10.2, or 4.8 with `mul_add` | 4.6 | 5.7 |
| `sin`, 1M | 2.8 | 0.7 | 5.3 |
| `exp`, 1M | 1.3 | 0.6 | 5.1 |
| sum, 10M | 1.0 | 0.3 | 1.2 |
| sort, 1M | 8.9 | | 29.5 |
| argsort, 1M | 76, or 10 with `argsort_f64` | | 99 |
| histogram, 1M | 1.0 | | 23.6 |
| quantile, 1M | 1.5 | | 6.7 |
| `where`, 1M | 0.68 | | 0.55 |
| fft, 1M | 14.0 | 4.3 | 12.8 |
| fft of 1000 rows | 4.7 | 1.1 | 3.8 |
| matrix product, 1000 × 1000 | 35 | 5.4 | 2.2 |
| `eigh`, 500 × 500 | 51 | | 11 |

Over the 169 cases of [`wide_bench`](../wide_bench), with a margin of 5%:

| | Blood is faster | Equal | numpy is faster |
| --- | --- | --- | --- |
| One core | 95 | 10 | 64 |
| With the `par_` calls | 102 | 10 | 57 |
| With [`accel`](../accel) as well | 115 | 19 | 35 |

Blood gains most on small arrays, sorting, statistics and maths. numpy leads in matrix work, because it hands that to Apple's library. [`accel`](../accel) calls the same library.

The calls that start with `par_` use many cores and need `std.tasks.Tasks`.

## Not here

Arrays of objects, text, dates or records, masked arrays, memory maps, questions about types (`can_cast`, `result_type`), `f2py`, the C API, and pickles.
