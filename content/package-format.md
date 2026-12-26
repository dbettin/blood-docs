---
title: Package format
description: Only the name is required in package.blood, and every other field is optional.
---

A Blood package is a folder with a `package.blood` in it. That one file says what the package is called, what it depends on and what it's allowed to touch. You'll mostly change it through commands such as `blood pkg add`, which are on [Using packages](packages), and come here to look up a field.

## All fields

| Look up | Fields |
|---|---|
| [package.blood](#package-blood) | `name` `version` `entry` `src` `deps` `test_deps` `caps` `test_caps` `grants` `ffi` `batches` `unloaded` `toolchain` `trust` |
| [Dep](#dep) | `name` `source` `caps` `allow_ffi` `allow_callbacks` |
| [Git sources](#git-sources) | `url` `tag` `branch` `rev` `path` `version` `hash` |
| [Grant](#grant) | `via` `caps` `allow_ffi` `allow_callbacks` |
| [Capabilities](#capabilities) | `.Fs` `.Net` `.Process` `.Env` `.Stdio` `.Tty` `.Clock` `.Random` `.Db` `.Scheduler` |
| [Ffi and Link](#ffi-and-link) | `symbols` `common` `macos` `linux` `windows` `c_sources` `include_dirs` `c_flags` `libs` `lib_dirs` `frameworks` `ld_flags` |
| [Batch](#batch) | `name` `include` `exclude` `marks` |
| [workspace.blood](#workspace-blood) | `members` `toolchain` `grants` `default` |
| [package.lock](#package-lock) | `schema_version` `root_digest` `deps` |

## Files

```text
shop/
  workspace.blood        groups several packages; leave it out for a single one
  package.lock           exact versions of everything fetched; commit it
  .blood/                caches from Blood 0.0.22 and older; don't commit it
  app/
    package.blood        makes this folder a package
    main.blood           source
    main_tests.blood     tests, skipped by builds
    prices/
      tax.blood          a subfolder, still part of app
  pkg/shared/
    package.blood        a second package
    shared.blood
```

Every `.blood` file under the folder belongs to the package, subfolders included, until Blood reaches a subfolder with its own `package.blood`. Files and folders whose names start with a dot are skipped, and a package with no source files is an error.

A file is a test file if it's called `tests.blood`, ends in `_tests.blood`, `_test.blood` or `_spec.blood`, or sits under a `tests/` folder.

By convention, a package's name, folder and namespace match, so `ui.desktop` lives in `pkg/ui/desktop` and its files start with `namespace ui.desktop`.

## Syntax

A manifest is a Blood value, read with the compiler's own lexer. Because it holds only data, a few rules apply to all three files:

- Strings can't interpolate. Write a literal dollar sign as `$$`.
- An unknown field is an error, and so is a field written twice.
- Commas between fields and list items are optional at the end of a line, and `//` starts a comment.
- The file must be a regular file of at most 16 MiB, not a symbolic link.

## package.blood

This manifest uses most of the fields:

```blood show title="package.blood"
Package {
    name: "app"
    version: "0.3.0"
    entry: "app.main"
    toolchain: "0.0.24"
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

| Field | Type | Default | Means |
|---|---|---|---|
| `name` | `str` | required | The [package's name](#names) |
| `version` | `str` | `"0.1.0"` | Its version, as `"X.Y.Z"` |
| `entry` | `str` | none | The function `blood run` and `blood build` start, such as `"app.main"` |
| `src` | `str` | `""` | A subfolder holding the sources, inside the package |
| `deps` | `[Dep]` | `[]` | [Dependencies](#dep) |
| `test_deps` | `[Dep]` | `[]` | Dependencies only tests use. Never fetched for a package someone else depends on |
| `caps` | `[Cap]` | not set | The most this package may do. Not set means whatever its code's `needs` add up to, and `[]` means nothing |
| `test_caps` | `[Cap]` | not set | Extra [capabilities](#capabilities) for its tests |
| `grants` | `[Grant]` | `[]` | [Approvals](#grant) for dependencies of dependencies. Only the root manifest's count |
| `ffi` | `Ffi` | none | The [C symbols](#ffi-and-link) it may call or export, and how to link them |
| `batches` | `[Batch]` | code, then tests | [Which files load together](#batch), in order |
| `unloaded` | `[str]` | `[]` | Patterns for `.blood` files in the folder that shouldn't load |
| `toolchain` | `str` | `""` | The [compiler version](packages#compiler-version). Goes in `workspace.blood` instead when there is one |
| `trust` | word | `.User` | `.Compiler` and `.Std` are for Blood's own compiler and standard library. Leave it out |

### Names

A name is 1 to 128 characters: ASCII letters, digits, `_`, `-`, and `.` between parts. Each part starts with a letter or `_`. A part can't be `_` alone or a Windows device name such as `con` or `nul`, because no file could have that name on Windows.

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
| `source` | `.Workspace` | Where it comes from |
| `caps` | `[]` | What it may do. Its own manifest can only ask for less |
| `allow_ffi` | `false` | It may call C, which runs with all your program's rights |
| `allow_callbacks` | `[]` | The exact `@export` or `@c_fn` names it may define for C to call. Needs `allow_ffi: true` and a `.Blood` or `.Git` source |

A name can appear once, in `deps` or in `test_deps`. Tests can use everything in `deps`, so there's no reason to list it twice.

### Where a package comes from

| `source` | Means |
|---|---|
| `.Workspace` | A member of the same workspace, found by name |
| `.Path { path }` | A member of the same workspace, found by its folder relative to this package |
| `.Blood` | One of Blood's own packages, at your compiler's `vX.Y.Z` release tag |
| `.Git { ... }` | A Git repository |

`.Path` doesn't reach outside a workspace. If the two folders don't share one, Blood says so:

```text
error: package.blood: dependency 'shared' at '../shared' does not resolve to a workspace member; declare both packages in a workspace at their common ancestor
```

### Git sources

| `.Git` field | Means |
|---|---|
| `url` | Required. A Git URL, or `github:owner/repo` |
| `tag`, `branch`, `rev` | Which commit. Use at most one |
| `path` | A subfolder of the repository, written without `.` or `..` steps |
| `version` | The oldest version you accept |
| `hash` | The exact contents you expect: `blake3:` and 64 lowercase hex digits |

A program gets one copy of each package. When several packages ask for different versions of the same one, Blood picks the newest version asked for, provided they're compatible. Versions are compatible when the major number matches; below 1.0 the minor number has to match too, and below 0.1 only the same version is compatible.

## Grant

A dependency of a dependency gets nothing unless your root manifest approves it. [Capabilities](capabilities) explains why.

```blood show
Grant { via: ["http", "tls"], caps: [.Fs] }
```

| Field | Default | Means |
|---|---|---|
| `via` | required | The chain from one of your `deps` to the package being approved, at least two names. Each step must be a real dependency |
| `caps` | `[]` | The most it may have |
| `allow_ffi`, `allow_callbacks` | `false`, `[]` | As on `Dep` |

A grant has to approve something, so it needs `caps` or `allow_ffi: true`. Each package can have one grant. A package in your `deps` gets its access from its `Dep` and can't have a `Grant` too, even when another dependency also pulls it in.

Put grants in `workspace.blood`, or in `package.blood` when there's no workspace. Grants in a member or a fetched package do nothing.

## Capabilities

`caps`, `test_caps` and grants take words from this list and nothing else:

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

For a workspace dependency, your `caps` and its `Dep.caps` must both cover what it declares and passes on. For one in `test_deps`, your `test_caps` count too.

## Ffi and Link

```blood show
ffi: Ffi {
    symbols: ["stats_*", "deflate"]
    common: Link { c_sources: ["stats.c"], include_dirs: ["include"] }
    macos: Link { frameworks: ["Metal"] }
    linux: Link { libs: ["z"] }
}
```

| `Ffi` field | Means |
|---|---|
| `symbols` | Every C name the package's [`extern service`](ffi) and `@export` items may use, exactly or with a trailing `*` |
| `common` | How to link on every system |
| `macos`, `linux`, `windows` | Added to `common` on that system |

A package that only uses `std.os.Libc` writes `ffi: Ffi {}`.

| `Link` field | Takes |
|---|---|
| `c_sources` | C files to compile into the program |
| `include_dirs` | Header folders for this package's own C files |
| `c_flags` | `-I`, `-D`, `-U`, `-W`, `-O` and `-std=` flags, plus `-fPIC`, `-fobjc-arc`, `-fno-objc-arc`, `-fno-strict-aliasing`, `-fno-common`, `-fsigned-char`, `-funsigned-char`, `-pthread`, `-g` and `-w`. They apply to this package's C only |
| `libs`, `lib_dirs` | Libraries to link, such as `"z"`, and folders to look in |
| `frameworks` | Apple frameworks |
| `ld_flags` | `-L`, `-Wl,-rpath,`, `-pthread`, `--export-memory` and `--allow-undefined` |

Any other flag is refused, because some compiler and linker flags can run code or write files. Write each flag as one string, so `"-Iinclude"` and not `"-I", "include"`. Paths are relative to the package and can't leave it, except that `-I`, `-L` and `-rpath` may name `/usr/include`, `/usr/lib`, their `/usr/local` versions, or Homebrew's under `/opt/homebrew`.

## Batch

Files load in batches. Without `batches`, a package has one for its code and one for its test files, which builds skip. You can list the batches yourself instead:

```blood show
batches: [
    Batch { name: "http", include: ["pkg/http/*.blood"], exclude: ["pkg/http/*_tests.blood"] }
    Batch { name: "tests", marks: [.Test, .Leaf], include: ["pkg/http/*.blood"] }
]
```

| Field | Means |
|---|---|
| `name` | Required. Shown in output |
| `include`, `exclude` | Git-style patterns. `*` matches across folders, and a folder's name covers everything in it |
| `marks` | Any of the words below |

| Mark | Means |
|---|---|
| `.Test` | Loads only for tests |
| `.Leaf` | No other batch needs this one loaded first |
| `.Early` | Holds code that generates other code |
| `.Group` | Files that refer to each other in a loop |

The first batch that matches a file claims it, and a pattern that matches nothing is an error. Patterns start at the workspace root in a workspace, and at the package otherwise.

## workspace.blood

```blood show title="workspace.blood"
Workspace {
    members: ["app", "pkg/*"]
    toolchain: "0.0.24"
    grants: [Grant { via: ["http", "tls"], caps: [.Fs] }]
}
```

| Field | Default | Means |
|---|---|---|
| `members` | required | Folders with a `package.blood`. `pkg/*` matches one level and `pkg/**` all levels. They must be inside the workspace |
| `toolchain` | `""` | The compiler version for every member |
| `grants` | `[]` | Approvals for the whole workspace |
| `default` | `[]` | A list of members. Each must be in `members`, but the list has no other effect yet |

A command run at the root covers every member unless you name what to check or test.

## package.lock

`blood pkg lock` writes this file, and `add`, `remove` and `update` keep it current. It sits next to the root manifest. This is the start of the one blood 0.0.24 wrote for a package that depends on `http`:

```text
Lock {
  deps: [
    LockedDep {
      name: "http"
      url: "https://github.com/anomalyco/blood.git"
      version: "0.1.0"
      ref: "refs/tags/v0.0.24"
      commit: "41b020de0f8213cccfbd1d538d937ca0eb4b9c1a"
      hash: "blake3:3b9ff866b1360c009a7e267d965ff1ec76434ab76fa3a07d026cbb3b4ef9ee95"
      path: "pkg/http"
      deps: ["html", "schedule", "tls", "tls.io"]
      caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler]
    }
    ...
```

| `Lock` field | Means |
|---|---|
| `schema_version` | The format's version. It's `1`, and left out while it is |
| `root_digest` | Optional: a `blake3:` hash of the root manifest |
| `deps` | One `LockedDep` for each fetched package, sorted by name. Workspace members aren't listed |

| `LockedDep` field | Means |
|---|---|
| `name`, `version` | As in the package's own manifest |
| `url`, `path` | The repository, and the folder in it |
| `ref` | The tag or branch you asked for, such as `refs/tags/v0.0.24` |
| `commit` | The full commit that turned out to be |
| `rev` | The revision, when it isn't simply `commit` |
| `hash` | A BLAKE3 hash of the package's file paths and contents. Permissions don't count, so it's the same on Windows |
| `deps` | The names of its own dependencies |
| `test_only` | `true` when only `test_deps` lead to it |
| `caps`, `allow_ffi`, `allow_callbacks` | What you approved |

Fields with their default value are left out.

## Fetched packages

Each fetched package is unpacked read-only into `v1/pkgs/` in [Blood's cache](cli#the-store), in a folder named after its hash. Blood checks it against the lock file, so a changed, missing or added file is refused. To restore one, make it writable with `chmod -R u+w`, delete it and run `blood pkg fetch`.

A single package can hold up to 65,536 entries and 256 MiB, with folders at most 64 deep.

## Error messages

Manifest errors give the line and column. These came from blood 0.0.24, with the path cut:

| You wrote | Blood says |
|---|---|
| `dependencies: []` | `Package has no field 'dependencies'` |
| no `name` | `Package needs a field 'name'` |
| `caps: [.Files]` | `'Files' is not a capability in 'caps' (valid: Fs, Net, Process, ...)` |
| `tag` and `rev` together | `'rev' wants at most one of rev, tag, or branch` |
| `via: ["http"]` | `'via' wants the dependency chain from a root Dep to the approved package: at least two names` |
| `toolchain: "v0.0.24"` | `'toolchain' wants a version pin like "0.0.16" (X.Y.Z, no leading 'v')` |
| `include: ["nope/*.blood"]` | `'nope/*.blood' matched no files` |
