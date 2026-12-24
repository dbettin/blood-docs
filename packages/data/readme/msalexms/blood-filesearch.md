# blood-filesearch

**Text search for files too big to load, in Blood.** Finds text and filters lines by reading the file in pieces of 4 MB. No dependencies, no I/O of its own.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "filesearch", source: .Git { url: "https://github.com/msalexms/blood-filesearch", tag: "v0.1.0" } }
]
```

Then run `blood pkg lock`.

## Use

```blood
// The next "timeout" after `from`, wrapping around the file.
let hit = filesearch.find(size, from, "timeout", true, true) { at, len => read_piece(at, len) }

// Every line with either word.
let f = filesearch.Filter.new("ERROR | WARN", true, 10000)
f.push(piece)       // the file in order, in pieces of any size
f.finish()
for hit in f.hits { print("${hit.line}: ${hit.text}") }
```

## API

| API | What it does |
| --- | --- |
| `find` | Offset of the next or previous match, wrapping around the file |
| `Filter.new`, `push`, `finish`, `hits` | Lines with any of the texts separated by ` | `, with their number and offset |
| `CHUNK`, `MAX_LINE`, `MAX_KEPT` | The sizes below, as constants |

## Limits

- You read the file, so it can be on a disk, on a server or in memory. The reader may do IO.
- Plain text only, no regular expressions. Ignoring case folds ASCII letters only.
- A match across two pieces is found.
- `Filter` keeps at most the number of lines you give it, and 4 KB of each. A line over 1 MB is
  treated as several, and a match across that cut is missed.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
