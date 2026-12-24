<p align="center">
  <a href="https://echohtp.github.io/blood58/"><img src="docs/img/banner.svg" alt="blood58: a drop-in bs58, many times faster, same output" width="100%"></a>
</p>

<p align="center">
  <a href="https://echohtp.github.io/blood58/"><b>Watch every step, live in your browser</b></a>
</p>

**blood58** replaces [`bs58`](https://github.com/cryptocoinjs/bs58). It encodes a Solana address 14× faster, with the same functions and the same output. It has no dependencies. The core is written in [Blood](https://blood-lang.org) and ships as 23 KB of WebAssembly inside the package.

```sh
npm i blood58
```

```diff
- import bs58 from 'bs58'
+ import bs58 from 'blood58'
```

Every call stays as it is. `require('blood58')` works too, and types are included.

## Numbers

<img src="docs/img/numbers.svg" alt="Bar charts of the time to encode one address, one signature and one transaction with blood58 and four other libraries. The table below has the numbers." width="100%">

Nanoseconds per value, encode / decode. Lower is better.

<!-- numbers -->

|  | address (32 B) | signature (64 B) | transaction (1232 B) |
| --- | --: | --: | --: |
| **blood58** | 161 / 192 | 419 / 496 | 44,646 / 43,854 |
| blood58 bulk | 91 / 132 | 294 / 392 | 47,434 / 44,806 |
| blood58 plain | 420 / 323 | 1,591 / 1,306 | 471,705 / 321,063 |
| bs58 | 2,397 / 1,626 | 9,229 / 6,045 | 3,063,163 / 1,813,750 |
| @exodus/bytes | 566 / 1,071 | 7,830 / 4,449 | 1,718,545 / 1,359,972 |
| @scure/base | 1,621 / 509 | 4,126 / 1,398 | 837,542 / 309,167 |
| @solana/kit | 5,087 / 6,263 | 12,344 / 13,721 | 2,666,879 / 2,089,396 |
| **blood58 against bs58** | **14× / 8×** | **22× / 12×** | **68× / 41×** |

Apple M2 Max, Node 24.13.0, 2026-12-24.

<!-- /numbers -->

Each figure is the median of nine rounds with one value per call, except `blood58 bulk`, which uses `encodeMany` and `decodeMany`. `blood58 plain` is the JavaScript fallback. All tools get the same random values in turn, and every result is checked. Run it on your machine with `npm run bench`.

## API

```js
import bs58, { encodeMany, decodeMany, engine } from 'blood58'

bs58.encode(bytes)          // Uint8Array or number[] to string
bs58.decode(text)           // string to Uint8Array, throws 'Non-base58 character'
bs58.decodeUnsafe(text)     // the same, but undefined on bad input

encodeMany(bytes)           // 32-byte values, back to back, to string[]
encodeMany(bytes, 64)       // any other size
decodeMany(texts)           // string[] to one Uint8Array, back to back
decodeMany(texts, 64)

engine()                    // 'wasm', or 'plain' when WebAssembly is not available
```

The first three match bs58 v6, including error messages and accepted argument types.

## Before you use it

- **It is a bigger download.** 17 KB gzipped, against 1.5 KB for bs58. If a page encodes a handful of addresses, stay with bs58.
- **React Native gets the plain engine.** Its JavaScript engine has no WebAssembly, so blood58 switches to its own JavaScript version. That one also beats bs58 in Node (see `blood58 plain` above). It has not been measured on a phone.
- **So do pages with a strict content policy**, unless `script-src` allows `wasm-unsafe-eval`.
- **It is not constant-time.** Neither is bs58. Don't use either on private keys where someone could measure timing.
- **It is new.** Version 0.1, tested side by side with bs58, not yet proven in production. Blood calls itself early pre-alpha.

## How it works

bs58 takes one byte at a time and multiplies it through every digit found so far, with a division at each step. An address takes about 730 of those steps, and twice the length takes four times as many.

blood58 cuts the input into 32-byte blocks and converts each into nine digits of base 58<sup>5</sup> using a table of powers. Neighbouring blocks are then merged by multiply and add, carrying once every 32 rows. Decoding does the same in the other direction, with blocks of 45 characters. That leaves very little division.

The code is in [`src/base58.blood`](src/base58.blood), under 400 lines.

## How it is checked

`npm test` compares blood58 with the real bs58, on both engines:

- every length from 0 to 420 bytes, and values up to 6,000 bytes
- 6,000 random strings, decoded or refused the same way
- every kind of bad character, at different places
- bs58's own test vectors
- the bulk functions against one call at a time
- the steps drawn on the landing page, against the Blood source and bs58

## Building

`npm run build` puts `dist/` together from `js/`. The WebAssembly file is in the repo, so you only need the Blood compiler to change the core:

```sh
node scripts/build.mjs --blood    # needs blood, and clang and wasm-ld with wasm32 support
npm test
```

`BLOOD_CC` and `BLOOD_WASM_LD` point Blood at a specific clang and wasm-ld.

## License

[MIT](LICENSE). Notices for the parts written by others are in [THIRD_PARTY.md](THIRD_PARTY.md). blood58 is an independent project, not affiliated with Blood or its makers.
