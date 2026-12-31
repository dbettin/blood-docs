---
title: hemopedia_cli
description: The `hemopedia` command. `hemopedia [PROJECT [OUT]]` writes a Blood project's API docs, and `hemopedia mcp [OUT]` serves them to an agent over stdio. Run it with `blood run hemopedia_cli.main -- ARGS`, or build it once with `blood build hemopedia_cli.main -o hemopedia`. `hemopedia --help` lists the flags. 3 public items.
---

<!-- untrusted -->

The `hemopedia` command. `hemopedia [PROJECT [OUT]]` writes a Blood project's API docs, and `hemopedia mcp [OUT]` serves them to an agent over stdio. Run it with `blood run hemopedia_cli.main -- ARGS`, or build it once with `blood build hemopedia_cli.main -o hemopedia`. `hemopedia --help` lists the flags.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/hemopedia --rev 3e3e4a075a1e3a0284d24eb1d8971596d1a9a736 --path pkg/hemopedia/cli --name hemopedia_cli
```

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Functions

<div class="ref-item" id="hemopedia_cli-main"><a class="ref-name" href="#hemopedia_cli-main">hemopedia_cli.main</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/cli/main.blood#L34" target="_blank" rel="noopener" title="hemopedia_cli.main on GitHub">pkg/hemopedia/cli/main.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia_cli.main() -> u8
```



<!-- /untrusted -->

<div class="ref-item" id="hemopedia_cli-serve"><a class="ref-name" href="#hemopedia_cli-serve">hemopedia_cli.serve</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/cli/main.blood#L6" target="_blank" rel="noopener" title="hemopedia_cli.serve on GitHub">pkg/hemopedia/cli/main.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia_cli.serve(args: [str]) -> u8 needs { std.sys.Fs, std.sys.Stdio, std.tasks.Tasks }
```

`hemopedia mcp [OUT]`: serves the docs in OUT over stdio until stdin closes.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="hemopedia_cli-MCP_USAGE"><a class="ref-name" href="#hemopedia_cli-MCP_USAGE">hemopedia_cli.MCP_USAGE</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/cli/main.blood#L3" target="_blank" rel="noopener" title="hemopedia_cli.MCP_USAGE on GitHub">pkg/hemopedia/cli/main.blood ↗</a></div>

<!-- untrusted -->

```blood sig
const hemopedia_cli.MCP_USAGE: str
```



<!-- /untrusted -->


## Files

| File | Items |
|---|---|
| [pkg/hemopedia/cli/main.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/cli/main.blood) | 3 |
