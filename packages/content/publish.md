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

This index looks for repositories in which GitHub's code search finds a `package.blood`. It also picks up any repository with the `blood-lang` topic. Adding that topic is the most reliable way to get listed. Forks and archived repositories are skipped.

## Raise your score

Points come from a README, doc comments on public items, tests, an example, a release tag, a license and a recent commit. [How scores work](scoring) has the exact rule for each.
