# jsonc

Reads and edits JSON with comments and trailing commas in [Blood](https://blood-lang.org), the
format of `tsconfig.json` and many editor settings files. Edits keep the comments and the layout.

Take this file:

```jsonc
{
  // Servers the agent can use.
  "mcpServers": {}, // none yet
  "port": 8080, /* default */
}
```

Add a server and change the port:

```blood
let text = jsonc.set(text, [.Key("mcpServers"), .Key("files")], server)?
let text = jsonc.set(text, [.Key("port")], 9000u64)?
```

Nothing else moves:

```jsonc
{
  // Servers the agent can use.
  "mcpServers": {
    "files": {
      "command": "npx",
      "args": ["-y", "files"]
    }
  }, // none yet
  "port": 9000, /* default */
}
```

It is pure Blood, with no dependencies, FFI or capabilities.

## Install

```sh
blood pkg add github:AnonJon/blood-jsonc@v0.1.0 --name jsonc
```

## Use

Read a file into your own type:

```blood
@derive(std.Json)
struct Config { name: str, port: u64 }

fn read_config(text: str) -> Config fails { jsonc.Unclosed, std.json.Bad } {
    jsonc.decode<Config>(text)?
}
```

Change one value:

```blood
fn set_port(text: str, port: u64) -> str fails { jsonc.Unclosed, std.json.Bad, jsonc.BadPath } {
    jsonc.set(text, [.Key("port")], port)?
}
```

| Function | Does |
| --- | --- |
| `jsonc.decode<T>(text)` | Decodes a `T` that derives `std.Json` |
| `jsonc.set(text, path, value)` | Sets the value at `path`, adding it if it's missing |
| `jsonc.remove(text, path)` | Removes the member or element at `path` |
| `jsonc.to_json(text)` | Returns plain JSON as a `str` |
| `jsonc.blank(mut bytes)` | Converts a `Vec<u8>` in place |

## Behavior

- **Offsets stay true.** Comments and trailing commas become spaces, and line breaks are kept. The
  output is as long as the input, so `std.json.Bad.at` points into the original text.
- **Comments** are `// ...` to the end of the line and `/* ... */`, which don't nest. A block
  comment that never ends fails with `jsonc.Unclosed { at }`, the offset where it starts.
- **Trailing commas** are allowed once, after a value. `[,]` and `[1,,]` are still errors.
- **A leading byte order mark** becomes spaces.
- **Other mistakes** are left for the JSON decoder to report. `to_json` and `blank` don't check
  that the rest is valid JSON.

It doesn't read other JSON5 syntax, such as single quotes or unquoted keys.

## Edits

A path is a list of steps: `.Key("name")` into an object, `.Index(0)` into an array. `value` is
anything that derives `std.Json`, or a `std.json.Value`.

- **Adding:** a missing key goes after the object's last member, and missing objects on the way are
  created. An index equal to the array's length appends. New text follows the indentation, line
  breaks and trailing commas around it.
- **Layout:** where the text around it is spread over lines, a new object or array is too, except
  for a short list of simple values. In text that is all on one line, it stays on that line.
- **Removing:** the comma goes too, and the line if nothing else is left on it.
- **Comments** are kept, except those inside a value that is replaced or removed. A comment about a
  removed member stays, since there's no telling what it was about.
- **Errors:** text that isn't valid is refused with `jsonc.Unclosed` or `std.json.Bad`. A path that
  doesn't fit fails with `jsonc.BadPath`, as does a key the object has twice.

## Compatibility

Tested with Blood 0.0.19 on macOS (arm64) and Linux (x86-64 and arm64). Blood is pre-alpha, so
later compilers may need changes.

```sh
blood test
```

## License

[MIT](LICENSE)
