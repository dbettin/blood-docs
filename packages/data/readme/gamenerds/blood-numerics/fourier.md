# fourier

Fourier transforms of any length. Lengths made of small prime factors are fastest. One with a large prime factor takes about three times as long as its neighbours.

```blood
let x = [fourier.complex(1.0, 0.0), fourier.complex(2.0, 0.0), fourier.complex(3.0, 0.0)]
let z = fourier.fft(x)
let back = fourier.ifft(z)
```

`fft`, `ifft`, `fft2`, `ifft2` scale as numpy does by default: nothing forwards, `1 / n` backwards. `rfft` and `irfft` are for real numbers. `Plan.new(n)` and `RealPlan.new(n)` keep what is worked out for a length, for many transforms of it, and `par_run` and the `par_*_batch` calls use many cores. `frequency(i, n)` is `n * fftfreq(n)[i]`.

Results agree with numpy to rounding, not bit by bit. Not here: more than two dimensions ([`nd`](../nd) has them), `norm`, single precision.
