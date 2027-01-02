---
title: Capabilities
description: A package you depend on can't read your files or open a socket until your manifest grants it that access.
---

Capabilities are permissions for packages, much like the ones for apps on a phone. A CSV parser has no reason to open a network connection. In Blood it can't open one unless you grant it `.Net`.

## Dependencies get nothing by default

A package you fetch can't use any of the capabilities in the table until you grant them. The manifest can enforce this because code reaches the outside world only through a [service](effects), a named set of operations that a function has to list in its `needs`. Files go through `std.sys.Fs`, for example.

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
        Grant { via: ["http", "schedule"], source: .Blood, caps: [.Clock] }              // http's own dependencies
        Grant { via: ["http", "tls"], source: .Blood, caps: [.Fs] }
        Grant { via: ["http", "tls.io"], source: .Blood, caps: [.Fs, .Net] }
    ]
}
```

A direct dependency can use what its `Dep { caps }` lists, or less if its own manifest asks for less. A package that's also in your `deps` gets its access from its `Dep` only, never from a `Grant`.

Deeper in the tree, a dependency of a dependency that wants access needs a `Grant` in your root manifest:

- The grant names the chain of packages with `via`.
- Grants in any other manifest don't count.
- If the chain changes or the package asks for more, you need a new grant.

Your own package may use every service its functions list in `needs`. Setting `caps` narrows that, down to nothing with `caps: []`. To give your tests more, list it in `test_caps`.

[`blood pkg add`](packages#blood-pkg) prints the lines you need and changes nothing until you add them.

## Packages that call C

Capabilities can't limit C code. C can do anything the process can, so a fetched package may call C only if its `Dep` or `Grant` has `allow_ffi: true`.

It may define C callbacks only for the names you list in `allow_callbacks`. Before you allow it, read the package's `ffi.symbols` list: it names every C symbol the package links.

```blood show
Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
```

## Locked contents

`package.lock` pins every fetched file. If a file in a cached package changes or disappears, or a new one appears, Blood refuses to use that copy. A stray `.DS_Store` is enough.

To restore it, delete the copy and run `blood pkg fetch`. The copy is read-only, so run `chmod -R u+w` on it first.

## What this protects against

Most supply-chain attacks get their data out by quietly reaching the network or the disk. Capabilities stop a dependency from doing that. They can't catch a dependency that computes the wrong answer, and C code you've allowed runs outside them.

> [!WARNING]
> Blood is pre-alpha. The [security policy](https://github.com/anomalyco/blood/blob/HEAD/.github/SECURITY.md#what-blood-does-and-doesnt-protect) describes what the checker and the capability system do and don't guarantee today.
