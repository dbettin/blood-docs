<p align="center"><img src="https://raw.githubusercontent.com/vasanthsreeram/spinalcord/media/banner.webp" alt="A spine is pulled out of a pool of blood. Its name: Spinalcord." width="100%"></p>

<h3 align="center">Swap one part of your app. Nobody gets thrown out.</h3>

<p align="center">
  <a href="https://github.com/cordiverse/cordis">Cordis</a>, rewritten in <a href="https://github.com/anomalyco/blood">Blood</a>. A plugin runtime for programs that never stop.
</p>

<p align="center">
  <a href="https://blood-lang.org"><img src="https://img.shields.io/badge/written%20in-Blood%200.0.22-c4122a?style=for-the-badge&labelColor=1b0508&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPHBhdGggZmlsbD0iI2ZmZiIgZD0iTTEyIDEuNUMxMiAxLjUgNC41IDEwIDQuNSAxNS4yYTcuNSA3LjUgMCAwIDAgMTUgMEMxOS41IDEwIDEyIDEuNSAxMiAxLjV6Ii8%2BPC9zdmc%2B&logoColor=white" alt="written in Blood 0.0.22"></a>
  <a href="https://github.com/anomalyco"><img src="https://img.shields.io/badge/language%20by-Anomaly-8d0616?style=for-the-badge&labelColor=1b0508&logo=github&logoColor=white" alt="language by Anomaly"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/MIT-c4122a?style=for-the-badge&labelColor=1b0508&logo=opensourceinitiative&logoColor=white" alt="MIT"></a>
  <br>
  <a href="https://github.com/vasanthsreeram/spinalcord/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/vasanthsreeram/spinalcord/ci.yml?branch=main&style=for-the-badge&label=tests&labelColor=1b0508&logo=githubactions&logoColor=white" alt="Tests"></a>
  <img src="https://img.shields.io/badge/macOS-3a3a3a?style=for-the-badge&labelColor=1b0508&logo=apple&logoColor=white" alt="macOS">
  <img src="https://img.shields.io/badge/Linux-3a3a3a?style=for-the-badge&labelColor=1b0508&logo=linux&logoColor=white" alt="Linux">
  <img src="https://img.shields.io/badge/dependencies-0-c4122a?style=for-the-badge&labelColor=1b0508" alt="dependencies 0">
  <img src="https://img.shields.io/badge/needs%20Node-no-c4122a?style=for-the-badge&labelColor=1b0508&logo=nodedotjs&logoColor=white" alt="needs Node no">
</p>

<p align="center">
  <b><a href="#how-it-works">How it works</a> · <a href="#swaps-a-plugin-487-times-faster-than-cordis">Speed</a> · <a href="#quick-start">Quick start</a> · <a href="#what-you-get">Features</a> · <a href="#all-the-numbers">All the numbers</a> · <a href="#thank-you">Thank you</a></b>
</p>

```sh
blood pkg add github:vasanthsreeram/spinalcord@v0.1.1
```

## How it works

