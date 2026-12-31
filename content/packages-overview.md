---
title: Packages overview
description: A package is a folder with a package.blood file in it, and your own program is one too.
---

In `package.blood` you write the package's name, the other packages it uses and what it's allowed to touch. Blood has no central registry like npm or crates.io. `blood pkg add` gets packages from Blood's own repository, from any Git repository, or from a folder on your disk.

## Where packages come from

| From | Add it like this | What you get |
|---|---|---|
| [Blood's own packages](batteries) | `blood pkg add csv` | The version that matches your compiler |
| A Git repository | `blood pkg add github:owner/repo@v1.0.0` | The exact commit behind that tag |
| Your own workspace | `blood pkg add ../shared` | The folder as it is on disk |

You don't add the [standard library](std). It comes with the compiler and every program can use it.

## Adding a package

1. Search for one in [Vials](https://vials.blooddocs.dev/), the Blood package browser. It has Blood's own packages and the ones people publish on GitHub, with their source, scores and ratings.
2. Run `blood pkg add csv`. This writes the dependency into `package.blood` and the exact version into `package.lock`.
3. Grant what it needs. A package can't read files, open sockets or run C code until your manifest says so. If this one needs more than you've allowed, `blood pkg add` changes nothing and prints the lines to paste.
4. Call it by its full name, such as `csv.parse_row`. There's nothing to import.
5. Commit `package.blood` and `package.lock`. The lock file gives everyone else the same versions you have.

## Related pages

| You want to | Page |
|---|---|
| Search for a package | [Vials](https://vials.blooddocs.dev/) |
| Add, update or publish one | [Using packages](packages) |
| Look up a manifest field | [Package format](package-format) |
| See what comes from the Blood project | [First-party packages](batteries) |
| Understand the permissions | [Capabilities](capabilities) |
| Document your own | [Documenting code](documenting) |
