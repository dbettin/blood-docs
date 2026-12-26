---
title: Packages overview
description: A package is a folder with a package.blood file in it, and your own program is one too.
---

`package.blood` says what the package is called, which other packages it uses and what it's allowed to touch. There's no central registry like npm or crates.io. A package comes from one of three places, and `blood pkg add` handles all of them.

## Where packages come from

| From | Add it like this | What you get |
|---|---|---|
| [Blood's own packages](batteries) | `blood pkg add csv` | The version that matches your compiler |
| A Git repository | `blood pkg add github:owner/repo@v1.0.0` | The exact commit behind that tag |
| Your own workspace | `blood pkg add ../shared` | The folder as it is on disk |

You don't add the [standard library](std). It comes with the compiler, and every program can use it.

## From search to first call

1. **Find one.** [Package search](packages/) covers Blood's own packages and the ones people publish on GitHub, with their source, scores and ratings.
2. **Add it.** `blood pkg add csv` writes the dependency into `package.blood` and the exact version into `package.lock`.
3. **Approve what it needs.** A package can't read files, open sockets or run C code until your manifest says so. If it needs more than you've allowed, `blood pkg add` changes nothing and prints the lines to paste.
4. **Call it.** There's nothing to import, so write the full name, such as `csv.parse_row`.
5. **Commit both files.** `package.lock` gives everyone else the same versions you have.

## Where to go next

| You want to | Page |
|---|---|
| Search for a package | [Find packages](packages/) |
| Add, update or publish one | [Using packages](packages) |
| Look up a manifest field | [Package format](package-format) |
| See what comes from the Blood project | [Included packages](batteries) |
| Understand the permissions | [Capabilities](capabilities) |
| Document your own | [Documenting code](documenting) |
