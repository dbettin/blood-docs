<p align="center">
  <img src="assets/banner.png" alt="Vampi">
</p>

# Vampi

Software you change by asking. Vampi is a workspace that runs on your own computer. Say what should be
different, and the coding agent you already use rebuilds the screen while you keep working on it.

**[Try it in your browser](https://nearbycoder.github.io/vampi/)**. The page runs Vampi itself, in any of
its designs, and plays recorded runs of a real agent.

<p align="center">
  <a href="https://nearbycoder.github.io/vampi/designs/"><img src="assets/readme/designs.webp" width="100%" alt="The home of one Vampi in sixteen designs"></a>
</p>

The whole interface is made of small modules, so a design can change all of it: the frame, the buttons, how a
page is laid out. There are a [hundred to start from](https://nearbycoder.github.io/vampi/designs/).

<p align="center">
  <a href="https://nearbycoder.github.io/vampi/apps/"><img src="assets/readme/apps.webp" width="100%" alt="Eighteen mini apps, each in a look of its own"></a>
</p>

And [a thousand mini apps](https://nearbycoder.github.io/vampi/apps/), each one file. Open one on the site, press
**Copy page** and paste it into your Vampi. Then ask for what should be different about it.

Everything in it is written in [Blood](https://github.com/anomalyco/blood), a young programming language.

## How it works

A screen in Vampi is a small program in a database, next to your cards and tasks. Your devices run it.

1. You ask for a change.
2. The agent reads the screen's source and edits it.
3. Vampi checks the edit, and every connected device runs the new version.

Nothing restarts. Your records, filters and unfinished text are kept apart from the screen, so
changing the screen leaves them alone. Any change can be undone.

The agent is a program you already use: Claude Code, Codex, Antigravity or OpenCode. Vampi runs the
vendor's own program and never sees your login.

## Download

[**Mac, Windows, Linux and Android**](https://github.com/nearbycoder/vampi/releases/latest). From 0.2.0 on, the app on a computer keeps itself up to date. Open the
app and press **Use this computer**: Vampi runs in it, for as long as it is open. The Android app is a
window on the Vampi of a computer. There is no iPhone app to download yet.
Linux needs glibc 2.38 or newer, as in Ubuntu 24.04, and a Vulkan driver.

To reach Vampi from other devices, close the app and start the server that came with it by itself:
`bin/vampi-server --listen 0.0.0.0 --pair`, on a Mac in `/Applications/Vampi.app/Contents/MacOS`.

## From the source

You need [Blood 0.0.19](https://github.com/anomalyco/blood#install), Node 20 or newer for the web
build, and at least one agent that is already signed in: Claude Code, Codex, Antigravity or OpenCode.

```sh
git clone https://github.com/nearbycoder/vampi && cd vampi
blood pkg fetch                                   # the packages it uses
scripts/build-web.sh                              # the web client, into dist/web
node scripts/pack.mjs                             # the screens and two styles, into dist/vampi.pack
blood build vampi.main -o dist/bin/vampi          # the server
dist/bin/vampi                                    # prints a link that pairs your browser
```

Your data lives in `~/.local/share/vampi`. `dist/bin/vampi --help` lists the options.

**Other devices.** Start the server with `--listen` and its Tailscale or local address, or `--listen
0.0.0.0` for all of them, then open the link it prints there. `--pair` makes a new code later. A
device can hold several servers and switch between them from the name at the top left.

**Live GitHub data** goes through [`gh`](https://cli.github.com), so sign in with `gh auth login`.

### Apps

| | Build it | How far it has been tried |
|---|---|---|
| Web | `scripts/build-web.sh` | In Chrome at desktop and phone sizes, against the real server |
| Linux | `scripts/desktop.sh run`, or `bundle` for an archive (clang 19 or newer) | On one machine |
| Android | `scripts/build-android.sh` (downloads about 5 GB of tools) | On an emulator, not on a phone |
| macOS 15 or newer | `scripts/desktop.sh bundle`, on a Mac: one `.dmg` for Apple silicon and Intel | Started on GitHub's machines, with the server that comes with it. Nobody has used it on a computer of their own yet |
| Windows | `.github/workflows/desktop.yml` | Started on GitHub's machines, with the server that comes with it. Nobody has used it on a computer of their own yet |
| iOS | `scripts/build-ios.sh`, on a Mac with Xcode | The client before this one started on GitHub, up to the connect screen. The new one shares its shell with Android; only its Blood half has been compiled, and it has not been built or started on a Mac yet |

GitHub builds the Linux, macOS and Windows apps when their code changes on `main`, and puts them into
a draft release for each tag. Signed in to GitHub, you find the newest at the end of each [desktop run](https://github.com/nearbycoder/vampi/actions/workflows/desktop.yml?query=branch%3Amain+is%3Asuccess).
The macOS app is signed and checked by Apple, so it opens like any other.

`scripts/test.sh` runs every test.

## Where things are

| Folder | What it holds |
|---|---|
| `packages/crypt` | The database: records, history and undo |
| `kit`, `styles`, `screens` | Everything you see: parts, looks and built-in screens. [docs/PAGES.md](docs/PAGES.md) is their language |
| `library`, `styles` | The mini apps and styles of the website, which are not in the app. Copy one there and paste it into Vampi: [docs/COPY.md](docs/COPY.md) |
| `packages/stage` | Runs pages |
| `packages/pulse` | What changed between two lists, so only that is sent |
| `packages/harness` | Runs the agents |
| `packages/client` | What every app shares: state and drawing |
| `packages/coven` | Pairing, chats, actions and the tools agents use |
| `packages/spell` | Programs that call your connected services, for agents and automations |
| `packages/bond` | Connected services |
| `packages/veins`, `packages/tap` | Live data: GitHub, web feeds, webhooks and schedules |
| `packages/lair` | The mark and the icons |
| `apps/` | The server, and the web, desktop, Android and iOS apps |
| `apps/demo`, `site/` | The public site, with the server's core in it as WebAssembly. `scripts/build-site.sh serve` shows it |
| `assets/` | The logo, app icon and banner. `scripts/build-icons.sh` renders the PNGs |

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how the parts fit together.

## Status

Vampi is early. Expect missing pieces, rough edges and changes that break your data. Keep a copy of
anything you care about.

Blood is pre-alpha, and its cryptography has not been audited. Do not put Vampi on the open
internet. Reach it over [Tailscale](https://tailscale.com) or a local network you trust.

## License

[MIT](LICENSE).
