# Vein

A small web browser for macOS, written in [Blood](https://github.com/anomalyco/blood) on top of the
system `WKWebView`. It ships no browser engine of its own.

> **Status: early.** Vein opens one window on one page. There is no address bar, no back or forward
> and no tabs yet. It is not ready for everyday browsing. Blood itself is pre-alpha.

## What works

- One window showing `https://example.com`, or the page given with `--url`.
- Ads and trackers from a small built-in list are blocked before the first page loads.
- If the block list cannot be compiled, Vein loads nothing and says why.
- Certificate checks are WebKit's defaults. Vein has no code that can override them.

## Requirements

- A Mac with Apple Silicon, macOS 15 or later. Developed and tested on macOS 26.7 only.
- Xcode or the Xcode Command Line Tools.
- Blood 0.0.22. Follow [Blood's install steps](https://github.com/anomalyco/blood#get-started), and
  read the install script before running it. Its `--version 0.0.22` option picks this release.
- Python 3, only for the end-to-end test.

## Build and run

From the repository root, with `blood` on your `PATH` (the installer puts it in `~/.blood/bin`):

```sh
blood run                          # open the browser
blood build vein.main -o vein      # or build a binary, then run ./vein
```

Quit with Cmd-Q or the window's close button.

### Options

Pass them after `--`, as in `blood run vein.main -- --url https://www.wikipedia.org`.

| Option | Effect |
|---|---|
| `--url URL` | Open this page instead of the home page |
| `--also-block DOMAIN` | Also block this domain when another site loads it; repeatable |
| `--smoke` | Load the page, print what happened and exit (status 1 if nothing loaded) |
| `--bad-rules` | For testing: compile an invalid block list, to see the failure path (status 2) |

## Test

```sh
blood check
blood lint
blood test                  # unit tests
tests/blocking_test.sh      # end to end; needs a logged-in macOS session
```

The end-to-end test builds Vein, serves a page from a local server and reads the server's log to see
which requests arrived. It first shows that all of them arrive without a block rule, then that the
blocked ones do not arrive with it. It blocks `localhost` through the same rule generator as the
built-in list; it does not contact the listed domains.

## How blocking works

`rules.blood` holds the domain list and turns it into WebKit content rules. Each rule covers a
domain and its subdomains, and applies only when a different site makes the request. The rules are
compiled and attached to the web view's configuration before the view exists, and WebKit enforces
them.

## Layout

| File | Contents |
|---|---|
| `main.blood` | Entry point |
| `options.blood` | Command-line options |
| `rules.blood` | Block list and rule generation |
| `blocking.blood` | Compiling the list, and refusing to browse if that fails |
| `web_view.blood`, `window.blood` | Web view, window and menu |
| `smoke.blood` | `--smoke` mode |
| `cocoa.blood` | Objective-C and C bindings |
| `strings.blood` | String conversions |
| `shim/rules.m` | The one piece of Objective-C, and why it is needed |
| `tests/` | End-to-end test |

## License

Copyright 2026 Varadaraj Acharya. Licensed under the [Apache License, Version 2.0](LICENSE); see also
[NOTICE](NOTICE).
