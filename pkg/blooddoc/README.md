# blooddoc

API reference pages for Blood code. It's the layout the unofficial [Blood docs](https://blood-docs.exe.xyz) use for std and for the packages on its [package site](../../packages/): Traits first, then types with their methods inside them, then functions and the rest, the order Rust's docs use. Every item gets a card with its signature, its text and its example, and the example runs in the browser. It isn't affiliated with the Blood language project.

![std/time on the docs site](../../docs/assets/blooddoc.png)

## Add it

```sh
blood pkg add github:dbettin/blood-docs --path=pkg/blooddoc --name=blooddoc
```

It needs no capabilities. Its one dependency, `docslib`, comes from the same repository.

## Use it

It works in two steps, so the Markdown stays readable for agents and `blood`-style tools, and the HTML gets the layout.

1. `blooddoc.markdown(items, file_url)` writes a page's items as Markdown: a section per kind, each type followed by its methods, then a table of files. An `Item` is what `blood --json map --sig --docs` and `blood show` tell you about a definition, plus its example.
2. Render that Markdown with your own renderer, then pass the HTML to `blooddoc.page(html, options)`. It adds an index of every item with its first sentence and a filter, and turns each item into a card. Every id the Markdown gave an item stays, so links into the page keep working.

```blood show
let md = blooddoc.markdown(items, "https://github.com/me/thing/blob/v1.0.0/")
let html = blooddoc.page(render(md), blooddoc.Options {
    prefixes: ["thing."],   // the index shows `Parser` for `thing.Parser`
    build: "/api/build",    // where Run sends a program; "" leaves Run off
    assets: "/assets/",     // where blooddoc.css and blooddoc.js are served
})
```

Serve `blooddoc.CSS` as `blooddoc.css` and `blooddoc.JS` as `blooddoc.js` from `assets`. The stylesheet reads your site's colors and fonts when it has them (`--panel`, `--ink`, `--mono`, `--sans` and the like) and falls back to dark ones. Set `data-theme="light"` on `<html>` for the light set.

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

`blooddoc.examples(source, dep)` reads them by item name; put each on its `Item`. On the page the function becomes the program's `main`, with the same `needs` and `fails`. The `main` button shows the whole program, Copy copies it, and Run POSTs it to `build`. A server that answers with a `wasm32-wasip1` module gets it run in a worker, with stdout and exit only, for at most 5 seconds. The docs site's server is `apps/docsmcp`. Examples that use one of Blood's own packages send its name in an `X-Blood-Deps` header.
