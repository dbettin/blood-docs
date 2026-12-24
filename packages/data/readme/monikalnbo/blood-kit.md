# blood-kit

English | [简体中文](README.zh-CN.md)

General-purpose standard-library-plus for Blood: math, string, collections, JSON, time, random, log, crypto, schema validation, testing, eval and tracing — one package, exported by module.

The core package. If an AI agent writing Blood needs a common function, it is probably in here.

Blood is a language AI agents write code in, and most Blood code is
AI-generated with little human review. This package is designed for
that: predictable names, simple signatures, structured machine-readable
errors, copyable examples, deterministic behaviour, no hidden global
state, and inline tests as the specification (`blood test` verifies
every module). One big package on purpose — an agent does not care how
large a package is, only whether the function it needs works.

Tested on Blood 0.0.21 and 0.0.22 (CI matrix) (pre-alpha). Zero dependencies beyond `std`.

## Install

```sh
blood pkg add github:monikalnbo/blood-kit@v0.1.0
# or vendor locally with blood-pip:
blood-pip install blood_kit --target my-app
```

## Modules

| Module | File | API size |
|---|---|---|
| `blood_kit.math` | `math.blood` | 46 public items |
| `blood_kit.string` | `string.blood` | 15 public items |
| `blood_kit.collections` | `collections.blood` | 43 public items |
| `blood_kit.json` | `json.blood` | 28 public items |
| `blood_kit.time` | `time.blood` | 40 public items |
| `blood_kit.random` | `random.blood` | 15 public items |
| `blood_kit.log` | `log.blood` | 17 public items |
| `blood_kit.crypto` | `crypto.blood` | 11 public items |
| `blood_kit.schema` | `schema.blood` | 36 public items |
| `blood_kit.test` | `test.blood` | 18 public items |
| `blood_kit.eval` | `eval.blood` | 28 public items |
| `blood_kit.trace` | `trace.blood` | 20 public items |

Call functions by qualified name, e.g. `blood_kit.<module>.function(...)`.
There are no imports in Blood.

## Example

```blood
let v = blood_kit.math.Vec2.new(3.0, 4.0)
let len = blood_kit.math.Vec2.length(v)          // 5.0
let parsed = blood_kit.json.parse("{\"name\": \"lnbo\", \"n\": 42}")?
```

More copyable examples live in each module's inline tests.

## Tests

```sh
blood test   # runs every module's inline tests
```

CI (`.github/workflows/ci.yml`) runs the same on push and pull requests.

## Contributing

Pull requests are reviewed before merge. A PR must: pass `blood test`
(CI shows the status), explain what changed and why, and add or update
inline tests for new behaviour. AI assistance is welcome — disclose it
in the PR description.

### Early launch incentive

As an early launch incentive for early contributors: **three merged
PRs = $0.50**. Submit three PRs across the five Blood ecosystem
packages (blood-kit, blood-graphics, blood-net, blood-agent,
blood-pip); only PRs that pass CI and are merged count, trivial or
spam PRs do not. Rewards are paid out together by the maintainer,
lnbo, on the project's first anniversary. To claim yours, email
3874471438@qq.com and confirm the payout channel privately — please
do not post payment details in PRs or issues.

## Limitations & compatibility

- Blood is pre-alpha (tested 0.0.21 / 0.0.22): no back-compat before 1.0, APIs may need
  adjustment per Blood release. Only core language + `std` services are
  used, to stay portable.
- Blood ships official packages (`pkg/math`, `pkg/http`, `pkg/ui`, …)
  and a rich `std`. This is a lightweight, readable, agent-friendly
  alternative set, not a replacement for the official packages.
- Module-specific limits are documented at the top of each `.blood` file.

## License

APACHENC-1.0 (Apache License 2.0 + NO CLAUDE exclusion) — **source-available**,
not OSI open source. See [LICENSE](LICENSE).
