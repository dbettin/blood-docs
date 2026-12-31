# srcview

A source code browser for Blood's `http` server. It serves folders of files under a URL prefix: a folder answers a listing, and a file answers its text, highlighted, with a link for every line (`#L12`). Add `?raw`, or send an `Accept` header without `text/html`, and you get plain text, which suits agents. It serves only regular files and real folders and never a dot file. Every step below the folder you give it is checked, so a symlinked folder or file, or a `..`, can't reach outside it; the folder itself may be a symlink.

[Vials](https://vials.blooddocs.dev/), the unofficial Blood package browser, uses it at `/src/`. It is not affiliated with the Blood language project.

## Add it

```sh
blood pkg add github:dbettin/blood-docs --path=pkg/srcview --name=srcview \
  --caps=.Clock --caps=.Fs --caps=.Net --caps=.Process --caps=.Random --caps=.Scheduler
```

The first time, `blood pkg add` stops and prints the grants Blood's `http` package needs. Paste them into your `package.blood` next to `deps`, then run the same command again:

```rust
grants: [
    Grant { via: ["srcview", "http"], caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    Grant { via: ["srcview", "http", "schedule"], caps: [.Clock] }
    Grant { via: ["srcview", "http", "tls"], caps: [.Fs] }
    Grant { via: ["srcview", "http", "tls.io"], caps: [.Fs, .Net] }
]
```

## Use it

Each tree is a folder under one root, listed under a key: the key `hello` serves `ROOT/hello` at `/src/hello/`. Hand the requests for your prefix to `srcview.respond`:

```rust
layer Browse(move trees: Map<str, srcview.Tree>): http.Exchange needs { std.sys.Fs } {
    fn routes(mut _b: http.RouterBuilder) fails { http.RouteConflict } {}
    fn handle(_meta: http.RequestMeta, mut req: http.Request, _body: http.CompletedBody) -> http.Outcome {
        .Reply(srcview.respond("/srv/files", srcview.Options {}, trees, req))
    }
}
```

```rust
trees.insert("hello", srcview.Tree { name: "hello", repo: "me/hello", rev: "main", note: "My first program." })
```

- **`Tree`** names a tree. It can also give a label above the breadcrumbs, a GitHub `repo`, `path` and `rev` for the GitHub link, a `home` page link, and a note under the top listing. A folder inside a tree that is a tree itself is marked as a package.
- **`Options`** sets the URL `prefix` (default `/src/`), the page `shell` that HTML answers go in (`{{TITLE}}`, `{{BODY}}` and `{{CSS}}`), and a `title_suffix`.
- **`CSS`** holds base styles. It's in the default shell; add it to your own, or style the `src-` classes yourself. Code highlighting uses docslib's `t-` classes.
- A `.skipped` file at the top of a tree names files left out of it, and the listing says so.
