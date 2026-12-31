---
title: hemopedia
description: hemopedia writes API docs for any Blood package or workspace, the way cargo doc does for Rust.
---

`hemopedia` writes API docs for any Blood package or workspace, the way `cargo doc` does for Rust. Point it at a project and it writes a page per package with every public type and function. Each one shows its signature, its `///` comment, its example and a link to its line on GitHub.

It writes:

- the pages as HTML to open in a browser
- the pages as Markdown
- a search index
- an `llms.txt`

`hemopedia mcp` serves the pages to an agent.

The unofficial [Blood docs](https://blooddocs.dev) use it for std, for Blood's own packages and for community packages in [Vials](https://vials.blooddocs.dev/), the Blood package browser. It isn't affiliated with the Blood language project.

![std/time on the docs site](assets/hemopedia.png)

| Package | What it does |
|---|---|
| `hemopedia` | The page layout: items by kind, each as a card with its example, and an index you can filter. Pure: it needs no capabilities |
| `hemopedia.gen` | Reads a project with `blood map` and `blood show` and writes its pages. It runs `blood`, `git` and reads and writes files |
| `hemopedia.mcp` | Search, lookup and read tools over the pages, for a [Bloody MCP](https://mcp.blooddocs.dev) server |
| `hemopedia_cli` | The `hemopedia` command |

## Document a project

Build the command once from [its repository](https://github.com/dbettin/hemopedia), then run it on your project:

```sh
git clone https://github.com/dbettin/hemopedia && cd hemopedia
blood pkg fetch && blood build hemopedia_cli.main -o hemopedia
./hemopedia ../mylib
```

It needs your project's dependencies fetched (`blood pkg fetch` in it) and writes `../mylib/docs/api/`. Open `index.html` there. It refuses to write into a folder that has files it didn't write.

| Flag | What it does |
|---|---|
| `OUT` | Where the pages go, after the project's folder. The default is `PROJECT/docs/api` |
| `--repo URL` | The project on GitHub, for source links and the install command. The default is the git remote `origin` when it is on GitHub |
| `--rev REV` | The tag or commit those links pin. The default is the checked-out commit |
| `--guide FILE` | A Markdown file in the project that becomes a page. Repeat it for each guide |
| `--foot FILE` | A page like a guide's, linked from every page's footer instead of the menu, such as an About page. Repeat it for each one |
| `--style DIR` | A folder with a `style.css` for the pages, and the fonts and images it uses |
| `--examples DIR` | A folder of examples in the project. The default is `examples/api` |
| `--build URL` | Where an example's Run button sends it to compile, such as a docs site's `/api/build`. Without it there's no Run button |
| `--no-badge` | Leave the Made with hemopedia badge out of the footer |
| `--no-issues` | Leave the footer's Report an issue link out. With `--repo` or a GitHub `origin`, every page has one that opens a new issue on that repository, with the page's address filled in |
| `--markdown` | Write the Markdown, `index.json` and `llms.txt`, but no HTML |

Each package's page starts with what the doc comment above `Package {` in its `package.blood` says, and the command that adds it. The overview has a table of the packages and the README. Folders named `examples`, `tests` or `bench` aren't searched for packages.

## Add your guides

Pass each guide with `--guide` and the pages become your project's whole docs site:

```sh
./hemopedia ../mylib site --guide docs/start.md --guide docs/errors.md --style ../mylib/site/style
```

The menu lists the guides in the order you pass them, above the packages. A guide's first `#` heading is its title. Your README is the home page.

Links between the guides, the README and your package folders open the page on the site. Images are copied next to the pages. Any other relative link goes to the file on GitHub at `--rev`. When a guide mentions a public item by its full name in backticks, such as `mylib.Parser`, the name links to its API card.

GitHub doesn't color Blood code, so many projects mark it as `rust`. `hemopedia` colors those blocks as Blood. Mark real Rust as `rs`.

The README and guides keep their raw HTML, so only pass `--guide` for a project you trust.

`--style` loads your `style.css` after the page's own. Set the colors and fonts there, such as `--red`, `--bg` and `--mono`.

## Show the badge

Every page `hemopedia` writes ends with a small Made with hemopedia badge that links here. `--no-badge` leaves it out.

To show it in a README, paste this. Its words are white on GitHub's dark theme and black on the light one:

```html
<a href="https://hemopedia.blooddocs.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/dbettin/hemopedia/main/docs/assets/made-with-hemopedia-dark.svg"><img src="https://raw.githubusercontent.com/dbettin/hemopedia/main/docs/assets/made-with-hemopedia.svg" height="32" alt="Made with hemopedia"></picture></a>
```

## Example: the Bloody MCP docs

[mcp.blooddocs.dev](https://mcp.blooddocs.dev) is a whole docs site made with `hemopedia`: a home page, eight guides, an About page and an API page for each of 11 packages. Search covers all of them.

![The home page of the Bloody MCP docs, with its guides and packages in the menu on the left](assets/hemopedia-site.png)

This is the command that builds it, from the [Bloody MCP repository](https://github.com/dbettin/bloody-mcp):

```sh
hemopedia . site/dist --rev v0.2.0 \
  --repo https://github.com/dbettin/bloody-mcp \
  --style site/style \
  --guide docs/installation.md --guide docs/servers.md \
  --guide docs/clients.md --guide docs/http.md \
  --guide docs/extensions.md --guide docs/testing.md \
  --guide docs/benchmarks.md --guide docs/blood-mcp.md \
  --foot docs/about.md
```

The home page is the project's README. The red and the fonts come from [its `style.css`](https://github.com/dbettin/bloody-mcp/tree/main/site/style).

## Serve them to an agent

`hemopedia mcp OUT` is an MCP server over stdio for the pages in `OUT`. Add it to your agent like any stdio server:

```sh
claude mcp add mylib-api -- /path/to/hemopedia mcp /path/to/mylib/docs/api
```

| Tool | What it returns |
|---|---|
| `search_api` | Items and guide sections whose name or doc has every word of the query, best first, with each signature and first sentence |
| `lookup_api` | A guide section by its name from `search_api`, or items by full name, or by the end of one such as `Client.call`: signature, whole doc comment, fields, methods and example |
| `read_api` | One package's or guide's whole page. `index` is the overview |

To give a server of your own the same tools, load the pages with `hemopedia.mcp.add_dir`. List `hemopedia.mcp.tools(...)` next to your tools, and pass a call to `hemopedia.mcp.call`, which returns `.None` for a tool that isn't one of its own. Vials' server at `https://vials.blooddocs.dev/mcp` does this for every community package that has an API reference.

## Use the layout on your own pages

```sh
blood pkg add github:dbettin/hemopedia --branch=main --path=pkg/hemopedia --name=hemopedia
```

It needs no capabilities. Its dependency `hemopedia.text` comes from the same repository.

It works in two steps, so the Markdown stays readable for agents and `blood`-style tools, and the HTML gets the layout.

1. `hemopedia.markdown(items, file_url)` writes a page's items as Markdown: a section per kind, each type followed by its methods, then a table of files. An `Item` is what `blood --json map --sig --docs` and `blood show` tell you about a definition, plus its example.
2. Render that Markdown with your own renderer, then pass the HTML to `hemopedia.page(html, options)`. It adds an index of every item with its first sentence and a filter, and turns each item into a card. Every id the Markdown gave an item stays, so links into the page keep working.

```blood show
let md = hemopedia.markdown(items, "https://github.com/me/thing/blob/v1.0.0/")
let html = hemopedia.page(render(md), hemopedia.Options {
    prefixes: ["thing."],   // the index shows `Parser` for `thing.Parser`
    build: "/api/build",    // where Run sends a program; "" leaves Run off
    assets: "/assets/",     // where hemopedia.css and hemopedia.js are served
})
```

Serve `hemopedia.CSS` as `hemopedia.css` and `hemopedia.JS` as `hemopedia.js` from `assets`. The stylesheet reads your site's colors and fonts when it has them (`--panel`, `--ink`, `--mono`, `--sans` and the like) and falls back to dark ones. Set `data-theme="light"` on `<html>` for the light set.

## Examples

Examples live in a Blood file that builds and runs, so `blood check` catches a broken one. Each is a function whose doc comment is the name of the item it's for. The code above it, back to the example before it, is the example's too, for the types and impls it needs:

```blood show
namespace examples.csv

/// Runs every example in order: `blood run examples.csv.main`.
pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, csv.Error } {
    ex_count_rows()?
}

/// csv.count_rows
fn ex_count_rows() needs { std.sys.Stdio } fails { std.sys.IoError, csv.Error } {
    let n = csv.count_rows("a\nb\n", csv.Options.rfc4180())?
    std.sys.Stdio.write_out("$n rows\n")?
}
```

`hemopedia.examples(source, dep)` reads them by item name; put each on its `Item`. On the page the function becomes the program's `main`, with the same `needs` and `fails`.

| Button | What it does |
|---|---|
| `main` | Shows the whole program. |
| Copy | Copies the program. |
| Run | POSTs the program to `build`. |

If the server returns a `wasm32-wasip1` module, the page runs it in a worker, with stdout and exit only, for at most 5 seconds. The docs site's server is `apps/docsmcp`.

An example with a `dep` sends that package's name in an `X-Blood-Deps` header. The whole program starts with a comment holding the command that adds the package. That command is `add` when it's set, or `blood pkg add DEP` for Blood's own packages.

The docs site's server compiles Blood's own packages and the community packages Vials lists in its `api/play.json`.
