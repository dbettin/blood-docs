# blood-inertia (experimental)

[Inertia](https://inertiajs.com) for [Blood](https://blood-lang.org): pages in React, Vue or Svelte, with
their data from ordinary routes, over Blood's own `http` package. This is not an official Inertia
adapter, and Blood is a pre-alpha, so expect changes.

## Add it to your project

It needs Blood 0.0.22. In your `package.blood`, then run `blood pkg lock`:

```blood
deps: [
    Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] },
    Dep {
        name: "inertia"
        source: .Git { url: "https://github.com/logres-io/blood-inertia", tag: "v0.2.0", path: "inertia" }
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
fn people() -> http.Response {
    let page = inertia.page("People")
    page.prop<Vec<str>>("names", names())
    if page.deferred("stats") { page.prop<Stats>("stats", slow_stats()) }
    page.render()
}
```

The handler's layer `needs { inertia.Visits }`. List the state first, then your app, then the middleware:

```blood
let config = inertia.Config { version: "1", head: inertia.vite_tags(manifest, "src/main.tsx") ?? "" }
provide { inertia.VisitState, WebLive, Web.App, inertia.Handle(config) } { http.serve(8080)? }
```

| Call | What it does |
|---|---|
| `page.prop(name, value)` | Adds a prop, unless a partial reload leaves it out |
| `page.wants(name)` | Whether this visit takes the prop, to skip work it does not need |
| `page.deferred(name, group)` | For a slow prop: the browser asks for it after the page shows |
| `page.optional(name)` | True only when a partial reload asks for the prop |
| `page.merge(name, value)` | Adds to the list the browser has |
| `page.errors(messages)` | The message for each refused field of a form |
| `page.encrypt_history`, `page.clear_history` | Protect pages in the browser's history |
| `inertia.location(url)` | Leaves the app, for another site or a full page load |
| `inertia.vite_tags(manifest, entry, base)` | Script and style tags from the text of Vite's `manifest.json` |

When `version` changes, browsers load the page again.

## Render on the server

To send a first visit its page already rendered, build Inertia's `ssr` script, run it with Node.js or
Bun, and use `HandleSsr` in place of `Handle`:

```blood
let ssr = inertia.Ssr {} // http://127.0.0.1:13714
provide { inertia.VisitState, WebLive, Web.App, http.DnsLookup, http.ClientFetch(ssr.client()), inertia.HandleSsr(config, ssr) } { http.serve(8080)? }
```

It also needs a `std.Log` layer. When the rendering server is away, fails, or takes longer than
`timeout_ms` (3000), the browser renders the page instead, and the server is not asked again for
`pause_secs` (10). Its answer is written into the page as it is, so run only your own script there. Give
a page its title in one place: `Config.head`, or `Head` in the page.

## What it does not do

- **No sessions.** After a refused form, keep the errors yourself, answer `303` to the form's page, and
  give them to `page.errors` there. If your session keeps them for one request, use `inertia.is_stale`
  to keep them for one more when the scripts have changed.
- **No CSRF check.** Add one before you accept forms from logged-in users.
- It does not serve your built scripts, or start the rendering server.
- `Config.head` is written into the page as it is, so never put a user's text in it.

`blood run example.main` starts an app in React on http://localhost:8080. It was last tried with
Inertia 3.12.
