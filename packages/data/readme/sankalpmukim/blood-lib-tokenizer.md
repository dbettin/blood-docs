# tokenizer

OpenAI's `cl100k_base` byte-pair encoding (the GPT-3.5 and GPT-4 tokenizer), written in
[Blood](https://github.com/anomalyco/blood), behaving like
[`gpt-tokenizer`](https://github.com/niieani/gpt-tokenizer) 3.4.0.

The vocabulary and the Unicode tables it needs are baked into the binary as `const` data, so
the library loads nothing, builds no index at start-up, needs no capabilities and keeps no
global state. Pure Blood: no FFI, no I/O, no global mutable state.

See:

- [`docs/how-gpt-tokenizer-works.md`](docs/how-gpt-tokenizer-works.md) — the encoding pipeline
  (vocabulary, pre-tokenization, BPE merge, special tokens, decode, chat layout) and the
  `gpt-tokenizer` 3.4.0 quirks this library matches or deliberately follows upstream on.
- [`docs/approaches.md`](docs/approaches.md) — how the library is implemented, alternatives
  considered, verification results, timings and binary size.

## Public API

Everything lives in namespace `tokenizer`. There are three entry points:

- `tokenizer` — the encoding itself, with explicit `ChatFormat` for chats;
- `tokenizer.gpt4` — the same API with ChatML bound, like `gpt-tokenizer/model/gpt-4`;
- `tokenizer.cl100k_base` — the encoding plus chat functions that take a `ChatFormat`, like
  `gpt-tokenizer/cl100k_base`.

| function | result |
| --- | --- |
| `encode(text, options?)` | `Vec<u32>` token ids; fails with `tokenizer.Error` |
| `decode(tokens)` | `str`; fails with `.UnknownToken` |
| `count_tokens(text, options?)` | `u64` token count |
| `is_within_token_limit(text, limit, options?)` | `.Some(n)` with `n <= limit`, or `.None` |
| `encode_chat(chat, format?, options?)` | `Vec<u32>`; `format` is `.Chatml` or `.Gpt35`, omitted on `gpt4` |
| `count_chat_tokens(chat, format?, options?)` | `u64` |
| `is_chat_within_token_limit(chat, format?, limit, options?)` | `.Some(n)` or `.None` |
| `VOCABULARY_SIZE` | `100264` (100,256 mergeable + 8 special tokens) |
| `error_message(error)` | the exact message `gpt-tokenizer` throws |

Types:

- `ChatMessage { role: Option<str>, name: Option<str>, content: str }` — absent `role` is
  `"system"`, absent `name` is the role.
- `ChatFormat { Chatml, Gpt35 }` — `Chatml` is the `gpt-4` layout (`<|im_sep|>` between name
  and content, nothing between messages); `Gpt35` uses `"\n"` for both separators.
- `EncodeOptions { allowed_special, disallowed_special, prime_with_assistant_response }` — see
  below.
- `SpecialSet { All, Only(Set<str>) }` — `All` is gpt-tokenizer's string `"all"`; a
  `Only` set holding `"all"` keeps its set semantics.
- `Error` — `.ConflictingSpecialOptions`, `.DisallowedSpecial { token }`,
  `.UnknownToken { token }`.

### Examples

```blood
let ids = tokenizer.gpt4.encode("Hello, world!")?        // [9906, 11, 1917, 0]
let text = tokenizer.gpt4.decode(ids)?                   // "Hello, world!"
let count = tokenizer.gpt4.count_tokens("Hello, world!")?
let ok = tokenizer.is_within_token_limit("Hello, world!", 4)?   // .Some(4)
let tooLong = tokenizer.is_within_token_limit("Hello, world!", 3)?  // .None
```

Special tokens are rejected by default. Allow one, some, or all:

```blood
let options = tokenizer.EncodeOptions { allowed_special: .Some(.All) }
let ids = tokenizer.gpt4.encode("a<|endoftext|>b", options)?   // [64, 100257, 65]

// Only <|im_start|> and <|im_end|> allowed:
let some: Set<str> = []
some.insert_str_view("<|im_start|>")
some.insert_str_view("<|im_end|>")
let options = tokenizer.EncodeOptions { allowed_special: .Some(.Only(some)) }
```

Chats:

```blood
let chat: Vec<tokenizer.ChatMessage> = [
    tokenizer.ChatMessage { role: .Some("user"), content: "Hello, how are you?" },
    tokenizer.ChatMessage { role: .Some("assistant"), content: "I'm doing great." },
]
let ids = tokenizer.gpt4.encode_chat(chat)?              // ChatML layout
let n = tokenizer.gpt4.count_chat_tokens(chat)?
let ids35 = tokenizer.encode_chat(chat, .Gpt35)?         // GPT-3.5 newline layout
```

`prime_with_assistant_response` (default `"assistant"`; `""` omits the priming) customizes the
end of a chat.

### Special-token options

`allowed_special` and `disallowed_special` follow `gpt-tokenizer` 3.4.0's
`processSpecialTokens`, quirks included. In particular:

- default rejects every special token;
- `allowed_special: All` allows every special token and turns off rejection;
- `allowed_special: All` with `disallowed_special: All` is an error;
- `allowed_special: All` with `disallowed_special: Only(B)` makes the tokens in `B` ordinary
  text (neither allowed nor rejected);
- a `disallowed_special` set on its own turns the rejection check off (all special tokens become
  ordinary text);
- the string `"all"` and a set containing `"all"` differ in the conflict case.

The full table is in `docs/how-gpt-tokenizer-works.md` §4.

### Differences from installed `gpt-tokenizer` 3.4.0

Default `encode`/`count_tokens`/`is_within_token_limit`/chat behavior matches the installed
package exactly, including the quirk that tokens starting with a byte order mark cannot be
produced by encoding. Two 3.4.0 bugs are fixed by following upstream `main` instead of
reproducing broken state:

- explicit special-token options use a proper forward search, not 3.4.0's broken sticky-regex
  scan (invisible with default options, where rejection is separate);
- `decode` decodes each raw-byte run independently and preserves a leading BOM, rather than
  sharing one streaming `TextDecoder` across calls (whose result depends on earlier calls).

See `docs/how-gpt-tokenizer-works.md` §7 for transcripts and details.

## Installation

Add the library to a Blood workspace from its Git tag:

```bash
blood pkg add github:sankalpmukim/blood-lib-tokenizer@v0.1.0 --name tokenizer
blood pkg lock
```

The repository is named `blood-lib-tokenizer`, but the package and its namespace are `tokenizer`;
hyphens cannot be used in Blood identifiers, and a dependency name must match the fetched
`package.blood`, so pass `--name tokenizer`. The library declares `caps: []` and needs no `--caps`,
grants or other setup. In a workspace, put the dependency in the root `workspace.blood` (or
`package.blood` if there is no workspace) as printed by `blood pkg add`. `harness/` and `bench/`
are nested workspace packages for development, so fetching this repository includes only the root
library package and none of their development binaries or `.Stdio`/`.Clock` capabilities.

Then use it from a package whose dependency edge grants nothing:

```blood
Package {
    name: "app"
    entry: "app.main"
    caps: []
    deps: [Dep { name: "tokenizer" }]
}
```

```blood
// app/main.blood
namespace app

pub fn main() -> u8 {
    let text = "Hello, world!"
    let ids = tokenizer.gpt4.encode(text)??
    let back = tokenizer.gpt4.decode(ids)??
    std.sys.Stdio.write_out("${back} (${tokenizer.gpt4.count_tokens(text)??} tokens)\n")??
    0
}
```

## Development

This directory is a Blood workspace whose root is the library package (`caps: []`,
`test_caps: [.Fs]`). `harness/` and `bench/` are auxiliary nested workspace members for
development; they are not part of the fetched library package.

```bash
blood check                 # typecheck package and workspace members
blood test                  # unit tests (66 tests)
blood lint                  # lint
bun tools/diff_test.mjs     # differential harness vs installed gpt-tokenizer 3.4.0
bun tools/bench.mjs         # encode/count/limit benchmark vs Bun gpt-tokenizer
node tools/gen_tables.mjs   # regenerate tables from data/ (generator is hash source of truth)
```

`tools/diff_test.mjs` needs a local `gpt-tokenizer` 3.4.0 checkout (set `GPT_TOKENIZER=...` to
the package directory; the default assumes a sibling `bot-agent/node_modules/gpt-tokenizer` under
`$HOME/code/bot-platform`) and reads a 22,722-line sample from its `bot-agent/src` tree in
read-only mode (override with `BOT_AGENT=...`; falls back to a deterministic synthetic corpus if
absent).

Current verification: **307,162 differential cases, 0 mismatches**; Blood release benchmark over
1,208,373 bytes / 286,277 tokens encodes in **23.62 ms/iter** (51.2 MB/s) versus gpt-tokenizer's
**34.04 ms/iter** (35.5 MB/s), 1.44× faster. Release benchmark binary size: **2,744,156 bytes**.
See `docs/approaches.md` for the full breakdown.

`blood` used: v0.0.20 at `~/.blood/bin/blood`.
