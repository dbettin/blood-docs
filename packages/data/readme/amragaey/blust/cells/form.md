<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.svg"><img alt="Blust" src="docs/assets/logo-light.svg" width="380"></picture>
</p>

<h1 align="center">Routes go brrr.</h1>

<p align="center">
  <b>The tiny, fast web framework for <a href="https://github.com/anomalyco/blood">Blood</a>.</b><br>
  Just routes. Cells for the rest.
</p>

<p align="center">Blust is a tiny, fast web framework for the Blood programming language (bloodlang), for HTTP and JSON APIs.<br>
The core only routes; CORS, auth, sessions, TLS and the rest are cells you plug in.</p>

<p align="center"><a href="https://github.com/amragaey/blust/actions/workflows/ci.yml"><img alt="ci" src="https://github.com/amragaey/blust/actions/workflows/ci.yml/badge.svg"></a> <a href="LICENSE"><img alt="license: MIT" src="https://img.shields.io/badge/license-MIT-e11d48"></a> <a href="https://github.com/anomalyco/blood/releases/tag/v0.0.26"><img alt="Blood 0.0.26" src="https://img.shields.io/badge/Blood-0.0.26-0b0b0b"></a> <a href="#quickstart"><img alt="status: pre-alpha" src="https://img.shields.io/badge/status-pre--alpha-orange"></a></p>

<p align="center"><a href="https://blust.dev/"><b>Docs</b></a> · <a href="#quickstart">Quickstart</a> · <a href="#benchmarks">Benchmarks</a> · <a href="#features">Features</a> · <a href="#api">API</a> · <a href="#cells">Cells</a> · <a href="#coming-from-express">From Express</a> · <a href="#philosophy">Philosophy</a> · <a href="#contributing">Contributing</a></p>

```blood
namespace hello

fn hello(req: http.Request, mut res: blust.Res, state: ()) {
    res.send("Hello, World!")
}

pub fn main() fails { std.sys.IoError, http.RouteConflict } {
    provide { std.sys.Host } {
        let app = blust.App.new(())
        app.get("/", hello)
        app.listen(3000u16)?
    }
}
```

## Benchmarks

**Top throughput of the seven frameworks we measured, on 2.2 MiB of memory.**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/throughput-json-dark.svg">
  <img alt="JSON requests per second: Blust 227k, Axum 220k, Fastify 153k, Gin 144k, Hono 140k, Express 95k, FastAPI 15k" src="docs/assets/throughput-json-light.svg" width="760">
</picture>

<br><br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/footprint-dark.svg">
  <img alt="Memory: Blust 2.2 MiB against 12 to 117 MiB. First response: Blust 2.4 ms, Axum 2.5 ms, Gin 5.0 ms, others 36 to 167 ms" src="docs/assets/footprint-light.svg" width="760">
</picture>

| Framework | Language | Plaintext req/s | JSON req/s | p99 ms (JSON) | Memory MiB | First response ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| **Blust** | Blood | **240,745** | **227,095** | 0.49 | **2.2** | **2.4** |
| Axum | Rust | 221,420 | 219,631 | **0.39** | 12.4 | **2.5** |
| Fastify | Node | 161,404 | 153,002 | 0.81 | 117.4 | 57 |
| Gin | Go | 154,716 | 144,036 | 0.90 | 16.1 | 5.0 |
| Hono | Node | 152,510 | 139,929 | 0.88 | 106.9 | 36 |
| Express | Node | 103,685 | 94,522 | 1.31 | 113.2 | 44 |
| FastAPI | Python | 20,523 | 14,634 | 8.58 | 44.8 | 167 |

On JSON that is **2.4× Express**, and a nose ahead of **Axum**, which has the better p99.

**Reference machine:** Apple M4 Max, macOS 15.8.3, 2026-12-27. One core per server, 64
keep-alive connections over loopback, logging off, median of 5 rounds, Blood 0.0.25. Two trivial routes: no
database, TLS or large bodies, so your app will not behave like this. Hono ran on Node.

