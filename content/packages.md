---
title: Packages and manifests
description: Every field of package.blood and workspace.blood, every blood pkg command, lock files, publishing and pinned compiler versions.
---

## A manifest is Blood data

Each package has a `package.blood`. It's a plain Blood value, read with the compiler's own lexer, so it gets the same syntax and the same error messages as your code. Only `name` is required:

```blood show title="package.blood"
Package { name: "app" }
```

A fuller one:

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
        Grant { via: ["http", "schedule"], caps: [.Clock] }
        Grant { via: ["http", "tls"], caps: [.Fs] }
        Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

A field the schema doesn't know is an error, not ignored, so a typo like `dependencies:` can't silently drop your dependencies. Strings can't interpolate: a manifest is data, never code.

## Package fields

| Field | Type | Default | Means |
|---|---|---|---|
| `name` | `str` | required | Up to 128 ASCII letters, digits, `_`, `-` and `.`. Each part between dots starts with a letter or `_` |
| `entry` | `str` | none | The function `blood run` and `blood build` start, such as `"app.main"` |
| `version` | `str` | `"0.1.0"` | The package's version |
| `deps` | `[Dep]` | `[]` | Dependencies |
| `test_deps` | `[Dep]` | `[]` | Dependencies only tests use. Never fetched for a package someone else depends on |
| `caps` | `[Cap]` | not set | The most this package may do. Not set: whatever its code's `needs` add up to. `[]`: nothing |
| `test_caps` | `[Cap]` | not set | Extra capabilities for this package's tests |
| `grants` | `[Grant]` | `[]` | Approvals for dependencies of dependencies. Only the root manifest's count |
| `ffi` | `Ffi` | none | C symbols this package may call or export, and how to link them |
| `batches` | `[Batch]` | one for code, one for tests | Which files load together, in order |
| `unloaded` | `[str]` | `[]` | Paths in the folder that aren't Blood source to load |
| `src` | `str` | `""` | A subfolder holding the sources. It must stay inside the package |
| `toolchain` | `str` | `""` | Pin the compiler version, as `"X.Y.Z"`. Only without a `workspace.blood` |
| `trust` | `.User`, `.Compiler`, `.Std` | `.User` | Used by Blood's own compiler and standard library. Leave it out |

The name usually matches the folder and the namespace: `ui.desktop` lives in `pkg/ui/desktop`, with `namespace ui.desktop` at the top of its files.

## Dep

```blood show
Dep { name: "csv", source: .Blood }
Dep { name: "shared", source: .Path { path: "../shared" } }
Dep { name: "geo", source: .Git { url: "https://github.com/you/geo", tag: "v0.3.0" } }
Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
```

| Field | Default | Means |
|---|---|---|
| `name` | required | The package's name |
| `source` | `.Workspace` | Where it comes from (below) |
| `caps` | `[]` | What it may do. Its own manifest can only ask for less |
| `allow_ffi` | `false` | It may call C. That runs native code with all your program's rights |
| `allow_callbacks` | `[]` | The exact `@export` or `@c_fn` names it may define for C to call |

| `source` | Means |
|---|---|
| `.Workspace` | A workspace member, found by name. The default |
| `.Path { path }` | A folder relative to this one |
| `.Blood` | One of Blood's own packages, at the version that matches your compiler |
| `.Git { url, tag \| branch \| rev, path, hash, version }` | A Git repository. Pick at most one of `tag`, `branch`, `rev`; `path` picks a subfolder |

A name can't be in both `deps` and `test_deps`.

## Grant

A dependency of a dependency gets nothing unless the root manifest approves it with a `Grant`:

```blood show
Grant { via: ["http", "tls"], caps: [.Fs] }
```

| Field | Means |
|---|---|
| `via` | The chain from one of your `deps` to the package being approved. Every hop has to be a real edge in the locked graph |
| `caps` | The most it may have |
| `allow_ffi`, `allow_callbacks` | As on `Dep` |

Grants go in `workspace.blood`, or in `package.blood` when there's no workspace. Grants in a member or in a fetched package approve nothing. Routine updates keep working as long as the chain still matches and the package doesn't ask for more. [Capabilities](capabilities) explains the model.

## Capabilities

`caps`, `test_caps` and grants use one closed list:

| Cap | Covers |
|---|---|
| `.Fs` | Files and folders |
| `.Net` | Sockets and DNS |
| `.Process` | Running programs |
| `.Env` | Environment variables and arguments |
| `.Stdio`, `.Tty` | Standard I/O and the terminal |
| `.Clock` | Time |
| `.Random` | Random numbers |
| `.Db` | Databases |
| `.Scheduler` | Threads and tasks |

## Ffi and Link

```blood show
ffi: Ffi {
    symbols: ["stats_*", "deflate"]
    common: Link { c_sources: ["stats.c"], include_dirs: ["include"] }
    macos: Link { frameworks: ["Metal"] }
    linux: Link { libs: ["z"] }
}
```

`symbols` lists every C name the package's `extern service` and `@export` items may use: exact, or with a trailing `*`. A package that only uses `std.os.Libc` writes `ffi: Ffi {}`.

| `Link` field | Means |
|---|---|
| `c_sources` | C files compiled into the program, relative to the package |
| `include_dirs`, `c_flags` | For compiling those files. They don't leak into other packages' C |
| `libs`, `lib_dirs` | Libraries to link, such as `"z"`, and where to look |
| `frameworks` | Apple frameworks |
| `ld_flags` | Raw linker flags |

`common` applies everywhere; `macos`, `linux` and `windows` add to it. See [Calling C](ffi).

## Batch

Files load in batches. Without `batches`, a package has two: its code, and its test files (`*_tests.blood`, `*_spec.blood`, `tests.blood`), which builds skip. To control this yourself:

