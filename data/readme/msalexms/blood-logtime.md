# blood-logtime

**Log time seeking for Blood.** Jump to a moment in a huge log without loading it: line timestamps are parsed and file offsets are binary searched. No dependencies.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "logtime", source: .Git { url: "https://github.com/msalexms/blood-logtime", tag: "v0.1.0" } }
]
```

Then run `blood pkg lock`.

## Use

```blood
let when = logtime.parse_target("17/12/2026 06:55", .None)
if when is .Some(t) {
    // `read(offset, length)` returns up to `length` bytes of your file.
    let offset = logtime.seek(size, t) { at, len => read_chunk(at, len) }
}
```

## API

| API | What it does |
| --- | --- |
| `parse_line` | `dd/mm/yyyy`, `yyyy-mm-dd` or `yyyy/mm/dd` followed by `hh:mm:ss` |
| `parse_target` | What a person types: a date and time, or only a time |
| `first_time` | The day a log is on |
| `seek` | Offset of the first line at or after a time |

## Limits

- Lines must be in time order. Time zones and fractions of a second are ignored.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
