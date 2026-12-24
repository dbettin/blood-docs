# bCode (experimental)

A port of [gCode](https://github.com/cagatayldzz/gcode) to the [Blood](https://blood-lang.org/) language. It is an early
skeleton: it has no window yet. Progress is tracked in [issue #41](https://github.com/cagatayldzz/bcode/issues/41).

```sh
sh scripts/ci/install-blood.sh          # once
export PATH="$HOME/.blood/bin:$PATH"
sh scripts/fetch-grammars.sh           # once: the Tree-sitter grammars
blood test
blood run ws.desktop.main
```

The reference is gCode `v0.104.0`; see [parity](docs/parity.md).

[Toolchain](docs/toolchain.md) · [Layout](docs/layout.md)
