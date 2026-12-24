# blood-graphics

English | [简体中文](README.zh-CN.md)

Software graphics for Blood: framebuffer rendering, 3D modelling with OBJ export, and a Qt-style UI layer rendered to images — one package, exported by module.

Headless-first: everything renders to memory/files, so agents can verify output in tests.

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
blood pkg add github:monikalnbo/blood-graphics@v0.1.0
# or vendor locally with blood-pip:
blood-pip install blood_graphics --target my-app
```

## Modules

| Module | File | API size |
|---|---|---|
| `blood_graphics.render` | `render.blood` | 22 public items |
| `blood_graphics.model` | `model.blood` | 38 public items |
| `blood_graphics.ui` | `ui.blood` | 45 public items |

Call functions by qualified name, e.g. `blood_graphics.<module>.function(...)`.
There are no imports in Blood.

## Example

```blood
let canvas = blood_graphics.render.Canvas.new(320, 240, blood_graphics.render.Color.black())
canvas.fill_circle(160, 110, 46, blood_graphics.render.Color.new(240, 180, 60))
canvas.save_ppm("demo.ppm")?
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