You know [Cordis](https://github.com/cordiverse/cordis): apps made of plugins, where one can break and the others keep running. This is Cordis in Blood.

<p align="center"><img src="https://raw.githubusercontent.com/vasanthsreeram/spinalcord/media/flood.webp" alt="A drop of blood lands on the word Cordis and floods the screen" width="800"></p>

<p align="center"><img src="https://raw.githubusercontent.com/vasanthsreeram/spinalcord/media/swap.webp" alt="A restart throws a thousand people out. Swapping one plugin keeps them all online." width="800"></p>

Say a thousand people are using your app, and you want to change the AI. Normally you restart everything, and everyone gets thrown out. With Spinalcord you replace that one plugin. It cleans up after itself, the new one starts, and everything that doesn't need it keeps running.

## Swaps a plugin 487 times faster than Cordis

And 168 times faster than cordis-rs, the Rust version. If our swap took one second, Cordis would take eight minutes.

<p align="center"><img src="https://raw.githubusercontent.com/vasanthsreeram/spinalcord/media/race.webp" alt="Two chats side by side: Spinalcord answers after one second, Cordis still shows three dots" width="800"></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/swap-dark.svg">
  <img alt="Replacing a plugin: Cordis 25,345 ns, cordis-rs 8,738 ns, Spinalcord 52 ns" src="docs/swap-light.svg" width="840">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/more-dark.svg">
  <img alt="Start a plugin: Cordis 20,458 ns, cordis-rs 487, Spinalcord 77. Restart: 5,178, 7,822, 30. Event to 32 listeners: 4,758, 2,373, 83. Start 32 waiting plugins: 162,889, 50,492, 875" src="docs/more-light.svg" width="840">
</picture>

## And a lot smaller

Thirty Spinalcord apps fit in the memory of one Cordis app.

<p align="center"><img src="https://raw.githubusercontent.com/vasanthsreeram/spinalcord/media/box.webp" alt="Thirty small Spinalcord creatures fall into a box the size of one Cordis app" width="800"></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/small-dark.svg">
  <img alt="Memory of a small app: Cordis 49 MB, cordis-rs 2.4 MB, Spinalcord 1.5 MB. On the disk: Cordis with Node.js 66 MB, cordis-rs 1.4 MB, Spinalcord 0.2 MB" src="docs/small-light.svg" width="840">
</picture>

These charts measure the runtime alone, with plugins that do nothing. Cordis and cordis-rs also run async plugins for you, which costs time, and 45 of the 49 MB are Node.js itself. [All numbers and how to run them](#all-the-numbers).

## Quick start

Describe your app with three types: its plugins, its services, and the messages you want back from listeners, timers and cleanups.

```rust
@derive(Copy) pub enum Plugin { Database, Greeter }
pub struct Service { greeting: str }
@derive(Copy) pub enum Msg { CloseDatabase, Greet }

let cord: spinalcord.Cord<Plugin, Service, Msg> = spinalcord.Cord.new()

// The greeter comes first, but it waits for the database.
let _ = cord.spawn(cord.root(), spinalcord.Spec.new("greeter", Plugin.Greeter).using("db"))?
let _ = cord.spawn(cord.root(), spinalcord.Spec.new("database", Plugin.Database))?
```

One function does the work. It may use any service you like, such as files or the network:

```rust
match job {
    .Start { cx, plugin } => match plugin {
        .Database => {
            let _ = cord.cleanup(cx, .CloseDatabase)?
            let _ = cord.publish(cx, "db", Service { greeting: "hello" })?
        },
        .Greeter => { let _ = cord.on(cx, "visit", .Greet)? },
    },
    .Undo { msg, .. } => { /* close what msg names */ },
}
```

The whole program is in [`examples/hello`](examples/hello/main.blood):

```console
$ blood run hello.main
database: open
greeter: ready
hello, Ada
database: closed
```

[`examples/chat`](examples/chat/main.blood) loads two tenants from JSON, changes one while it runs, and uses timers.

[`examples/body`](examples/body/main.blood) shows the order: a brain and an eye wait for a heart, the heart is torn out, and everything stops and starts again in the right order.

> [!WARNING]
> **Early version.** Blood itself is pre-alpha, and this API may still change. This version is built for Blood 0.0.22.

## What you get

| | | |
|:-:|---|---|
| 🔌 | **Services** | A plugin starts when everything it uses is there. When a service goes away or is replaced, its users stop and start again by themselves. |
| 🧷 | **Safe order** | A plugin's users are **fully cleaned up before the plugin itself**. During cleanup, a plugin still sees the services it started with. |
| 🧹 | **Cleanup** | Everything a plugin registers goes away with it, newest first. A failed start is rolled back and tried again when a service it uses changes. |
| 🫀 | **One breaks, the rest run** | When a plugin fails, only that plugin stops. The others stay up and keep answering events. |
| 🔁 | **Live changes** | `restart`, `update` (same id, new config), `replace` (new id, after the old one is gone), `spawn_child` (stops with its owner), `shutdown`. |
| 📣 | **Events** | `emit`, `emit_all`, `query` (first answer wins) and `waterfall` (each listener changes the value), with scopes, `once`, `first` and `global`. |
| 🏠 | **Realms** | Give a tenant its own database and share the metrics: `isolate`, `new_realm`, `place`. |
| ⏱️ | **Timers** | `after` and `every`, on a clock that you pass in. Tests never have to wait. |
| 📋 | **Plans** | Load plugins from JSON with groups, realms and disabled rows. A misspelled field is an error that says where. |
| 🔍 | **Insight** | `fibers()` shows each plugin's state and what it's waiting for; `watch` keeps a log of changes. |

`blood map 'spinalcord.*' --docs` lists every function.

## Why it's easy to put in any app

A `Cord` is an ordinary value. It has no threads, locks, async runtime, clock or global state, and asks for no capabilities. You ask it for the next job, do the job your way, and tell it how it went:

```rust
while cord.next() is .Some(step) {
    let spinalcord.Step { ticket, job } = move step
    // Start a plugin or undo something: here, on a thread, or after an await of your own.
    cord.done(move ticket)      // or cord.fail(move ticket, "why")
}
```

The ticket is `linear`: **a program that forgets to finish a job doesn't compile.** For the simple case, `cord.settle { .. }` runs this loop for you.

## Compared with cordis-rs

What Spinalcord does better than the Rust port:

- **Cleanup order is guaranteed between plugins.** A database can't close while a plugin that uses it is still cleaning up. cordis-rs hides the service first, but doesn't wait for its users.
- **No self-deadlock to guard against.** Nothing in a cord waits, so a plugin may dispose or restart itself, or anyone else, at any time. cordis-rs needs a `LifecycleRecursion` error for this.
- **No type mismatches at run time.** Services and messages are your own enums, so the compiler checks them.
- **It runs where you want.** No Tokio, no dependencies.
- **It has `shutdown`,** and children that stop with their owner.

## What cordis-rs has that Spinalcord doesn't

- **Built-in async.** Here you run the jobs, on whatever you like.
- **Catching panics.** A trap in Blood ends the program. Return failures instead.
- **Thread-safe handles.** To share a cord, put it in a `Shared<Mutex<..>>`.
- **Layered service configuration, a logger, and veto hooks on updates.** Put config in your plugin value, log in your job function, and check an update before you call `update`.
- **`around` listeners.** `waterfall` goes one way.

## All the numbers

The same cases on one Apple M5 Mac: Cordis 4.0.0-rc.16 on Node 25.8, cordis-core 0.6.1, and Spinalcord 0.1.1.

| Case | Cordis (TypeScript) | cordis-rs (Rust) | Spinalcord (Blood) |
|---|---:|---:|---:|
| Start a plugin | 20,458 ns | 487 ns | 77 ns |
| Restart a plugin | 5,178 ns | 7,822 ns | 30 ns |
| Replace a plugin | 25,345 ns | 8,738 ns | 52 ns |
| Event to 1 listener | 794 ns | 142 ns | 7 ns |
| Event to 32 listeners | 4,758 ns | 2,373 ns | 83 ns |
| New service, 1 user starts | 13,994 ns | 7,948 ns | 54 ns |
| New service, 32 users start | 162,889 ns | 50,492 ns | 875 ns |
| A small app, open to close | 45 ms | 2.4 ms | 1.7 ms |
| Its memory | 49 MB | 2.4 MB | 1.5 MB |

Read these fairly:

- Both versions of Cordis run async plugins, and that costs time. A cord leaves async and threads to you.
- The plugins here do nothing, so this is only the runtime's own cost.
- Of the TypeScript app's 45 ms and 49 MB, 36 ms and 45 MB are Node itself.
- The small apps are each project's hello example, so they aren't line for line the same.
- On the disk: each project's hello example as a stripped release build, and for Cordis the main library of Node 25.8 from Homebrew. Its packages come on top.
- Spinalcord's column is the slowest of eight runs. The TypeScript column is the middle one of three, and the Rust column comes from cordis-core's own benchmark.

Run them yourself: `blood build bench.main -o bench-sc && ./bench-sc`, and [`bench/cordis.mjs`](bench/cordis.mjs) for the TypeScript one.

The charts come from [`docs/charts.py`](docs/charts.py).

## Good to know

- Your plugin and message types must be cloneable. Keep big or linear things in services.
- An id or context of a stopped plugin is refused, never reused by mistake. With several cords in one program, give each its own number: `Cord.tagged(2)`.
- Names of services and events are remembered for the life of the cord. Don't make them up per request; use a realm or a scope for that, which leave nothing behind.

## How it's tested

`blood test` runs a test for each behaviour above, plus random programs that check the runtime's rules after every step with up to four jobs open at once. To run more of those: `blood test --release -k 'random programs' --seeds 0:400` (7 million steps).

## License

[MIT](LICENSE). See [NOTICE](NOTICE) for the credit to Cordis.

## Thank you

Spinalcord stands on other people's work:

| | | |
|:-:|:-:|:-:|
| <a href="https://github.com/kitlangton"><img src="https://github.com/kitlangton.png?size=160" width="80" alt="kitlangton"></a> | <a href="https://github.com/shigma"><img src="https://github.com/shigma.png?size=160" width="80" alt="shigma"></a> | <a href="https://github.com/dshbox"><img src="https://github.com/dshbox.png?size=160" width="80" alt="dshbox"></a> |
| **[Kit Langton](https://github.com/kitlangton)** and **[Anomaly](https://github.com/anomalyco)** | **[Shigma](https://github.com/shigma)** and the **[Cordis](https://github.com/cordiverse/cordis)** team | **[dshbox](https://github.com/dshbox)** |
| for [Blood](https://github.com/anomalyco/blood), the language | for Cordis and the idea behind all of this | for [cordis-rs](https://github.com/dshbox/cordis-rs), the Rust version we learned from |

This is an independent project. It isn't made or endorsed by any of them.

<p align="center"><img src="https://raw.githubusercontent.com/vasanthsreeram/spinalcord/media/eyes.webp" alt="The creature looks at the install line, then at you, and lunges" width="800"></p>

<p align="center"><b>One line, and it's yours. Don't worry. It doesn't hold a grudge.</b></p>
