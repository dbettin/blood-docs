---
title: Using packages
description: blood pkg add fetches a package and records its exact version in package.lock.
---

Most packages come straight from a Git repository: Blood has no central registry.

## The manifest file

Each package has a `package.blood`. It holds a plain Blood value that the compiler reads with its own lexer, so the syntax and the error messages are the same as in your code. Only `name` is required:

```blood show title="package.blood"
Package { name: "app" }
```

With dependencies it looks like this:

```blood show title="package.blood"
Package {
    name: "app"
    entry: "app.main"                 // what `blood run` and `blood build` start
    deps: [
        Dep { name: "regex", source: .Blood }
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    ]
    test_deps: [Dep { name: "verify", source: .Blood }]
    grants: [
        Grant { via: ["http", "schedule"], source: .Blood, caps: [.Clock] }
        Grant { via: ["http", "tls"], source: .Blood, caps: [.Fs] }
        Grant { via: ["http", "tls.io"], source: .Blood, caps: [.Fs, .Net] }
    ]
}
```

A `Dep` names a package you use, where it comes from and which capabilities (permissions such as `.Fs` or `.Net`) it gets. A `Grant` approves capabilities for a package further down the chain, one that your dependencies pull in. [Package format](package-format) lists every field of `package.blood`, `workspace.blood` and `package.lock`.

## Several packages in one project

A `workspace.blood` at the top of a project groups its packages. Members depend on each other by name and share one lock file and one compiler version. `blood new --workspace` creates one:

```blood show title="workspace.blood"
Workspace { members: ["app", "pkg/*"] }
```

A command run at the root covers every member unless you name what to check or test. Since 0.0.29, when you name one, `blood check`, `blood test` and `blood build` load only that member and what it depends on, so they finish sooner in a large workspace. If `blood build` then can't find a name that lives in a member it didn't load, it says which member.

Keep programs and libraries in separate members. A member that another member lists in `deps` is a library.

Since 0.0.26 a library's `main` is no longer a program root, even if its `entry` names it. That `main` gets no system services from `needs`, so `blood run` and `blood build` refuse it with `service_wiring`.

