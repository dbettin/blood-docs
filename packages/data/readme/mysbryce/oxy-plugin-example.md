# Example plugin for Oxy

A plugin for [Oxy](https://github.com/mysbryce/oxy) is a normal [Blood](https://blood-lang.org/) package with functions. It does not need Oxy itself, so it works in webview apps, native apps and any other Blood program. Copy this repository to start your own.

This plugin, `computer`, has two functions:

- `computer.name()` gives the computer's name.
- `computer.variable(name)` gives an environment variable.

## Use it

Add it to your app, with the one permission that it needs. Replace `COMMIT` with the full commit from this repository:

```sh
blood pkg add github:mysbryce/oxy-plugin-example@COMMIT --name computer --caps .Env
```

Then name each function that your page may call:

```blood
match call.name {
    "computer.name" => call.attempt { _: std.json.Value => try computer.name() }
    _ => call.not_allowed()
}
```

The page can now call `await oxy.call("computer.name")`. It cannot call `computer.variable`, because the app does not name it. [`examples/plugin`](https://github.com/mysbryce/oxy/tree/main/examples/plugin) in Oxy is a complete app.

## License

[MIT](LICENSE-MIT) or [Apache License 2.0](LICENSE-APACHE-2.0), at your choice.
