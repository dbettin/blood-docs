# accel

Apple's Accelerate library behind the calls of [`linalg`](../linalg), for macOS. It is the library that numpy uses on a Mac.

```blood
provide { accel.Accelerate } {
    let x = accel.solve(a, b, n, 1)?
}
```

`dot`, `matvec`, `matmul`, `lu`, `solve`, `inv`, `cholesky`, `qr`, `eigh`, `svd`, `eig`. The package needs `allow_ffi: true` where it is used. Nothing else here depends on it.

[`par_check`](../par_check) compares it with `linalg` for sizes up to 517.
