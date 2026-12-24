# curves

Smooth curves through points in one dimension.

```blood
let c = curves.pchip([0.0, 1.0, 2.0, 4.0], [0.0, 1.0, 1.5, 1.0])?
let y = c.at(1.5)
let s = c.slope(1.5)
```

- `pchip`: rises and falls only where the points do. As scipy's `PchipInterpolator`.
- `spline`: bends as evenly as it can. As scipy's `CubicSpline` with `not-a-knot`.

`at` runs on beyond the ends, `held` stays level there. `x` must rise from point to point, else `curves.Error`.