Don't trust us, run it: `sh bench/build.sh && python3 -I bench/run.py`
([method](bench/README.md), [raw data](bench/results/runs.tsv)).

## Features

- **Familiar shape.** `app.get`, `app.use`, `res.json`, `res.next()`. Nothing to relearn.
- **Native and small.** Compiles to one binary of under 1 MB. No runtime to install on the server.
- **Auto docs.** One line, `app.docs("My API")`, gives you `/openapi.json` and `/docs`.
- **Live updates.** The [`blust.sse` cell](docs/events.md) pushes server-sent events from ordinary
  handlers.
- **Typed JSON.** `blust.body<T>(req)` hands you a `T` or nothing.
- **Tests without sockets.** `app.inject(request)` runs the whole pipeline in-process.
- **Explicit state.** Every handler receives it as an argument. No globals.
- **Polite shutdown.** Ctrl-C and SIGTERM let open requests finish.
- **Production starter.** Dockerfile and a [guide](docs/production.md).
- **Compiler-checked.** Blood won't let state that holds a lock be silently dropped, and each
  package declares the host capabilities it uses.

## Quickstart

You need [Blood v0.0.26](https://github.com/anomalyco/blood/releases/tag/v0.0.26) on your
`PATH`, and the Clang it asks for.

### Add it to your app

Blood has no central registry: packages are Git repositories pinned by tag. Run
`blood new myapp`, then make `package.blood` look like this. Blood asks you to grant
capabilities by hand, which is why they are all spelled out.
`blood pkg add` alone stops with "authority approval required": it does not write the grants for you.

```blood
Package {
    name: "myapp"
    entry: "myapp.main"
    deps: [
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Dep { name: "blust", source: .Git { url: "https://github.com/amragaey/blust.git", tag: "v0.5.0", path: "blust" }, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    ]
    grants: [
        Grant { via: ["http", "schedule"], caps: [.Clock] }
        Grant { via: ["http", "tls"], caps: [.Fs] }
        Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

Put the hello world above in `main.blood` (use `namespace myapp`), then:

```sh
blood pkg lock && blood pkg fetch
blood build --release myapp.main -o app && ./app
```

### Or hack on this repo

```sh
git clone https://github.com/amragaey/blust && cd blust
blood pkg fetch && blood test
blood build --release greet.main -o greet && ./greet
# then: curl 'http://127.0.0.1:3000/hello/ada?lang=en'   and open /docs
```

## API

**App**

| Call | Does |
| --- | --- |
| `blust.App.new(state)` | Creates an app. `state` is passed to every handler |
| `app.get` `post` `put` `patch` `delete` `head` `options` `(path, handler)` | Adds a route. Params as `:id` or `{id}` |
| `app.on(method, path, handler)` | Adds a route for any method |
| `app.use(handler)` | Adds middleware, run in order before every request |
| `app.after(handler)` | Runs after the response is written, and may change it |
| `blust.Router.new<S>()`, `app.mount(prefix, router)` | Group routes under a prefix |
| `app.docs(title)` | Serves `/openapi.json` and `/docs`, behind your middleware |
| `app.schema(method, path, body, response)` | Adds request and response JSON Schemas to the docs |
| `app.listen(port)` | Serves on `127.0.0.1` until Ctrl-C or SIGTERM |
| `app.listen_all(port)` | The same on every interface, for containers |
| `app.listen_shared(port)` | Lets one process per core share the port (Linux) |
| `app.build()` `app.respond(req)` | Serve from your own layer, with databases and logging |
| `app.inject(request)` | Runs one request without a socket |
| `app.not_found(handler)` | Replaces the default 404 |
| `app.close()` | Returns the state, when it holds something to release |

**Handler:** `fn name(req: http.Request, mut res: blust.Res, state: S)`

**Request**

| Call | Returns |
| --- | --- |
| `blust.param(req, name)` | Path parameter, or `""` |
| `blust.query(req, name)` | Decoded query parameter, or `""` |
| `blust.body<T>(req)` | `.Some(T)` for a JSON body that matches, else `.None` |
| `blust.path(req)` | The path without the query |
| `req.header(name)` | Request header, if present |

**Response**

| Call | Does |
| --- | --- |
| `res.status(code)` | Sets the status, such as `201u16` |
| `res.send(text)` `res.json(value)` `res.html(markup)` | Sets the body. The last one wins |
| `res.set(name, value)` | Sets a header. Values containing CR or LF are dropped |
| `res.redirect(location)` | 302 |
| `res.next()` | In middleware: carry on |
| `res.now()` | Unix time of the request, without a clock dependency |
| `res.put(key, value)` `res.local(key)` | Per-request values, such as the signed-in user |
| `res.code()` `res.header(name)` `res.body()` | Read the response, in `after` |

### How a request flows

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/pipeline-dark.svg">
  <img alt="request, router, middleware, handler, response" src="docs/assets/pipeline-light.svg" width="760">
</picture>

## Build with an AI agent

Start from the template; its [`AGENTS.md`](template/AGENTS.md) teaches your agent Blust.

```sh
git clone --depth 1 https://github.com/amragaey/blust && cp -r blust/template myapp && cd myapp
blood pkg lock && blood test
```

Then ask for what you want. Claude Code users can also install the skill:
`cp -r blust/skills/blust ~/.claude/skills/`.

## Cells

The core stays small; plug in what you need. A **cell** is a package: middleware, codec, plugin
or connector.

```blood
app.use(blust.helmet.secure)
app.use(blust.cors.open)
```

[What each cell does and how to write one](docs/cells.md).

## Compare and FAQ

Blust's routing is inspired by Express. Weighing it against Express, Axum or FastAPI?
See [the comparison](docs/compare.md), [the FAQ](docs/faq.md) and [the roadmap](https://github.com/amragaey/blust/issues?q=is%3Aissue+label%3Aroadmap).

## Coming from Express

<table>
<tr><th>Express</th><th>Blust</th></tr>
<tr><td>

```js
function stamp(req, res, next) {
  res.set('x-powered-by', 'me')
  next()
}

function greet(req, res) {
  res.json({
    hello: req.params.who,
    lang: req.query.lang,
  })
}

const app = express()
app.use(stamp)
app.get('/hello/:who', greet)
app.listen(3000)
```

</td><td>

```blood
fn stamp(req: http.Request, mut res: blust.Res, name: str) {
    res.set("x-powered-by", name)
    res.next()
}

fn greet(req: http.Request, mut res: blust.Res, name: str) {
    res.json(Greeting {
        hello: blust.param(req, "who"),
        lang: blust.query(req, "lang"),
    })
}

let app = blust.App.new("me")
app.use(stamp)
app.get("/hello/:who", greet)
app.listen(3000u16)?
```

</td></tr>
</table>

| In Express | In Blust |
| --- | --- |
| `next()` passed as an argument | `res.next()` |
| `req.params.id`, `req.query.q` | `blust.param(req, "id")`, `blust.query(req, "q")` |
| `express.json()` then `req.body` | `blust.body<T>(req)` |
| Globals or `app.locals` | The `state` argument |
| supertest | `app.inject(...)` |
| `res.locals` | `res.put` and `res.local` |

The full, compiled version is in [`examples/greet`](examples/greet/main.blood).

## Philosophy

1. **Guessable beats clever.** If a web developer can't guess it, rename it.
2. **Small enough to read.** A handful of files. Read the whole framework before lunch.
3. **Nothing hidden.** State is an argument. Capabilities are declared. No magic globals.
4. **Fast is a feature, proof is mandatory.** Every number ships with the script that made it.
5. **Say what's broken.** The [known limits](docs/limitations.md) are part of the docs.

## Contributing

Issue first, then a branch, then a pull request. `main` is protected for everyone, and CI must
pass. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and the
[good first issues](https://github.com/amragaey/blust/contribute).

## License

[MIT](LICENSE). An independent project, not affiliated with Anomaly, Blood or Express.
