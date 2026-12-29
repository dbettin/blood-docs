# blood-vad

A very light [Silero VAD](https://github.com/snakers4/silero-vad) for browsers and servers. It tells you when someone is
speaking. The code is 20 KB of WebAssembly written in [Blood](https://github.com/anomalyco/blood), plus a 1 MB model. It
does not need ONNX Runtime.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/y0u-0/blood-vad/main/docs/charts/browser-dark.svg">
  <img alt="Live audio in Chrome takes 12.9 µs instead of 143, and in Safari's engine 12.7 µs instead of 140" src="https://raw.githubusercontent.com/y0u-0/blood-vad/main/docs/charts/browser-light.svg">
</picture>

## Install

```sh
npm install blood-vad
```

## Use

```js
import { Vad, VadIterator } from "blood-vad";

const load = async (url) => (await fetch(url)).arrayBuffer();
const vad = await Vad.load(await load("/vad.wasm"), await load("/vad-16k.f32"));

// Find the speech in a recording: [{ start, end }, ...] in samples
vad.segments(audio);

// Or follow live audio, 512 samples at a time
const live = new VadIterator(vad);
live.process(chunk); // { start }, { end } or null
```

Serve `vad.wasm` and `vad-16k.f32` from `node_modules/blood-vad/build`. Audio is a mono `Float32Array` at 16 kHz with
values from -1 to 1. Create one `Vad` per audio stream.

- **8 kHz audio.** Load `vad-8k.f32` and pass 256 samples at a time.
- **48 kHz recordings.** Call `vad.segments(audio, { sampleRate: 48000 })`. Convert live audio to 16 kHz first.

[js/index.d.ts](https://github.com/y0u-0/blood-vad/blob/main/js/index.d.ts) lists every option. The defaults are the same as Silero's.

## Speed

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/y0u-0/blood-vad/main/docs/charts/server-dark.svg">
  <img alt="Live audio in Node takes 31.8 µs instead of 344 on AMD EPYC, 34.3 instead of 419 on ARM Neoverse, and 12.8 instead of 140 on an Apple M4 Pro" src="https://raw.githubusercontent.com/y0u-0/blood-vad/main/docs/charts/server-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/y0u-0/blood-vad/main/docs/charts/native-dark.svg">
  <img alt="The native library, scoring 20 calls together, takes 21.2 µs instead of 110 on AMD EPYC, 21.9 instead of 133 on ARM Neoverse, and 8.2 instead of 68 on an Apple M4 Pro" src="https://raw.githubusercontent.com/y0u-0/blood-vad/main/docs/charts/native-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/y0u-0/blood-vad/main/docs/charts/size-dark.svg">
  <img alt="The download is 1.0 MB instead of 4.9" src="https://raw.githubusercontent.com/y0u-0/blood-vad/main/docs/charts/size-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/y0u-0/blood-vad/main/docs/charts/steps-dark.svg">
  <img alt="Time fell from 140 µs with ONNX Runtime to 20, 15.1, 13.7 and then 12.8" src="https://raw.githubusercontent.com/y0u-0/blood-vad/main/docs/charts/steps-light.svg">
</picture>

- **Blood, with an FFT.** Silero computes its spectrogram with a large matrix. An FFT needs far fewer steps.
- **Winograd first layer.** The slowest layer now needs half the multiplications.
- **Fewer branches.** The code that skips zeros no longer makes the processor guess.
- **Wider weight blocks.** Each trip to memory feeds more of the calculation.

[docs/development.md](https://github.com/y0u-0/blood-vad/blob/main/docs/development.md) has the commands that measure these numbers.

## More

- [Native library for servers](https://github.com/y0u-0/blood-vad/blob/main/docs/native.md), with examples in C and Python
- [Build and test it yourself](https://github.com/y0u-0/blood-vad/blob/main/docs/development.md)

## Status

This is an early release, and Blood is pre-alpha. The tests pass on macOS and Linux, in Node, Chrome and Safari's engine.
Phones, Firefox and Windows are untested.

MIT licensed. The model comes from [Silero](https://github.com/snakers4/silero-vad), also under MIT. This project is not
affiliated with Silero or Blood. See [the third-party notices](https://github.com/y0u-0/blood-vad/blob/main/THIRD-PARTY-NOTICES.md).
