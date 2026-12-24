<h1><img src="brand/banner.png" alt="Oxy: desktop apps, built with Blood" width="100%"></h1>

A lightweight, cross-platform desktop application framework built with [Blood](https://blood-lang.org/).

> **This is the first version that you can use**, on Windows, and on Linux with a web page. Until 1.0.0, a new version can break your app. See the [plan](PLAN.md) for what comes next.

> **This is an AI-driven project.** AI agents write the code and docs, and a human maintainer directs the work. The agents follow [AGENTS.md](AGENTS.md).

## What it does

Build a desktop app, and choose how to make its interface:

| | Native | Webview |
|---|---|---|
| You write | Blood | HTML, CSS and JavaScript, with any web tools you like |
| Windows | Direct3D 12 | WebView2 |
| Linux | Vulkan, once Blood can build it | WebKitGTK |
| macOS, planned | Metal | WKWebView |

The native front end uses Oxy's own components, drawn by Blood's `pkg/ui`. The webview front end uses the webview already on the system. Neither one adds a browser to your app.

Blood is in early pre-alpha, and its Windows support is experimental. Expect breaking changes.

## Try it

1. Install Blood and the tools it needs.
   - Windows: follow [Blood on Windows](https://github.com/anomalyco/blood/blob/dev/docs/windows-bootstrap.md).
   - Linux (Ubuntu 24.04 or similar): follow the [Blood README](https://github.com/anomalyco/blood#readme), then run `sudo apt install clang libwebkitgtk-6.0-dev`.
2. Download the `oxy` command from the [latest release](https://github.com/mysbryce/oxy/releases/latest), and put it in a folder that is on your `PATH`. [Install Oxy](site/content/en/install.md) has the commands for it.

3. Make an app and run it:

   ```sh
   oxy create
   cd my-app
   oxy dev
   ```

`oxy create` asks for the name and the front end, and for a web page also for the framework: React, Vue, Svelte and the others that [Vite](https://vite.dev/) has. On Linux, choose Webview: a [bug in Blood](https://github.com/anomalyco/blood/issues/229) stops native apps there for now.

The app has an `AGENTS.md`, so an AI agent can work in it right away.

## Read the docs

They are at [oxy.bloodpkgs.org](https://oxy.bloodpkgs.org/), in English, ไทย, 日本語, 简体中文 and Español. The same pages are in [`site/content/en`](site/content/en).

| Start here | Then |
|---|---|
| [Install Oxy](site/content/en/install.md) | [Components](site/content/en/components.md) of native apps, and how to [style](site/content/en/style.md) them |
| [Your first app](site/content/en/first-app.md) | [Vite, React and TypeScript](site/content/en/web-tools.md) in webview apps |
| [State and messages](site/content/en/messages.md) | [Installers](site/content/en/installers.md), [updates and links](site/content/en/updates.md) |

The apps in [`examples`](examples) show each part at work.

## Documents

- [Plan](PLAN.md): what we are building, in order
- [Changelog](CHANGELOG.md): what changed in each version
- [Glossary](GLOSSARY.md): what our words mean
- [Contributing](CONTRIBUTING.md): how to help
- [Code of conduct](CODE_OF_CONDUCT.md): how we treat each other
- [Security](SECURITY.md): how to report a security problem

## Thanks

- [Blood](https://github.com/anomalyco/blood), the language that Oxy is written in, and its `ui` package, which draws native apps
- [crip](https://github.com/drj613/crip) by [drj613](https://github.com/drj613), which attacks our code before every release: it makes every call to the disk fail, one at a time
- [Doto](https://github.com/oliverlalan/Doto), [Geist](https://github.com/vercel/geist-font) and [Anuphan](https://github.com/cadsondemak/Anuphan), the fonts of the installer's window and the website, under the SIL Open Font License
- [Lucide](https://lucide.dev/) and [Simple Icons](https://simpleicons.org/), the icons of the website, under the ISC License and CC0
- [bloodpkgs.org](https://bloodpkgs.org/), which gives the website its name

## License

Oxy is licensed under either of these, at your choice:

- [MIT](LICENSE-MIT)
- [Apache License 2.0](LICENSE-APACHE-2.0)
