# bigjson

A terminal JSON viewer for files that do not fit in memory. Written in [Blood](https://github.com/anomalyco/blood).

It shows the first screen in about 10 ms, even for a 1 GB file, and uses about 3 MB of its own memory for it.

```text
▾ 2 keys
  ▸ meta: 1 key  {"version": 1}
  ▾ data: 2 keys
    ▾ rows: 1996000 items
      ▾ [0]: 6 keys
          id: 0
        ▾ user: 3 keys
            name: "user 0"
            email: "u0@example.com"
data.rows[0].user.name                                             indexing 41%  0%
```

## Build and run

You need Blood 0.0.23 and Clang 16 or newer.

```sh
blood build bigjson.main -o bigjson
./bigjson data.json
```

## Keys

| Key | Action |
|---|---|
| `↑` `↓` or `k` `j` | move one row |
| `PgUp` `PgDn` or `b` `f` | move one page |
| `Home` `End` or `g` `G` | go to the start or the end |
| `→` or `l` | unfold, then go to the first child |
| `←` or `h` | fold, then go to the parent |
| `Enter` or `Space` | fold or unfold |
| `c` `e` | fold or unfold all siblings |
| `/` | search for text |
| `n` `N` | next or previous match |
| `y` | copy the path, such as `data.rows[79].name` |
| `q` | quit |

Search is case-sensitive and looks at the text exactly as it is in the file. If the file stores `я` as `\u044f`, search for `\u044f`.

## Compared with jless

[jless](https://github.com/PaulJuliusMartinez/jless) 0.9.0 on a Mac with 24 GB of memory, 998 MB files with 1,996,000 records, already in the disk cache. In `flat.json` the records are the top-level array. In `nested.json` they are inside `data.rows`, and the search target is after the last record.

| | bigjson | jless |
|---|---|---|
| First screen | 0.01 s | 1.8–2.2 s |
| Open and go straight to the end | 0.8 s | 1.9–2.3 s |
| Go to the end later | 0.02 s | 0.02 s |
| Search, match near the start (`flat.json`) | 0.02 s | 0.2 s |
| Search, match after 1 GB (`nested.json`) | 0.05 s | 1.3 s |
| Own memory (peak footprint) | 2.8 MB | 5.6–11.7 GB |

A 27 GB file on the same Mac: first screen 0.06 s, the end after 31 s, a search through the whole file 12 s, own memory 26 MB. jless was not run on it.

What the table does not show:

- On small files both open at once, and jless does more: regex search, a line mode, copying values, YAML.
- jless reads the whole file before it shows anything, so everything is ready after that. bigjson shows the start and keeps reading in the background. Until that ends, it can go only as far as it has read.
- Own memory does not include the pages of the file that the system keeps in its cache. The system can take those back at any time.

To repeat the measurement (needs `tmux` and macOS):

```sh
python3 bench/gen.py /tmp
python3 bench/measure.py /tmp/flat.json 'user 0' '1995999]' 'u3999@example.com' '[3999]' 3 ./bigjson "$(which jless)"
python3 bench/measure.py /tmp/nested.json 'user 0' 'data.total' '"total"' 'data.total' 3 ./bigjson "$(which jless)"
```

## How it works

The file is mapped into memory, not loaded. One pass checks the JSON and remembers only the objects and arrays larger than 64 KB, with a mark inside them about every 64 KB. Anything smaller is read again from the file when it is on screen.

The tree on screen is always the part that has been checked. That is why a broken or cut-off file still opens: you see everything before the error, and its line and column.

## Limits

- One JSON document per file. JSON Lines is not supported.
- Long strings are cut at the edge of the window. Search brings a match inside one into view.
- Up to 10,000 nested levels.
- Do not shorten the file while it is open. The program will crash, as with any mapped file.
- Tested on macOS. On Linux, copying goes through the terminal (OSC 52) and has not been tested.

## Tests

```sh
blood test
```

## License

[MIT](LICENSE)
