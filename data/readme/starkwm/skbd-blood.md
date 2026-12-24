<p align="center">
    <img src="docs/skbd-blood-banner.png" alt="skbd-blood" width="600">
</p>

# skbd-blood

Experimental [Blood](https://blood-lang.org/) port of [skbd](https://github.com/starkwm/skbd), the keyboard shortcut daemon for macOS.

For everyday use, install [skbd](https://github.com/starkwm/skbd), the supported Swift version. This port has no releases.

It has no C sources. Hot keys, key names, file watching and the run loop come from [stark-blood](https://github.com/starkwm/stark-blood). It reads the same configuration, takes the same options and uses the same lock file as skbd v0.0.11, so only one of the two can run at a time.

Requires Blood 0.0.20 on Apple silicon. Blood is pre-alpha and changes without backward compatibility, so newer compilers may need source changes.

```sh
make test    # Run tests
make build   # Optimized build
./skbd --config ~/.config/skbd/skbdrc
```

Grant the built executable Accessibility permission, as described in [getting started](https://github.com/starkwm/skbd/blob/main/docs/getting-started.md#grant-accessibility-permission).

See the skbd documentation for [configuration](https://github.com/starkwm/skbd/blob/main/docs/configuration.md) and [key bindings](https://github.com/starkwm/skbd/blob/main/docs/key-bindings.md).

## Code

| File                                                               | Contents                                                |
| ------------------------------------------------------------------ | ------------------------------------------------------- |
| `main.blood`, `cli.blood`                                          | Startup and options                                     |
| `daemon.blood`                                                     | Handling key presses, signals and changes               |
| `lexer.blood`, `parser.blood`                                      | The configuration language                              |
| `loader.blood`                                                     | Reading configuration                                   |
| `launcher.blood`                                                   | Starting commands                                       |
| `host.blood`                                                       | Instance lock and permission guidance                   |
| `mac.blood`                                                        | Every C declaration                                     |

Everything except starting commands runs on the main thread. Commands start on a serial dispatch queue whose thread has no Blood runtime state, so `launch` in `launcher.blood` must only make C calls.

## Differences from the Swift version

- Shortcuts follow the keyboard layout when it changes. If the new layout lacks a key the configuration uses, the old bindings stay.
- Options are parsed by the standard library's `cli` package, so help and usage errors are worded differently, and `--completions <shell>` prints a completion script for bash, zsh or fish.
- `-c` takes the next word even if it starts with a dash, and `-c=path` means a file named `=path`. Use `-c path` or `--config=path`.
- An unknown option is an error even when `--help` follows it.
- Files hidden only by the Finder's hidden flag are loaded from a configuration directory. Dotfiles are still skipped.

## License

BSD 3-Clause. See [LICENSE](LICENSE).
