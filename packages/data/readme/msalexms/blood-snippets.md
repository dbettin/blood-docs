# blood-snippets

**Command snippets for Blood.** `{{name:default}}` command templates and a small snippet store that reads and writes TOML.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "snippets", source: .Git { url: "https://github.com/msalexms/blood-snippets", tag: "v0.2.0" } }
]
```

Then run `blood pkg lock`.

## Use

```blood
let values: Map<str, str> = Map.new()
values.insert("pod", "api-0")
let cmd = snippets.render("kubectl -n {{ns:default}} logs {{pod}}", values)

let store = snippets.Store.default_seeded()
let saved = store.to_toml()
let loaded = snippets.Store.from_toml(saved)?
```

## API

| API | What it does |
| --- | --- |
| `params`, `render` | Extract and fill placeholders; Go templates like `{{.Names}}` are left alone |
| `Store` | `default_seeded`, `from_toml`, `to_toml`, `upsert`, `remove` |

## Limits

- The store does not touch the file system: read and write the TOML text yourself.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
