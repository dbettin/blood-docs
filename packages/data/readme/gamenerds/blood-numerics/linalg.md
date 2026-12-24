# linalg

Linear algebra in Blood alone, on plain lists of `f64`, row after row.

```blood
let a: Vec<f64> = [4.0, 1.0, 1.0, 3.0]
let x = linalg.solve(a, [1.0, 2.0], 2, 1)?    // 2 by 2, one right side
let e = linalg.eigh(a, 2)?                    // e.values, and e.rows: vector i is row i
```

`matmul`, `lu`, `solve`, `inv`, `det`, `slogdet`, `cholesky`, `qr`, `eigh`, `eig`, `svd`, `lstsq`, `pinv`, `matrix_rank`, `matrix_power`, `cond`, `norm`.

[`nd`](../nd) offers the same on arrays, for complex numbers too, and for stacks of matrices.

It uses one core. Milliseconds, the best of 14, against numpy with Apple's matrix library:

| | Blood | [`accel`](../accel) | numpy |
| --- | --- | --- | --- |
| product, 1000 × 1000 | 35 | 2.3 | 2.2 |
| LU, 1000 | 19 | 3.5 | 2.8 |
| solve, 1000 | 20 | 2.8 | 4.7 |
| inverse, 1000 | 52 | 6.7 | 9.6 |
| Cholesky, 1000 | 13 | 1.8 | 2.6 |
| QR, 1000 | 68 | 19 | 22 |
| `eigh`, 500 | 51 | 10 | 11 |
| `svd`, 500 | 94 | 16 | 17 |
| `eig`, 500 | 199 | 65 | 65 |

`accel` calls the same library that numpy uses on a Mac.
