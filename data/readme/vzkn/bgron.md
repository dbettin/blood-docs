# bgron

[gron](https://github.com/tomnomnom/gron) rewritten in [Blood](https://github.com/anomalyco/blood). It turns JSON into lines you can grep, and turns those lines back into JSON.

```console
$ bgron two.json | grep twitter
json.contact.twitter = "@TomNomNom";

$ bgron two.json | grep twitter | bgron --ungron
{
  "contact": {
    "twitter": "@TomNomNom"
  }
}
```

The flags, output, colours and exit codes are gron's.

## Speed

| Job | gron 0.7.1 (Go) | fastgron 0.7.7 (C++) | bgron |
|---|---|---|---|
| JSON to gron, 13.6 MB of JSON | 1,256 ms, 566 MB | 60 ms, 31 MB | **46 ms**, 41 MB |
| gron to JSON, 2.5 MB of lines | 682 ms, 5,161 MB | 12 ms, 15 MB | **10 ms**, 11 MB |
| gron to JSON, 26 MB of lines | killed after 110 s | 80 ms, 99 MB | **76 ms**, 75 MB |

Median time and peak memory on an M4 Max with 36 GB, output to `/dev/null`, runs alternating between programs. The input is generated: an array of 40,000 records (4,000 for the 2.5 MB row). All three sort keys in the first row. bgron uses one thread.

To run it yourself, on that data or on your own file:

```sh
python3 tools/bench.py path/to/gron path/to/fastgron path/to/bgron [file.json]
```

The script never runs gron in reverse on the big input, because it can use up your memory.

gron is slow in reverse because each line allocates an array as long as its index and then copies the whole top-level array.

## Same output

`tools/fuzz.py` runs random, corrupted, filtered and shuffled input through gron and bgron and compares exit codes and output:

```sh
python3 tools/fuzz.py path/to/gron path/to/bgron 1 30
```

It leaves out two cases where bgron differs on purpose, marked * below.

## Differences

- No URLs. Use `curl -s URL | bgron`.
- `--no-sort` keeps the input's key order. gron's order is random.
- `--ungron` takes lines over 1 MiB, which gron refuses.
- `--ungron` takes strings with text after a U+FFFD character, which gron refuses.*
- `--ungron --json` keeps numbers as written. gron rounds large ones.*
- `--values FILE` reads the file. gron reads standard input even when you name a file.
- Input is limited to 4 GiB.
- Some error messages are worded differently.

## Build

Needs [Blood](https://github.com/anomalyco/blood#get-started), which is pre-alpha, so `package.blood` pins version 0.0.20. Tested on macOS (Apple Silicon) and Ubuntu 24.04 (arm64).

```sh
blood test
blood build -o bgron
```

MIT licensed, like gron.
