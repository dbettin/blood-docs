# nprand

The random numbers of `numpy.random.default_rng(seed)`: PCG64, seeded the same way, so the same seed gives the same numbers. `RandomState` does the same for `numpy.random.RandomState` and `numpy.random.seed`.

```blood
let g = nprand.default_rng(42)
let a = g.random()                  // 0.7739560485559633
let b = g.normal(0.0, 1.0)
let c = g.integers(0, 10)
let d = g.sample(100, 5)            // five different numbers below 100
```

| Here | numpy |
| --- | --- |
| `random`, `uniform` | the same names |
| `standard_normal`, `normal` | the same names |
| `standard_normal_f32` | `standard_normal(dtype=float32)` |
| `exponential` | the same name |
| `integers(low, high)` | `integers(low, high)` |
| `choice(shares)` | `choice(n, p=shares)`, one at a time |
| `sample(n, count)` | `choice(n, count, replace=False)` |
| `sample_by(shares, count)` | `choice(n, count, p=shares, replace=False)` |
| `shuffle`, `permutation` | the same names |
| `gamma`, `beta`, `chisquare`, `f`, `standard_t`, `standard_cauchy`, `pareto`, `weibull`, `power`, `laplace`, `gumbel`, `logistic`, `lognormal`, `rayleigh`, `triangular`, `wald`, `vonmises` | the same names |
| `poisson`, `binomial`, `negative_binomial`, `geometric`, `logseries`, `zipf`, `hypergeometric` | the same names |
| `multinomial`, `multivariate_hypergeometric`, `dirichlet` | the same names |
| `SeedSequence.new`, `words`, `spawn` | `SeedSequence(entropy)`, `generate_state`, `spawn` |

`RandomState` has `random`, `uniform`, `standard_normal`, `normal`, `exponential`, `gamma`, `randint`, `shuffle`, `permutation` and `sample`.

Not here: `multivariate_normal`, `method="count"` of the multivariate hypergeometric, and the bit generators Philox and SFC64. Not for secrets.
