---
title: Publish a package
description: Blood has no registry to upload to. Push a Git repository with a package.blood, tag a release, and this index finds it on its next run.
---

## Make the package

```sh
blood new mylib --lib
cd mylib
blood check && blood test
```

`package.blood` needs only a `name`. Set `caps` to what the package needs, such as `caps: []` for pure code. The package's page here shows it, and `blood pkg add` grants none of it until the person adding the package allows it.

## Push and tag it

```sh
git tag v0.1.0
git push origin main --tags
```

Others then add it with:

```sh
blood pkg add github:you/mylib@v0.1.0
```

For a package in a folder of a bigger repository, they add `--path DIR`. Without a tag they need `--rev` and a full commit SHA, which is harder to read and to update, so tag your releases.

## Get listed here

This index looks for repositories that GitHub's code search finds with a `package.blood`, and for repositories with the `blood-lang` topic. Adding the topic is the most reliable way to get listed. Forks and archived repositories are skipped.

## Raise your score

Points come from a README, doc comments on public items, tests, an example, a release tag, a license and a recent commit. [How scores work](scoring) has the exact rule for each.
