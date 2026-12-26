---
title: Reference
description: Start here when you know what you're looking for.
---

If you know the name of a std function, press `/` and type part of it. The search covers every item in `std` as well as the pages here.

<div class="ref-home">
<div>

**[Standard library](std)**

Every public item in `std`, with its signature and a link to its source on GitHub.

[vec](std-vec) [map](std-map) [text](std-text) [json](std-json) [path](std-path) [sys](std-sys) [tasks](std-tasks) [time](std-time)

</div>
<div>

**[blood commands](cli)**

Every command, its flags, and the environment variables Blood reads.

[check](cli#check) [test](cli#test) [build](cli#build) [run](cli#run) [lint](cli#lint) [map](cli#map) [show](cli#show) [pkg](cli#pkg)

</div>
<div>

**[Package format](package-format)**

The fields of `package.blood`, `workspace.blood` and `package.lock`.

[package.blood](package-format#package-blood) [Dep](package-format#dep) [Grant](package-format#grant) [Capabilities](package-format#capabilities)

</div>
<div>

**[Compiler errors](diagnostics)**

Every error code, what causes it and how to fix it.

[Reading an error](diagnostics#reading-an-error) [All codes](diagnostics#diagnostic-codes) [Traps and exit codes](diagnostics#runtime-traps-and-exit-codes)

</div>
<div>

**[Package search](packages/)**

Packages outside `std`, with their source, scores and ratings.

</div>
</div>

## Without a browser

The compiler can answer the same questions offline, for the version you have installed:

```sh
blood show --docs std.Vec.push    # one item
blood map 'std.path.*' --docs     # a whole module
blood check -h                    # the flags of a command
blood guide                       # short cards on the language
```

## The project's own documents

Blood keeps its documentation in its GitHub repository, and these pages were checked against it.

- [Language guide](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/language.md)
- [Ownership rules](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/ownership.md)
- [Runtime traps](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/traps.md)
- [Targets](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/targets.md)
- [Naming](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/naming.md)
- [std source](https://github.com/anomalyco/blood/tree/v{{VERSION}}/std)
