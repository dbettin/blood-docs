# blood-datastar (experimental)

[Datastar](https://data-star.dev) for [Blood](https://blood-lang.org): your server changes the page by
sending it HTML and signals, over Blood's own `http` package. This is not an official Datastar SDK, and
Blood is a pre-alpha, so expect changes.

## Add it to your project

It needs Blood 0.0.22. In your `package.blood`, then run `blood pkg lock`:

```blood
deps: [
    Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] },
    Dep {
        name: "datastar"
        source: .Git { url: "https://github.com/logres-io/blood-datastar", tag: "v0.1.0", path: "datastar" }
        caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler]
    },
]
grants: [
    Grant { via: ["http", "schedule"], caps: [.Clock] },
    Grant { via: ["http", "tls"], caps: [.Fs] },
    Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] },
]
```

The capabilities and grants are those of Blood's own `http` package. This package adds none.

## Use it

```blood
fn add(body: [u8]) -> http.Response fails { http.Answered } {
    let title = datastar.decode_signals<Signals>(std.bytes.to_str(body) ?? "")?.title
    let row = http.HtmlBuf.new()
    row.elem("li", [("id", "todo-1")], title)

    let patches = datastar.Patches.new()
    patches.html(row.finish(), "#todos", .Append)
    patches.signals(Signals { title: "" })
    patches.respond()
}
```

| Call | What it does |
|---|---|
| `patches.html(html, selector, place)` | Morphs `html` into the page, or places it with `.Inner`, `.Replace`, `.Prepend`, `.Append`, `.Before` or `.After` |
| `patches.remove(selector)` | Removes elements |
| `patches.signals(value, only_if_missing)` | Sets signals from the fields of `value` |
| `patches.script(code)` | Runs JavaScript in the page |
| `patches.redirect(path)` | Opens another page of this site |
| `patches.respond()` | The answer to the request |
| `patches.frames()` | The same changes as frames for `http.SseHub`, for streams that stay open |
| `datastar.read_signals<T>(req)` | The page's signals, from the query or the body. Answers 400 if they do not fit `T` |
| `datastar.decode_signals<T>(text)` | The same, for a handler that has only the text |
| `datastar.is_datastar(req)` | Whether Datastar made the request |

HTML comes in as `http.SafeHtml`, which `http.HtmlBuf` escapes, and no line of it can be read as a
Datastar instruction. A selector is not escaped for CSS, so do not build one from what a user sent.

`respond` sends all changes at once. For a stream that stays open, see `http.Exchange` and
`http.SseHub` in Blood's `http` package.

`blood run example.main` starts a to-do list on http://localhost:8080. It was last tried with Datastar
1.0.5.