[Which `main` gets the system services](effects#which-main-gets-the-system-services) has the full rule. [Project conventions](conventions) shows how Blood's own repository arranges its members.

## blood pkg

The `pkg` subcommands are fast because they only edit manifests or the cache and never open the store.

### add

```sh
blood pkg add csv                                  # one of Blood's own packages
blood pkg add github:owner/repo@v1.0.0             # a Git tag
blood pkg add github:owner/repo --rev 3f2a...      # a full commit hash
blood pkg add https://git.example.com/geo.git --branch main
blood pkg add github:anomalyco/blood@v0.0.18 --path pkg/csv
blood pkg add ../shared                            # another package in the workspace
blood pkg add verify --test                        # into test_deps
```

| Flag | Effect |
|---|---|
| `--name NAME` | The name to add it under |
| `--test` | Add to `test_deps` |
| `--path DIR` | A subfolder of the repository |
| `--tag`, `--branch`, `--rev` | Which Git commit. One of them |
| `--hash HASH` | Require this content hash |
| `--caps Fs,Net,...` | The capabilities to grant on the `Dep` |
| `--allow-ffi` | Let it call C |
| `--allow-callback NAME` | Let it define one C callback. Repeatable |
| `--dry-run` | Show the change without writing it |
| `--offline` | Use only the local cache |

When a package needs capabilities you haven't granted, `add` changes nothing, prints the lines to paste and exits 3. `--caps` covers only the `Dep` line, so you still paste the grants yourself. Adding `sql.sqlite` with blood 0.0.28 printed this:

```text
pkg: authority approval required (no files modified)
  transitive dependency 'bsqlite' (via sql.sqlite -> bsqlite) requires caps: [.Clock, .Fs, .Random, .Stdio]
    grants:   Grant { via: ["sql.sqlite", "bsqlite"], source: .Blood, caps: [.Clock, .Fs, .Random, .Stdio] }
  transitive dependency 'sql' (via sql.sqlite -> sql) requires caps: [.Clock]
    grants:   Grant { via: ["sql.sqlite", "sql"], source: .Blood, caps: [.Clock] }
  direct dependency 'sql.sqlite' requires caps: [.Clock, .Fs, .Random, .Stdio]
    manifest: Dep { name: "sql.sqlite", source: .Blood, caps: [.Clock, .Fs, .Random, .Stdio] }
    flags:    --caps Clock,Fs,Random,Stdio
```

Paste them into the manifest, or rerun with the flags it names, then run `blood pkg lock`.

Blood's own packages always come from the release tag of the compiler you run. Because of that, `add` refuses `csv@ref`, `--tag`, `--branch` and `--rev` for them. To use another version, add it from Git, as in the `--path pkg/csv` line above.

A compiler you build from source between releases can still report the last version number while `std` has changed. To match that build, point each direct dependency at its full lowercase commit SHA. For `http`:

1. Change its `source` to `.Git { url: "https://github.com/anomalyco/blood.git", rev: "SHA", path: "pkg/http" }`.
2. Keep its `caps` and your grants.
3. Run `blood pkg lock`.

Other packages from the same repository then follow that commit.

### remove, update, lock, fetch

```sh
blood pkg remove csv [--test] [--dry-run] [--offline]
blood pkg update [NAME] [--dry-run] [--offline]   # move to the newest allowed versions
blood pkg lock [--offline]                        # write package.lock from the manifests
blood pkg fetch [--offline]                       # download everything locked
```

`remove` also deletes the `Grant` lines nothing needs any more. If a package in `package.lock` isn't on your machine, `check`, `test`, `build` and `run` download it, so you rarely need `fetch` outside CI. You do have to run `blood pkg lock` after you edit `deps` by hand.

### why, search and info

`why` shows every chain of dependencies that pulls a package in, along with what the package is allowed to do:

```text
$ blood pkg why tls
tls 0.1.0
  source: https://github.com/anomalyco/blood.git, rev=635fdfc3b31d, path=pkg/tls, blake3:6c315a5e…
  caps: [.Fs]
  allow_ffi: false
  chains:
    probe -> http -> tls
    probe -> http -> tls.io -> tls
```

The hashes are shortened here, but Blood prints them in full.

`blood pkg search WORD` looks through the names, descriptions and keywords of Blood's own packages. It works offline and outside a project. It doesn't cover other people's; for those, search [Vials](https://vials.blooddocs.dev/), the Blood package browser.

Since 0.0.29, `search --sig` also matches the packages' public signatures and prints up to 8 of them under each hit. `blood pkg show NAME` prints one package's category, how to add it and its whole public API, before you add it:

```text
$ blood pkg show bibtex
bibtex (early)  [pure]  BibTeX database reader
  category: Data formats
  add: blood pkg add bibtex
  keywords: bibliography, citation
  signatures (6):
    struct bibtex.Field { name: str, value: str }
    struct bibtex.Entry { key: str, kind: str, fields: Vec<Field> }
    ...
    fn bibtex.parse(src: str) -> Vec<Entry> fails { Error }
```

In a project with [several packages](#several-packages-in-one-project), `blood pkg graph` prints which member depends on which, offline. Add `--json` for a script.

`info` shows one package's source, hash, dependencies, capabilities and where it's cached:

```text
$ blood pkg info http
http 0.1.0
  source: https://github.com/anomalyco/blood.git, tag=v0.0.29, rev=e81cbcb1b714, path=pkg/http, blake3:5b107830…
  deps: [html, schedule, tls, tls.io]
  test_deps: [verify]
  caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler]
  allow_ffi: false
  cached: ~/.cache/blood/v1/pkgs/5b107830…
```

## Publishing

Blood has no central registry. To publish a library, run `blood new mylib --lib`, push it to Git and tag it:

```sh
git tag v0.1.0 && git push --tags
```

Others add it with `blood pkg add github:you/mylib@v0.1.0`, plus `--path` for a folder inside a bigger repository. For a private repository, set up Git credentials, for example with `gh auth setup-git`.

## Compiler version

`toolchain: "X.Y.Z"` pins the compiler version (write it without a leading `v`). When you run `blood` in that folder or below, it switches to that version before loading the project. If you don't have that version yet, it downloads it.

Since 0.0.23, each release refuses a pin older than itself, and the command exits 2:

```text
blood: ./package.blood pins Blood 0.0.23, which is older than the minimum allowed checkout pin 0.0.26; raise the pin, or set BLOOD_TOOLCHAIN=0.0.23 (or BLOOD_TOOLCHAIN=local) if you trust this checkout; to upgrade, run `BLOOD_TOOLCHAIN=local blood rewrite --to 0.0.28 --from 0.0.23` (see `BLOOD_TOOLCHAIN=local blood guide upgrading`)
```

To raise the pin, run `blood toolchain use {{VERSION}}`. Check the version you pass, because `blood toolchain use` writes an older one without complaint. Set `BLOOD_TOOLCHAIN` only for a checkout you trust. When the version changes, caches rebuild on their own.

```sh
blood toolchain use {{VERSION}}       # write the pin
blood toolchain install {{VERSION}}   # download a version
blood toolchain list             # * marks the active one
blood toolchain default {{VERSION}}   # what ~/.blood/bin/blood runs
```

Downloads and `default` don't work on Windows yet, so install each version there yourself.

Run `blood pkg update` after changing the version, because Blood's own packages are locked to `refs/tags/vX.Y.Z`.

## Environment

| Variable | Effect |
|---|---|
| `BLOOD_TOOLCHAIN=X.Y.Z` | Override the pin; `local` ignores it. Needed when the pin is older than the compiler you run |
| `BLOOD_TOOLCHAIN_AUTO=0`, `BLOOD_OFFLINE=1` | A missing version is an error instead of a download |
| `BLOOD_TOOLCHAIN_REPO=owner/repo` | Where compilers and Blood's own packages come from. Normally `anomalyco/blood` |
| `BLOOD_RELEASE_REPO=owner/repo` | Where compilers come from when `BLOOD_TOOLCHAIN_REPO` isn't set |
| `BLOOD_PKG_OFFICIAL_REPO` | Where Blood's own packages come from, still at the release tag: an `https://` URL or a clone's full path |
| `BLOOD_PKG_CACHE` | Where fetched packages are kept. Normally `~/.cache/blood/v1/pkgs`, or `%LOCALAPPDATA%\blood\cache\v1\pkgs` on Windows |
| `BLOOD_PKG_ALLOW_LOCAL=1` | For testing: lets packages you fetch depend on local `file://` repositories. Your own `deps` never need it |
| `BLOOD_STD_STORE` | Another prebuilt standard library; `0` for none. A path is ignored when `blood` switches to another version |

Keep these variables set for every command, because `check`, `test` and `build` read them as well as `blood pkg`. For a private GitHub repository, run `gh auth login` for compilers, and set up Git credentials for packages, for example with `gh auth setup-git`.