```blood show
batches: [
    Batch { name: "http", include: ["pkg/http/*.blood"], exclude: ["pkg/http/*_tests.blood"] }
    Batch { name: "tests", marks: [.Test, .Leaf], include: ["pkg/http/*.blood"] }
]
```

| Field | Means |
|---|---|
| `name` | Shown in output |
| `include`, `exclude` | Git-style path patterns. `*` matches across folders, and a folder name covers everything in it |
| `marks` | `.Test` loads only for `blood test`. `.Leaf` means nothing else depends on this batch |

The first batch that matches a file claims it. In a workspace, paths start at the workspace root; otherwise at the package. A pattern that matches no file is an error.

## workspace.blood

```blood show title="workspace.blood"
Workspace {
    members: ["app", "pkg/*"]
    toolchain: "0.0.19"
    grants: [Grant { via: ["http", "tls"], caps: [.Fs] }]
}
```

| Field | Means |
|---|---|
| `members` | Required. Folders with a `package.blood`. `pkg/*` matches one level, `pkg/**` all levels |
| `toolchain` | The compiler version for every member |
| `grants` | Approvals for the whole workspace |
| `default` | A list of members. Accepted, but has no effect yet |

A command run at the root covers every member unless you name what to check or test. `blood new --workspace` makes one.

## Lock file

`package.lock` pins the exact contents of every fetched package by hash. Blood refuses a copy in `.blood/pkgs/` if a pinned file changed or disappeared. Commit the lock file.

## blood pkg

Every `pkg` subcommand edits manifests or the cache; none of them opens the store, so they're fast.

### add

```sh
blood pkg add csv                                  # one of Blood's own packages
blood pkg add github:owner/repo@v1.0.0             # a Git tag
blood pkg add github:owner/repo --rev 3f2a...      # a 40-hex commit
blood pkg add https://git.example.com/geo.git --branch main
blood pkg add github:anomalyco/blood@v0.0.18 --path pkg/csv
blood pkg add ../shared                            # a local folder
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

When a package needs capabilities you haven't granted, `add` changes nothing. It prints the lines to paste instead. This is what adding `sql.sqlite` printed while these docs were built:

```text
pkg: authority approval required (no files modified)
  direct dependency 'sql.sqlite' requires caps: [.Clock, .Fs, .Stdio]
    manifest: Dep { name: "sql.sqlite", source: .Blood, caps: [.Clock, .Fs, .Stdio] }
    flags:    --caps Clock,Fs,Stdio
  transitive dependency 'sql' (via sql.sqlite -> sql) requires caps: [.Clock]
    grants:   Grant { via: ["sql.sqlite", "sql"], caps: [.Clock] }
```

Paste them into the manifest, or rerun with the flags it names, then run `blood pkg lock`.

Blood's own packages always match your compiler, so `--tag`, `--branch` and `--rev` are refused for them. To use another version, add it from Git, as in the `--path pkg/csv` line above.

### remove, update, lock, fetch

```sh
blood pkg remove csv [--test] [--dry-run]
blood pkg update [NAME] [--dry-run] [--offline]   # move to the newest allowed versions
blood pkg lock [--offline]                        # write package.lock from the manifests
blood pkg fetch [--offline]                       # download everything locked
```

### why and info

`why` shows every chain that pulls a package in, and what it may do:

```text
$ blood pkg why tls
tls 0.1.0
  source: https://github.com/anomalyco/blood.git, rev=2d107f137191, path=pkg/tls, blake3:f06aba0b…
  caps: [.Fs]
  allow_ffi: false
  chains:
    probe -> http -> tls
    probe -> http -> tls.io -> tls
```

`info` shows one package's source, hash, dependencies, capabilities and where it's cached:

```text
$ blood pkg info http
http 0.1.0
  source: https://github.com/anomalyco/blood.git, tag=v0.0.19, rev=2d107f137191, path=pkg/http, blake3:8f73bd17…
  deps: [schedule, tls, tls.io]
  caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler]
  allow_ffi: false
  cached: .blood/pkgs/8f73bd17…
```

## Publishing

There's no central registry. Run `blood new mylib --lib`, push it to Git and tag it:

```sh
git tag v0.1.0 && git push --tags
```

Others add it with `blood pkg add github:you/mylib@v0.1.0`, plus `--path` for a folder inside a bigger repository. For a private repository, set up Git credentials, for example with `gh auth setup-git`.

## Compiler version

`toolchain: "X.Y.Z"` pins the compiler, with no leading `v`. When you run `blood` in that folder or below, it switches to that version before loading the project, and downloads it if you don't have it.

```sh
blood toolchain use 0.0.19       # write the pin
blood toolchain install 0.0.19   # download a version
blood toolchain list             # * marks the active one
blood toolchain default 0.0.19   # what ~/.blood/bin/blood runs
```

Blood's own packages are locked to the compiler's version, so run `blood pkg update` after changing it.

## Environment

| Variable | Effect |
|---|---|
| `BLOOD_TOOLCHAIN=X.Y.Z` | Override the pin; `local` ignores it |
| `BLOOD_TOOLCHAIN_AUTO=0`, `BLOOD_OFFLINE=1` | A missing version is an error instead of a download |
| `BLOOD_TOOLCHAIN_REPO=owner/repo` | Where compilers and Blood's own packages come from. Normally `anomalyco/blood` |
| `BLOOD_PKG_OFFICIAL_REPO` | Where Blood's own packages come from: an `https://` URL or a local clone |
| `BLOOD_PKG_CACHE` | Where fetched packages are kept. Normally `~/.cache/blood/pkgs` |
| `BLOOD_STD_STORE` | Another prebuilt standard library; `0` for none |

Keep these set for `check`, `test` and `build` too, not only for `blood pkg`.
