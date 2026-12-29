# Affinity

Affinity runs a small language model on your own processor and turns text into
**vectors**, lists of numbers that represent its meaning. Another program can
compare the vectors of a question and a passage to judge how well they match.

It is an experimental library for programmers using
[Blood](https://github.com/anomalyco/blood), an early-stage programming
language. Your program supplies the text and model files. Affinity runs
locally without network access. It does not generate text or rank results.

It supports one public model for this,
[Perplexity Late 0.6B](https://huggingface.co/perplexity-ai/pplx-embed-v2-late-0.6b).
It needs no graphics card.

| To do this | You need |
| --- | --- |
| [Check the library](#try-the-embedding-contract) | Git, Blood and the build tools for your platform |
| [Turn text into vectors](#opt-in-cpu-inference) | Also 2.4 GB of model files. Peak memory was about 4.4 GB in our runs. |
| [Score one question against one passage](lab/PAIR.md) | A different, 91 MB model. Plain ASCII text only. |

## Try the embedding contract

In Affinity, an **embedding** is an ordered list of vectors for one text.
The contract describes the format of the vectors and the information that
travels with them. You can check it on your computer without model files.

To build Affinity or a program that uses it, follow Blood's
[setup steps](https://github.com/anomalyco/blood#get-started).
Linux needs Clang 16 or later. On macOS, install the Xcode Command Line
Tools. Check `blood --version` and use the newest
[official release](https://github.com/anomalyco/blood/releases), including
prereleases, as your default.

```sh
git clone https://github.com/phren0logy/blood-affinity.git &&
cd blood-affinity &&
blood pkg fetch &&
git diff --exit-code HEAD -- package.lock &&
blood pkg fetch --frozen &&
blood test -k 'axes-v1'
```

The first `blood` command downloads [Blood's regex package](affinity/package.blood),
the only dependency. If `package.lock` differs from the committed version,
Git shows the change and the commands stop before testing. Review the
difference before continuing. On success, look for `passed=1 failed=0`.

The [test](affinity/embedding_tests.blood) uses invented vectors with two
numbers each. It checks that a question and three passages keep their values,
their role and the position of each token. A **token** is a word or part of a
word as the model sees it. This checks the format without running a model.
Avidity, a separate ranking library, checks the same examples from its side.
See the [expected scores](DESIGN.md#shared-synthetic-examples).

To run every check, use the [workflow](workflow/main.blood). It checks the
locked dependency and both packages, runs all tests and looks for style problems.

```sh
blood run workflow.main -- verify
```

## Opt-in CPU inference

Affinity never downloads a model. Get these three files yourself from the
[exact version it supports](https://huggingface.co/perplexity-ai/pplx-embed-v2-late-0.6b/tree/7bba8e7cf2075dec747fa8557f41eb90e70361ed)
and keep the same folder layout. The [loader](affinity/cpu.blood) checks each
size and SHA-256 fingerprint and refuses any other file.

| File | Bytes |
| --- | ---: |
| `model.safetensors` | 2,377,321,184 |
| `1_Dense/model.safetensors` | 524,376 |
| `tokenizer.json` | 19,989,705 |

Start in an empty directory. You can skip cloning Affinity for this example.
The last command downloads a pinned version of the library.

```sh
blood new encode_demo
cd encode_demo
blood pkg add github:phren0logy/blood-affinity@7acff294a3ef06b8215fa3016859cc94ef1746b0 --path affinity --caps Scheduler
```

`--caps Scheduler` lets Affinity use several processor threads. Without it,
`blood check` rejects the program. If your own package lists `caps`, include
`.Scheduler` there too. Replace the generated `main.blood` with this.

```blood
namespace encode_demo

priv fn show(name: str, e: affinity.Embedding) needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("$name ${e.matrix().rows()} rows of ${e.matrix().width()}, truncated ${e.metadata().truncated}\n")?
}

pub fn main() -> u8 needs { std.sys.Env, std.sys.Fs, std.sys.Stdio }
    fails { std.sys.IoError, affinity.AssetError, affinity.TensorError, affinity.TokenError,
            affinity.MatrixError, affinity.GateError, affinity.EmbeddingError, affinity.ProjectionError } {
    let args = std.os.args()
    if args.len() != 1 { return 2 }
    let dir = args[0]
    let tokenizer = std.sys.Fs.read("$dir/tokenizer.json")?
    let dense = std.sys.Fs.read("$dir/1_Dense/model.safetensors")?
    let base = std.sys.Fs.read("$dir/model.safetensors")?
    let model = affinity.LateCpu.load(move base, move dense, tokenizer)?
    provide { std.tasks.PoolTasks } {
        show("query", model.encode(.Query, "café")?)?
        show("passage", model.encode(.Document, "A café nearby.")?)?
    }
    0
}
```

Build it and give it the folder that holds the model files.

```sh
blood build encode_demo.main --opt 1 -o encode-demo
./encode-demo /absolute/path/to/model-folder
```

For these two texts it should print

```text
query 3 rows of 128, truncated false
passage 4 rows of 128, truncated false
```

Each row is one vector of 128 numbers. `truncated false` means no text was cut
off. The program shows only the sizes. To score a passage against a question,
pass both sets of vectors to a ranking library such as
[Avidity](https://github.com/phren0logy/blood-avidity).

Keep the loaded model if you have more text to encode. Loading is the slow part
for short text.

### If it fails

- **`std.sys.IoError`** while reading a file means the program could not read
  it. Check the folder path, the `1_Dense` subfolder and file permissions.
- **`affinity.AssetError`** means a model file is missing data, damaged or from
  another version. Replace it with the exact file. Affinity never substitutes one.
- **`SpecialToken`** means the text contains a reserved marker, for example
  `[D]` followed by a space.
  Pass plain text. Affinity adds the marker for the selected role.
- **`truncated` is true** when the text was too long and its end was ignored.
  Check this on both sides before comparing. Use a shorter passage.
- **It is slow.** One short question took about 0.1 seconds once loaded, using eight
  threads on one desktop processor. One passage at the 4,096-token limit took
  [147 seconds](CLAIMS.md#observed--one-full-unicode-document-by-stage) with
  four threads. Set a time limit in your program.

Pass only [text the user selected](docs/weftbook.md). Treat the vectors as
private too, since they are made from that text. The caller also sets the
[number of threads](CLAIMS.md#observed--native-worker-task-budget).

## Where other projects fit

You can use Affinity independently of these two projects.

- [Avidity](https://github.com/phren0logy/blood-avidity) ranks passages. It can
  compare Affinity's vectors with a method called MaxSim, which adds up the best
  match for each token of the question.
- [Fibril](https://github.com/phren0logy/blood-fibril) is a catalogue that tags
  files and searches notes the user allows. Its optional
  [Blood model program](https://github.com/phren0logy/blood-fibril/blob/cc1ebce6c465bec93e65bf74725bf502f7d2117b/lab/worker/main.blood)
  encodes permitted passages with Affinity and ranks them with Avidity. It
  [rejects the whole request](https://github.com/phren0logy/blood-fibril/blob/cc1ebce6c465bec93e65bf74725bf502f7d2117b/lab/worker/main.blood#L76-L84)
  if any text is cut off. Fibril checks access and the source file again before
  showing results. Its ordinary word search does not start a model. For speed,
  Fibril now recommends a separate Rust program and keeps this one as a reference.

The [MiniLM scorer](lab/PAIR.md) is a separate feature. It reads one question
and one passage together and returns a score. Fibril does not use it.
[Comparing it with MaxSim ranking](DESIGN.md#outstanding-work) remains open.

See [how the five Blood projects fit together](docs/blood-ecosystem.md).

## What has been checked

These checks compare numbers with other implementations. They do not show that
the model finds the right passage for your text.

- **The supported model.** The [CPU replay](DESIGN.md#pinned-cpu-replay) checks
  seven more configuration files. [Separate calculations in Blood](CLAIMS.md#observed--independent-passage-vectors)
  agreed on the tested passages. A [comparison with the original code](CLAIMS.md#sampled--upstream-f32-replay)
  passed for two fixed inputs. [Twelve Unicode examples](lab/tokenizer_tests.blood)
  split into the same tokens as the original, as questions and as passages.
- **Graphics card experiments.** These are not part of the library. They cover
  [one projection step](CLAIMS.md#sampled--webgpu-projection-and-readback) against
  a [CPU reference](affinity/signed_projection_tests.blood),
  [seven operations of one layer](CLAIMS.md#sampled--hybrid-06b-layer-on-rtx-4090)
  and a [program that stays loaded](CLAIMS.md#sampled--persistent-gpu-worker)
  across texts of different lengths.
- **A larger 9B model.** This is a [study](DESIGN.md#bounded-9b-feasibility), not
  a supported option. Checks passed on one [document](CLAIMS.md#sampled--9b-document-replay)
  and on [four-row](CLAIMS.md#sampled--9b-query-replay) and
  [nine-row](CLAIMS.md#sampled--9b-tile-boundary) questions. A
  [65-row question](CLAIMS.md#observed--9b-attention-boundary) exceeded the error
  limit at layer 32. An [RTX 4090](CLAIMS.md#observed--persistent-9b-gpu-buffers)
  could keep part of 16 layers in memory. Keeping all 32 ran out.

See the [vector format](DESIGN.md#embedding-contract-v1),
[claims and measurements](CLAIMS.md) and [project instructions](AGENTS.md).

## License

[MIT](LICENSE) © 2026 Andrew Nanton. The [Blood skill](.agents/skills/blood/LICENSE)
has its own MIT notice. Model weights are distributed separately under
their respective terms.
