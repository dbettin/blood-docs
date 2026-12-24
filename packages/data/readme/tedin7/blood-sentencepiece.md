# blood-sentencepiece

A SentencePiece **Unigram** tokenizer in pure [Blood](https://github.com/anomalyco/blood) for the XLM-RoBERTa family: XLM-R, multilingual E5, BGE-M3. It reads `sentencepiece.bpe.model` and gives the token ids that Hugging Face `tokenizers` gives.

No `unsafe`, no FFI, `caps: []`. The only dependency is Blood's own `proto`. Needs Blood 0.0.22.

## Install

```sh
blood pkg add github:tedin7/blood-sentencepiece@v0.1.1 --name sentencepiece
```

## Use

```blood
let t = sentencepiece.Tokenizer.xlm_roberta(model)?   // model: [u8], the .model file
let ids = t.encode_single("query: ciao mondo", 512)   // <s> … </s>, cut to 512 ids
let bare = t.encode("ciao mondo")                     // without <s> and </s>
let name = t.piece(ids[1])                            // .Some("▁que…")
```

## How close it is

Compared with `tokenizers` 0.23.3 and the multilingual E5 vocabulary (250,002 ids) on 7,546 texts:

| Texts | Different |
|---|---|
| 1,500 real ones, mostly Italian and technical | 0 |
| 46 chosen by hand: emoji, Arabic, Thai, control characters, special tokens | 0 |
| 6,000 random mixes of awkward characters | 9 |

All nine have an Indic virama right after something that is not a consonant (`½्क`). Blood's `std.text` splits characters by Unicode 18, which changed that rule (GB9c); `tokenizers` follows an older version.

Loading the vocabulary takes about 30 ms, encoding about 85,000 short texts per second on one core of an arm64 tablet.

## Limits

- Unigram models only. BPE, word and character models, user-defined pieces and byte fallback fail with `Unsupported`.
- Ids follow the XLM-RoBERTa layout (`<s>` 0, `<pad>` 1, `</s>` 2, `<unk>` 3, then the pieces, `<mask>` last), not the raw SentencePiece ids.
- Encoding only: no decoding, no text pairs, no character offsets.
- `<s>`, `</s>`, `<pad>`, `<unk>` and `<mask>` written in the text become special tokens, as in `tokenizers`. Remove them first if the text is not trusted.

## Development

```sh
blood check --all-errors && blood lint && blood test
```

Independent project, not part of Blood, SentencePiece or Hugging Face. Written with an AI assistant (Claude). MIT licence.
