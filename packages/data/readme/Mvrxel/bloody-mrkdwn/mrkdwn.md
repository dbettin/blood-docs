<img src="assets/icon.svg" width="64" height="64" alt="">

# bloody-mrkdwn

I wanted to see how fast I could turn Markdown into HTML. So far, about **1.6 GB/s on one core**.

`mrkdwn` is a CommonMark renderer written in [Blood](https://blood-lang.org/). It matches 652 of 652 CommonMark 0.31.2 examples byte for byte.

## Try it

You'll need Blood 0.0.19 and Clang 16 or later. If your Clang has a versioned name like `clang-18`, set `BLOOD_CC` to that name.

```sh
blood build cli.main -o out/mrkdwn
printf 'That was *bloody* quick.\n' | ./out/mrkdwn
./out/mrkdwn README.md > readme.html
```

**Sanitize the HTML if you don't trust the Markdown.** Raw HTML and `javascript:` links pass through.

## What you get

Plain CommonMark. No tables, task lists or strikethrough. Blood is still pre-alpha.

In Blood, use [`mrkdwn.to_html`](mrkdwn/lib.blood) for one document. For a whole directory, reuse a `Renderer`. It keeps its buffers, so the HTML you get back lasts until the next call.

The limit is 256 MiB per document. The CLI rejects longer files. The library traps.

## How fast?

We ran [simdown's benchmarks](https://github.com/trevorah/simdown/tree/main/bench) on one core of an AMD EPYC 9554P. Runs on this VM vary by up to 15%. We took the best of three interleaved rounds.

| Renderer | Geomean, MB/s |
| --- | ---: |
| **mrkdwn** | **1581** |
| simdown, AVX2 port | 518 |
| ox-content | 465 |
| pulldown-cmark | 317 |
| md4c | 266 |
| simdown as shipped | 177 |
| cmark | 135 |

Why two rows for simdown? Its SIMD code runs only on arm64, so it falls back to scalar code on x86. We wrote the [AVX2 port](bench/simdown-amd64.patch) ourselves for this comparison.

simdown publishes **959 MB/s on an Apple M4**. We haven't run any benchmarks on an M4.

## How it works

Take the `*bloody*` in the example above. The renderer writes the first asterisk as plain text. When it finds the second, it moves `bloody` over to make room for `<em>`.

How does it find that second asterisk? A scan marks special characters in bitmaps, 64 bytes at a time. The renderer can jump straight to the next mark. We borrowed the bitmap idea from [simdown](https://github.com/trevorah/simdown) and [simdjson](https://arxiv.org/abs/1902.08318).

## License

[MIT](LICENSE). See [THIRD-PARTY.md](THIRD-PARTY.md) for third-party notices.
