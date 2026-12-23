---
title: Capabilities
description: A package you depend on can't read files, open sockets or run C code unless your manifest says it may.
---

## Dependencies get nothing by default

Every way a program touches the outside world goes through a [service](effects): files through `std.sys.Fs`, sockets through `std.sys.Net` and so on. That lets the manifest decide which services a package may reach at all.

A package you fetch gets **no** access until you grant it. A CSV parser has no reason to open sockets, and in Blood it can't.

| Capability | Covers |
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

## Granting access

```blood show title="package.blood"
Package {
    name: "app"
    deps: [
        Dep { name: "csv", source: .Blood }                               // nothing
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    ]
    grants: [
        Grant { via: ["http", "tls"], caps: [.Fs] }                      // http's own dependency
        Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

- A **direct dependency** gets what its `Dep { caps }` lists. Its own manifest can only ask for less.
- A **dependency of a dependency** that asks for access needs a `Grant` in your root manifest, naming the chain with `via`. Only the root's grants count, and a new chain or a wider request needs a new grant.
- **Your own package** may do what its `needs` add up to. `caps` narrows that, `caps: []` allows nothing, and `test_caps` adds access for tests.

`blood pkg add` prints the lines you need and changes nothing until you add them. See [Packages](packages#blood-pkg).

## C code is all or nothing

C code can do anything the process can, so it isn't sandboxed by capabilities. A fetched package may call C only with `allow_ffi: true` on its `Dep` or `Grant`, and may define C callbacks only for names you list in `allow_callbacks`. Its `ffi.symbols` list says exactly which C symbols it links, so read it before you allow it.

```blood show
Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
```

## Locked contents

`package.lock` pins every fetched file. If a file in `.blood/pkgs/` changes or disappears, Blood refuses the copy. Extra files such as `.DS_Store` are tolerated and the copy is restored from the verified cache.

## What this protects against

Capabilities stop a dependency from quietly reaching the network or the disk, which is how most supply-chain attacks get their data out. They don't protect against a dependency that's wrong about what it computes, and they don't sandbox C code you allowed.

> [!WARNING]
> Blood is pre-alpha. The [security policy](https://github.com/anomalyco/blood/blob/main/.github/SECURITY.md#what-blood-does-and-doesnt-protect) describes what the checker and the capability system do and don't guarantee today.
