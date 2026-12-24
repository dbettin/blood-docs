# blood-numerics

Numerical packages for [Blood](https://github.com/anomalyco/blood), in Blood alone: no C, no Python. Only the optional [`accel`](accel) calls a system library. Each follows a well-known library or a part of it and is checked against its results.

They are not numpy, scipy, scikit-image or OpenCV, and have no link with those projects. Each README says what is missing and how the package was checked.

| Package | What it does | Follows | Licence |
| --- | --- | --- | --- |
| [`nd`](nd) | Arrays of any number of dimensions: maths, statistics, sorting, linear algebra, files | `numpy` | BSD-3-Clause |
| [`ndimage`](ndimage) | Filters, warps, morphology and measurements in any number of dimensions | `scipy.ndimage` | BSD-3-Clause |
| [`skimage`](skimage) | Image processing, from colours to segmentation | scikit-image | BSD-3-Clause and others, see its `LICENSE` |
| [`linalg`](linalg) | Linear algebra on plain lists | `numpy.linalg` | BSD-3-Clause |
| [`accel`](accel) | `linalg` on Apple's Accelerate library, for macOS | `numpy.linalg` | BSD-3-Clause |
| [`nprand`](nprand) | Random numbers: the same seed gives the same numbers as numpy | `numpy.random` | BSD-3-Clause, MIT, NCSA |
| [`fourier`](fourier) | Fourier transforms of any length, in 1D and 2D | `numpy.fft` | BSD-3-Clause |
| [`curves`](curves) | Smooth curves through points | scipy's `PchipInterpolator`, `CubicSpline` | BSD-3-Clause |
| [`mcubes`](mcubes) | A mesh of the surface in a volume | scikit-image's `marching_cubes` | BSD-3-Clause |
| [`raster`](raster) | Lines, polygons, blur, resize, warps, distances | OpenCV's `imgproc` | Apache-2.0 |

## Install

`linalg`, `nprand`, `curves` and `mcubes`:

```sh
blood pkg add github:gamenerds/blood-numerics@v0.2.1 --path linalg --name linalg
blood pkg lock
```

`fourier` and `raster` use many cores and want `--caps Scheduler` as well. `accel` wants `--allow-ffi`.

`nd`, `ndimage` and `skimage` stand on other packages here that use many cores, and Blood asks you to allow each. For `nd`, put this in your `package.blood` and run `blood pkg lock`:

```blood
deps: [
    Dep { name: "nd", source: .Git { url: "https://github.com/gamenerds/blood-numerics.git", tag: "v0.2.1", path: "nd" }, caps: [.Scheduler] }
]
grants: [
    Grant { via: ["nd", "fourier"], caps: [.Scheduler] }
]
```

`ndimage` needs a grant for `fourier` and `nd`, `skimage` for `fourier`, `nd` and `ndimage`. If one is missing, `blood pkg add` prints the line.

Tested with Blood 0.0.22 on macOS (Apple Silicon).

## Tests

```sh
blood check
blood test raster
```

The tests are ported from the libraries, for the calls that exist here, or compare with numbers those libraries gave. The recorded calls in `nd_check` and `image_check` come from the tests of numpy, scipy and scikit-image, under the licences in [`nd`](nd/LICENSE), [`ndimage`](ndimage/LICENSE) and [`skimage`](skimage/LICENSE).
