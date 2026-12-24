<p align="center">
    <img src="docs/stags-blood-banner.png" alt="stags-blood" width="600">
</p>

# stags-blood

Window tagging daemon for macOS, written in pure [Blood](https://blood-lang.org) on [`stark-blood`](https://github.com/starkwm/stark-blood) (`macos`, `ipc`, and `skylight`) with no C sources or custom FFI.

`stags` assigns one or more tags to each window in the active macOS Space. Choose which tags to show, and the daemon parks other windows at a display edge without switching native Spaces.

## Requirements

- Apple silicon Mac with macOS 15 or later
- [Blood](https://blood-lang.org) `0.0.20`
- Accessibility permission for `stags`

## Quick start

Fetch the dependencies and build the binary:

```sh
blood pkg fetch
make build
```

Start the daemon (default socket `~/.config/stags/control.sock`):

```sh
./stags daemon
```

Tag the focused window and switch views:

```sh
./stags window set work
./stags view work
./stags query
```

Restore parked windows and stop the daemon:

```sh
./stags stop
```

## CLI commands

```text
Usage: stags daemon [--socket PATH]
       stags query [--socket PATH]
       stags subscribe [--socket PATH]
       stags view TAG... [--socket PATH]
       stags view-toggle TAG [--socket PATH]
       stags window set TAG... [--window ID] [--socket PATH]
       stags window add TAG [--window ID] [--socket PATH]
       stags window remove TAG [--window ID] [--socket PATH]
       stags restore [--socket PATH]
       stags stop [--socket PATH]
       stags --version
```

Parked window frames are persisted atomically to `$XDG_STATE_HOME/stags/parking.json` (defaulting to `~/.local/state/stags/parking.json`) for crash recovery.

## Development

```sh
make check
make lint
make test
make build
```

Unit, daemon, and Unix-socket integration tests run hermetically under `macos.fake.Mac`, `skylight.fake.Spaces`, `ipc.fake.Bus`, `std.sys.Signals.Test`, and `std.sys.MemFs` without Accessibility permission or a live desktop.

## License

BSD 3-Clause. See [LICENSE](LICENSE).
