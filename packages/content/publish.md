---
title: Publish a package
description: Blood has no registry to upload to. You push a Git repository with a package.blood and tag a release, and this index picks it up on its next run.
---

## Make the package

```sh
blood new mylib --lib
cd mylib
blood check && blood test
```

`package.blood` needs only a `name`. Set `caps` to the access the package needs; for pure code that's `caps: []`. The package's page here shows that list. `blood pkg add` grants none of it until the person adding your package allows it.

## Push and tag it

```sh
git tag v0.1.0
git push origin main --tags
```

Others then add it with:

```sh
blood pkg add github:you/mylib@v0.1.0
```

If the package lives in a folder of a bigger repository, they add `--path DIR`. Without a tag they have to pass `--rev` with a full commit SHA. A SHA is harder to read and to update than a version tag, so tag your releases.

## Get listed here

This index looks for repositories in which GitHub's code search finds a `package.blood`. It also picks up any repository with the `blood-lang` topic. Adding that topic is the most reliable way to get listed. A repository linked from [awesome-blood](https://github.com/hashgraph-online/awesome-blood) gets picked up too. Forks and archived repositories are skipped.

## Get an API reference

Your package's page can carry an API reference like the one Blood's own packages have: every public type and function with its signature, its `///` comment, its example and a link to its line on GitHub. Agents can look items up in it with the index's MCP server.

The index makes these pages only for repositories listed in [`packages/data/api-docs.txt`](https://github.com/dbettin/blood-docs/blob/main/packages/data/api-docs.txt), because it runs `blood map` on your code to read it. Open a pull request that adds your `owner/repo` to that file. From then on, the hourly run rebuilds the reference at the commit it scanned.

You can see the same pages before that, on your own machine, with the `hemopedia` command from the [docs' repository](https://github.com/dbettin/blood-docs/tree/main/pkg/hemopedia):

```sh
git clone https://github.com/dbettin/blood-docs && cd blood-docs
blood pkg fetch && blood build hemopedia_cli.main -o hemopedia
./hemopedia ../mylib     # writes ../mylib/docs/api/; open index.html in it
```

An example for an item is a function in a file under `examples/api/` whose doc comment is the item's full name:

```blood show
/// mylib.parse
fn ex_parse() needs { std.sys.Stdio } fails { std.sys.IoError, mylib.Bad } {
    std.sys.Stdio.write_out("${mylib.parse("1,2")?}\n")?
}
```

The page shows the function's body under the item, as the body of a `main` with the same `needs` and `fails`. If your repository has no `examples/api/` folder, the index uses one in the docs' repository, `examples/api/OWNER/REPO/`, when someone has written examples there.

Readers can run the examples on the page, and agents can run code that uses your package with `run_code`. The program is compiled to WebAssembly and gets only stdout. That works when your package has no C code and depends only on Blood's own packages that need no capabilities, such as `jsonrpc` or `csv`. Your package itself gets `.Clock`, `.Random` and `.Scheduler`, which compile but reach nothing there. Pages for other packages show the examples without a Run button.

## Raise your score

Points come from a README, doc comments on public items, tests, an example, a release tag, a license and a recent commit. [How scores work](scoring) has the exact rule for each.
