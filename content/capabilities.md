---
title: Capabilities
description: A package you depend on can't read files, open sockets or run C code unless your manifest says it may.
---

Capabilities are to packages what permissions are to apps on your phone. A torch app has no reason to read your contacts, and a CSV parser has no reason to open a network connection, so each has to ask, and you decide.

## Dependencies get nothing by default

A package you fetch gets no access to the outside world until you grant it, so a CSV parser you depend on can't open sockets. The manifest can decide this because every way a program touches the outside world goes through a [service](effects), files through `std.sys.Fs`, sockets through `std.sys.Net` and so on.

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
        Grant { via: ["http", "schedule"], caps: [.Clock] }              // http's own dependencies
        Grant { via: ["http", "tls"], caps: [.Fs] }
        Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

A direct dependency gets what its `Dep { caps }` lists, and its own manifest can only ask for less. Further down the tree, a dependency of a dependency that asks for access needs a `Grant` in your root manifest that names the chain with `via`. Only the root's grants count, and a new chain or a wider request needs a new grant. A package that's also in your `deps` gets its access from its `Dep` only, never from a `Grant`.

Your own package may do what its `needs` add up to. `caps` narrows that (`caps: []` allows nothing), and `test_caps` adds access for tests.

[`blood pkg add`](packages#blood-pkg) prints the lines you need, so you don't have to work them out, and it changes nothing until you add them.

## C code is all or nothing

C code can do anything the process can, so capabilities can't limit it. A fetched package may call C only with `allow_ffi: true` on its `Dep` or `Grant`, and may define C callbacks only for names you list in `allow_callbacks`. Its `ffi.symbols` list says exactly which C symbols it links, so read it before you allow it.

```blood show
Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
```

## Locked contents

`package.lock` pins every fetched file, so if a file in `.blood/pkgs/` changes or disappears, or a new one appears, Blood refuses the copy. Stray files such as `.DS_Store` count too. To restore it, remove the copy (`chmod -R u+w` first, since it's read-only) and run `blood pkg fetch`.

## What this protects against

Capabilities stop a dependency from quietly reaching the network or the disk, which is how most supply-chain attacks get their data out. They don't protect against a dependency that's wrong about what it computes, and they don't sandbox C code you allowed.

> [!WARNING]
> Blood is pre-alpha. The [security policy](https://github.com/anomalyco/blood/blob/HEAD/.github/SECURITY.md#what-blood-does-and-doesnt-protect) describes what the checker and the capability system do and don't guarantee today.
