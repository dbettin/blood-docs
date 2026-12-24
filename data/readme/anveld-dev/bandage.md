<div align="center">

<h1>
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/banner.png">
    <img src="assets/banner.gif" width="960" alt="bandage">
  </picture>
</h1>

**Stop the bleeding in your Blood codebase.**

A code analyzer for [Blood](https://blood-lang.org), written in Blood. Finds dead code, unused dependencies,<br>
import cycles, repeated code and hard-to-follow functions.

[Quickstart](#quickstart) · [What it finds](#what-it-finds) · [CI](#in-ci) · [Configure](#configure)

[![CI](https://github.com/anveld-dev/bandage/actions/workflows/ci.yml/badge.svg)](https://github.com/anveld-dev/bandage/actions/workflows/ci.yml)
![Blood 0.0.22](https://img.shields.io/badge/Blood-0.0.22-dc1f3a)
[![License: MIT](https://img.shields.io/badge/license-MIT-dc1f3a)](LICENSE)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/demo-dark.svg">
  <img src="assets/demo-light.svg" alt="bandage on a small shop project: two unused functions, an unused dependency, and two namespaces that use each other in a loop. Each comes with a file, a line and a fix.">
</picture>

</div>

The project above passes `blood check`. It still has two unused functions, an unused dependency
and an import cycle.

- **Fast.** All 3.9 million lines of Blood's own repository in about 0.2 seconds, on a 16-core desktop.
  There's no cache to warm up.
- **No build required.** bandage works offline, even with type errors. If it can't read a file,
  it reports the problem and keeps going.
- **Conservative by design.** If bandage can't tell whether a definition is used, it stays quiet.
  [See how it did against the compiler](#can-i-trust-it).
- **Repeatable results.** Findings have stable IDs and every rule suggests a fix. Get the same
  results as text, JSON, SARIF or GitHub annotations.

## Quickstart

Download a [release](https://github.com/anveld-dev/bandage/releases) for `linux-x86_64`, `linux-arm64`
or `macos-arm64`. It runs without Blood or Clang.

```sh
curl -fsSL https://github.com/anveld-dev/bandage/releases/latest/download/bandage-linux-x86_64.tar.gz | tar xz bandage
```

Linux needs glibc 2.34 or newer, as in Ubuntu 22.04, and an x86-64 processor needs AVX2.

<details>
<summary>Build it yourself</summary>

You need Blood 0.0.22, Clang 16 or newer and lld. Install Clang and lld with
`sudo apt install clang lld`. Set `BLOOD_CC` to select a different Clang.

```sh
git clone https://github.com/anveld-dev/bandage.git && cd bandage
blood pkg fetch                # fetch dependencies from Blood's repository
blood build --release          # writes ./bandage
```

</details>

Put `./bandage` on your `PATH`. From a Blood project, try any of these commands.

```sh
bandage                        # run all checks, count complex functions
bandage src/app                # report only findings under src/app
bandage dead-code              # or: architecture, duplication, complexity
bandage audit                  # only what your change made worse
bandage watch                  # report what changed after each save
bandage trace app.parse        # why is this alive?
bandage explain unused-export  # see an example, caveats and a fix
```

By default, bandage exits with `0` for no errors, `1` for one or more errors and `2` if it couldn't run.

### Why is this function still in use?

`bandage trace` shows how an entry point reaches a definition, or tells you there's no path.

```console
$ bandage trace shop.pricing.discount
function shop.pricing.discount  src/pricing.blood:4
  live: production code reaches it
  root shop.main  main.blood:4
    -> shop.cart.total  src/cart.blood:6
    -> shop.pricing.discount  src/pricing.blood:4
  used by 1
    shop.cart.total  src/cart.blood:12
```

## What it finds

| Check | What it reports |
| --- | --- |
| 🩸 **Dead code** | Unreachable functions, types, constants, services and files. Unused enum variants, unread struct fields, exports unused in the workspace and definitions only tests reach |
| 📦 **Dependencies** | Unused, unlisted or test-only dependencies |
| 🕸️ **Architecture** | Package and namespace cycles, violations of your layer and boundary rules, and use of another package's `.internal` |
| 👯 **Duplication** | Repeated blocks and whether the share of repeated lines exceeds your limit |
| 🧠 **Complexity** | Functions over your cognitive complexity limit |

`bandage explain` lists every rule and its default severity.

**What about `blood lint --dead`?** Run both. Use bandage on every save and pull request,
and the compiler for occasional cleanups.

If five functions are called `parse`, the compiler knows which one a call means. bandage mostly goes by
name, so one live call can keep all five alive. On Blood's own repository at 0.0.22, the compiler listed 1,595
dead definitions. bandage marked 99 as dead, flagged 242 more as unused exports or test-only,
and missed 1,254. The compiler agreed on [all 1,438 definitions](#can-i-trust-it) that bandage
marked dead or test-only.

| | bandage | `blood lint --dead` |
| --- | --- | --- |
| Unused struct fields, enum variants and dependencies | Checks all three | No |
| Code with type errors | Works | Has to compile first |
| Report only what got worse | `bandage audit` | No |
| Time on Blood's repository | About 0.2 s, every run | As fast when nothing changed, minutes on a first run or after a change |

## In CI

**Check a pull request.** `audit` compares the whole project before and after your change. Delete
the last call to a function and it reports the newly dead function, even in a file you didn't touch.
Check out the full Git history so `audit` can find the merge base.

```sh
bandage audit --base origin/main --format github
```

**Start from a baseline.** Save today's findings once. On later runs, use the baseline to catch
new or worse findings.

```sh
bandage --save-baseline bandage-baseline.json
bandage --baseline bandage-baseline.json
```

Use `--format sarif` for code scanning or `--format json` for scripts.

## Configure

Configuration is optional. Run `bandage init` to write a `bandage.toml` with the defaults commented
out. This example limits use of `bsqlite` to `app.store` and treats unused variants as errors.

```toml
layers = ["app.view", "app.logic", "app.store"]   # each may use only the ones after it

[[boundary]]
to = "bsqlite"
only_from = ["app.store"]
reason = "queries live in one place"              # printed with each violation

[rules]
unused-variant = "error"

[complexity]
max = 25
```

To suppress a finding, give a reason on the line above it. bandage flags comments that no longer
suppress anything.

```blood
// bandage-ignore-next-line unused-function -- called from the generated bindings
pub fn on_load() { }
```

## Can I trust it?

We checked bandage's findings against the compiler across Blood's 149 packages, 5,677 files
and 3.9 million lines.

| Finding | Count | Compiler disagreed |
| --- | ---: | ---: |
| Dead function, type, const or service | 99 | **0** |
| Only tests use it | 1,339 | **0** |
| Export unused in the workspace (warning) | 2,522 | 18 |

The compiler generates code that uses those 18 exports. Check for generated code and callers outside
your workspace before removing a public export.

Run `tools/oracle WORKSPACE` to check your own workspace.

## Develop

```sh
blood test && blood lint && ./bandage   # yes, it runs on itself
tools/cli-test                          # the built binary, end to end
tools/compare OLD NEW WORKSPACE         # what two builds disagree on
tools/watch-test WORKSPACE              # `watch` against fresh runs
tools/lexer WORKSPACE                   # the lexer against a slow, plain one
```

**When Blood has a new version,** run `tools/update-blood`. It moves the pin, runs every check and shows
what changed on Blood's own source.

**To release,** note what changed under `Unreleased` in [the changelog](CHANGELOG.md), run
`tools/release 0.2.0`, then commit and push to `main`. [The workflow](.github/workflows/release.yml) tests
all three platforms, then tags and publishes. If one fails, nothing is published, and the next push tries
again.

## License

[MIT](LICENSE)
