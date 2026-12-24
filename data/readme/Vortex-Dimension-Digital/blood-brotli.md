# blood-brotli

A Brotli ([RFC 7932](https://www.rfc-editor.org/rfc/rfc7932)) encoder in pure
[Blood](https://github.com/anomalyco/blood): no FFI and no capabilities. Blood's own
`brotli` package only decompresses; this one, `brotli_encode`, is for the other half.

It has the 12 levels of Google's encoder, windows from 1 KiB to 16 MiB, streams with
`flush`, and dictionaries. It passes the encoder tests of Google's brotli v1.2.1
([docs/conformance.md](docs/conformance.md)), and on the files of those tests its output is
smaller than Google's at every level.

## Install

Each version is a tag of this repository, and its [release](https://github.com/Vortex-Dimension-Digital/blood-brotli/releases) says
what is new in it:

```sh
blood pkg add github:Vortex-Dimension-Digital/blood-brotli@vX.Y.Z --name=brotli_encode
```

## Use

```blood
// Level 11 and a window of 4 MiB, the defaults.
let small = brotli_encode.compress(data)

// Another level, to a new vector or at the end of one.
let page = brotli_encode.compress_level(data, 5)?
let size = brotli_encode.compress_level_into(data, 5, mut out)?

// All the options. Values out of range fail with an EncodeError.
let big = brotli_encode.compress_with_options(data, brotli_encode.EncodeOptions { level: 9, window_log: 24 })?
```

A dictionary is any text that the decoder also has, such as the previous version of a file. The
decoder needs the same one: `brotli -d -D old.js`, for example.

```blood
let dict = brotli_encode.Dict.raw_content(old)
let patch = brotli_encode.compress_with_dict(new, dict)
```

`Encoder` takes the data in pieces and appends what is ready to `out`. After a `flush`, all the
data so far can be decompressed. The memory it takes depends on the level, the window and the
dictionary, not on how long the stream is.

```blood
let e = brotli_encode.Encoder.with_options(brotli_encode.EncodeOptions { level: 5 })?
let out: Vec<u8> = []
e.push("hello, ", mut out)?
e.flush(mut out)?
e.push("world", mut out)?
e.finish(mut out)?
```

`std.compress` has the same names and shapes for gzip and zstd.

## Levels

| Levels | How they work | Good for |
| --- | --- | --- |
| 0–3 | Take the last place with the same bytes, or one of the last two, and use one code for each kind of symbol. From 2 on, they also look for words of Brotli's own dictionary. | Data that is made and sent once |
| 4–9 | Look at more and more places, wait for better copies at the next bytes, and change codes with the data and its context. | Pages made on request, and larger files at 7 to 9 |
| 10–11 | Look for the cheapest way to write each block, in two or three passes. | Files that are compressed once and sent many times |

Against Google's encoder (v1.2.1), with the 24 files of its tests that are not compressed,
14,805,172 bytes in all, and a window of 2^24:

| Level | Size | Google | Difference | Time | Google |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 7017668 | 7215077 | −2.74 % | 0.099 s | 0.033 s |
| 1 | 6978637 | 7079390 | −1.42 % | 0.098 s | 0.045 s |
| 2 | 6894314 | 7805038 | −11.67 % | 0.112 s | 0.074 s |
| 3 | 6813889 | 7776915 | −12.38 % | 0.141 s | 0.085 s |
| 4 | 5618063 | 7651037 | −26.57 % | 0.440 s | 0.157 s |
| 5 | 5614980 | 7018858 | −20.00 % | 0.511 s | 0.194 s |
| 6 | 5576039 | 7018637 | −20.55 % | 0.665 s | 0.237 s |
| 7 | 4818458 | 6697019 | −28.05 % | 1.955 s | 0.717 s |
| 8 | 4804446 | 6683872 | −28.12 % | 2.491 s | 1.247 s |
| 9 | 4731462 | 6229179 | −24.04 % | 4.889 s | 2.902 s |
| 10 | 4326926 | 4912735 | −11.92 % | 14.420 s | 25.576 s |
| 11 | 3838716 | 3904964 | −1.70 % | 23.444 s | 33.554 s |

One of the files, `bb.binast`, is 12 of those 15 MB. Without it, the output is from 0.5 %
(level 11) to 6.6 % (level 0) smaller. The times are of one fast core of an Intel Core Ultra 5
125U. `mise run compare` measures all of it again.

## Develop

You need [mise](https://mise.jdx.dev) and git. mise installs everything else, at the
versions in `mise.toml`: Blood, Zig (whose `zig cc` is the C compiler that Blood needs)
and apm.

```sh
mise trust && mise install
mise run check       # types, lints and tests
mise run test        # only the tests
mise run conformance # Google's test suite and many cases more: docs/conformance.md
mise run compare     # size and time per level against Google's encoder
mise run google      # Google's brotli, to test against, in target/brotli-ref
mise run agents      # the Blood skill, for coding agents
mise run bump --auto # a new version
```

Run Blood through `tools/blood`, not `blood`: it sets Zig as the C compiler and keeps
the caches in `target/`.

Commits follow [Conventional Commits](https://www.conventionalcommits.org), and the next version comes
from them. `mise run bump --auto`, on a `main` that passes on Buildkite, writes it in `package.blood`,
tags it, pushes both and writes the release on GitHub. Blood needs no more than the tag to install it.

## License

[MIT](LICENSE). The encoder follows part of the design of the Brotli Authors' encoder, some of
it through Dropbox's translation to Rust: [LICENSE.brotli](LICENSE.brotli) has their notices.
