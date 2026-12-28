---
title: Project conventions
description: Put programs in apps/, libraries in pkg/ and a workspace.blood at the root.
---

Blood checks very little of this for you. The rules come from its [style guide](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/style.md) and [lexicon](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/naming.md), and where those say nothing, from how Blood's own repository is laid out. For code inside a file, see [Style and naming](style).

## Repository layout

A repository with one program, `price-check`, and one library, `money`, looks like this:

```text
shop/
  workspace.blood
  package.lock
  apps/
    price-check/
      package.blood
      main.blood
  pkg/
    money/
      package.blood
      money.blood
      money_tests.blood
```

```blood show title="workspace.blood"
Workspace { members: ["apps/*", "pkg/**"] }
```

With `pkg/**`, Blood also finds packages nested inside other packages, which `pkg/*` would miss. The compiler version and any [grants](package-format#grant) go in `workspace.blood` too, because Blood ignores grants written in a member.

Members depend on each other by name, without a path:

```blood show title="apps/price-check/package.blood"
Package {
    name: "price-check"
    entry: "price_check.main"
    deps: [Dep { name: "money" }]
}
```

Run commands from the workspace root. `blood test` then covers every member, and `run` and `build` take a program's entry point:

```sh
blood test
blood check
blood lint apps pkg
blood run price_check.main
blood build price_check.main -o price-check
```

Name the folders when you lint, because a bare `blood lint` also reports on the packages you fetched.

The `apps/` folder comes from Blood's own repository. The style guide says nothing about it. It does have a rule for `pkg/`: only libraries meant for applications to use go there. A repository with a single package doesn't need a workspace at all.

## Names

| Thing | Convention | Example |
|---|---|---|
| Library package | Folder, package and namespace all match | `pkg/ui/desktop`, `ui.desktop` |
| Library folder | `snake_case` | `pkg/tree_sitter` |
| App folder and package | `kebab-case` | `apps/blood-loc`, `blood-loc` |
| App namespace | The same words in `snake_case` | `blood_loc` |
| Program entry | `main` in `main.blood` | `blood_loc.main` |
| Source file | `snake_case` | `escape.blood` |
| Test file | `*_tests.blood`, next to the code it tests | `csv_tests.blood` |

Namespaces can't contain a hyphen, which is why an app has two spellings. `blood new my-app` names the package `my_app`, so change `name` in its `package.blood` to `my-app` if you want to follow the convention.

Unrelated libraries sit side by side at the top level, as `pkg/toml` and `pkg/regex`, rather than grouped under a name like `pkg/text`.

## When to split a package

Start with one package and organize it with plain subfolders. A subfolder without a `package.blood` belongs to the package around it and keeps its namespace.

Add a child package when part of the code needs something the rest shouldn't have to carry. That might be C code, a dependency some users won't want, or another [capability](capabilities) (a permission such as network access). Blood's `tls` works on bytes in memory. `tls.io` needs the network, so it's a separate package in `pkg/tls/io`.

## Files

- When three or more files share a prefix, such as `parse_row.blood`, `parse_field.blood` and `parse_quote.blood`, move them into a folder `parse/`. If the folder needs a front file, put `parse.blood` beside it.
- Don't create `util/`, `misc/`, `helpers/` or `common/`. Inside a subfolder, don't repeat its name in a file, as in `parse/parse.blood`.
- Aim for about 15 source files in a folder, not counting tests. Blood's own CI fails above 60.
- Split a file when it mixes ideas, whatever its length.

## Tests and doc comments

Name a test with a sentence that says what should be true, and write one `assert` for each fact:

```blood
fn cents(euros: u64) -> u64 { euros * 100 }

test "euros become cents" {
    assert cents(3) == 300
}
```

Write a `///` [comment](documenting) where the name and types leave something out, such as a unit or who owns the result. Blood's own manifests often start with one that says what the package is for.

## What to commit

Commit `package.lock` so that everyone builds the same dependencies. Leave out `.blood/`, where Blood kept its caches before 0.0.23; the `.gitignore` that `blood new` writes already does. `blood new` also adds an `AGENTS.md` that points coding agents at `blood guide`.

## Checking names

`blood lint` can check public names against the lexicon. Turn that on with a `blood-lint.json` at the root:

```json
{"lexicon": true}
```

Coding agents get the same rules from Blood itself, through `blood guide style`, `blood guide naming` and [the Blood skill](agent-skill).
