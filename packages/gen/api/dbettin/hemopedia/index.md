---
title: hemopedia
description: API docs for any Blood project, the way cargo doc does it for Rust.
---

API docs for any Blood project, the way cargo doc does it for Rust.

## Packages

| Package | What it does | Items |
|---|---|---|
| [hemopedia](hemopedia) | API reference pages for Blood code, the layout the unofficial Blood docs use for std and for packages. `markdown` writes a page's items by kind, Traits first, each with its example; `page` turns the rendered HTML into cards with an index, methods inside their type, and examples you can run. Pure: no capabilities. | 23 |
| [hemopedia_cli](hemopedia_cli) | The `hemopedia` command. `hemopedia [PROJECT [OUT]]` writes a Blood project's API docs, and `hemopedia mcp [OUT]` serves them to an agent over stdio. Run it with `blood run hemopedia_cli.main -- ARGS`, or build it once with `blood build hemopedia_cli.main -o hemopedia`. `hemopedia --help` lists the flags. | 3 |
| [hemopedia.gen](hemopedia-gen) | API docs for any Blood workspace or package, like `cargo doc`. Reads the source with `blood map` and `blood show`, and writes a page per package with every public item, its doc comment, its example and its source line, as Markdown and HTML, with a search index and an llms.txt. `hemopedia_cli` is the command that runs it. | 61 |
| [hemopedia.mcp](hemopedia-mcp) | The API docs `hemopedia.gen` wrote, for agents over MCP. Tools to search the items, look one up with its signature, doc and example, and read a package's page, to add to a server of your own or to serve on their own. Built on the Bloody MCP SDK. | 16 |
| [hemopedia.text](hemopedia-text) | The text tools hemopedia is made of. Turns Markdown into HTML with headings, code blocks and links, highlights Blood code, and finds the names in a page that have docs of their own. Pure: no capabilities. | 54 |

## README

<h1 align="center">hemopedia</h1>

<p align="center">
  API docs for any <a href="https://github.com/anomalyco/blood">Blood</a> project, the way <code>cargo doc</code> does it for Rust.
</p>

<p align="center">
  <a href="https://hemopedia.blooddocs.dev"><b>Guide</b></a> ·
  <a href="https://mcp.blooddocs.dev"><b>Example site</b></a> ·
  <a href="#install"><b>Install</b></a>
</p>

<p align="center">
  <a href="https://lab.blooddocs.dev/#z=lZJBi9tADIXv_hWPOcVgJvfAUkrpYQ9LD-2tlKzWI8citmRmZJIS8t-L3SVJT23nMIc30uPT6G23-NYzXigfk50UPY82cRLCKYtzQWcZhInaIx0YJ_EepozieW4dpAniBSN7bylW2y2-KAjJ2oIizg1eb5ZxogO_wuesBeIQdUNLOZXfvqQQTXyO1TS_oVOMJLqpocyp4ILiKZafJX71JIYrOpLhUX-2zzlbxhWXCgAGdugC-3QfK6rt-UzjNPCmvlWJ81jwhO-rspx7w7PziAuURt4hlJ4mLvGT5Hbg0OAomhZ5_Y7QoJPhoextMEuhwZyHHUJo4Hz2HcJHtKsBKNusCd4zLMtBNIYG73y7FT62gylvalyb_4OLlJnuhJ3-M90SiKUZokUSQ_yvVD_W-48FxTVAe5t9c-elA6vvx_e0PTzcpHUVDUKo6_pDda1-AQ&n=hemopedia&deps=hemopedia&run" title="Run hemopedia on a small package in the Blood Lab"><img alt="Lab results" src="https://blooddocs.dev/assets/lab-badge.svg"></a>
</p>

Point `hemopedia` at a project and it writes a page for each package. Every public type and function gets its signature, its `///` comment, its example and a link to its source. The pages come as HTML and Markdown, with search.

<p align="center">
  <a href="https://mcp.blooddocs.dev"><img src="docs/assets/hemopedia-site.png" width="820" alt="The Bloody MCP docs, made with hemopedia, with guides and packages in the menu on the left"></a>
</p>

## Install

You need Blood 0.0.28, Clang 16 or later, and Git. Clone this repository and build the command:

```sh
git clone https://github.com/dbettin/hemopedia && cd hemopedia
blood pkg fetch && blood build hemopedia_cli.main -o hemopedia
```

`blood pkg add` can't install it, because Blood doesn't let a package you add open files or run programs on its own. Copy the `hemopedia` file anywhere on your `PATH`.

## Use

Run it in your project's folder. If the project has dependencies, run `blood pkg fetch` there first.

```sh
cd ../mylib
hemopedia
```

Open `docs/api/index.html`. To make a whole docs site, add your guides and your own style:

```sh
hemopedia . site --guide docs/start.md --guide docs/errors.md --style site-style
```

The [guide](https://hemopedia.blooddocs.dev) covers every flag, and `hemopedia --help` lists them.

## Badge

Every page ends with a small badge that links back here. `--no-badge` leaves it out.

<a href="https://hemopedia.blooddocs.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/made-with-hemopedia-dark.svg"><img src="docs/assets/made-with-hemopedia.svg" height="32" alt="Made with hemopedia"></picture></a>

To show it in a README, paste this. Its words are white on GitHub's dark theme and black on the light one:

```html
<a href="https://hemopedia.blooddocs.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/dbettin/hemopedia/main/docs/assets/made-with-hemopedia-dark.svg"><img src="https://raw.githubusercontent.com/dbettin/hemopedia/main/docs/assets/made-with-hemopedia.svg" height="32" alt="Made with hemopedia"></picture></a>
```

## Serve the docs to an agent

`hemopedia mcp` is an MCP server over stdio. It lets an agent search the pages, look up an item and read a package:

```sh
claude mcp add mylib-api -- hemopedia mcp /path/to/mylib/docs/api
```

## Use it from Blood

These packages can be added to your own project:

| Package | What it does |
|---|---|
| `hemopedia` | Lays out a reference page. It needs no capabilities |
| `hemopedia.text` | Turns Markdown into HTML and highlights Blood code. It needs no capabilities |
| `hemopedia.gen` | Reads a project and writes its pages |
| `hemopedia.mcp` | Tools that search and read the pages, for a [Bloody MCP](https://github.com/dbettin/bloody-mcp) server |

```sh
blood pkg add github:dbettin/hemopedia --branch=main --path=pkg/hemopedia --name=hemopedia
```

## License

[MIT](https://github.com/dbettin/hemopedia/tree/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/LICENSE). The OpenMono fonts inside the pages are under the [SIL Open Font License](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/OFL.txt).

Made by [Dave Bettin](https://github.com/dbettin). A community project, not affiliated with the Blood language project.
