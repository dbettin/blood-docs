# opus

Opus encoder and decoder for Blood 0.0.22: RFC 6716 with the RFC 8251 fixes, no C. On top of the decoder, an audio level meter
that reports every 20 ms, for example to decide whether the other side is speaking.

> Experimental and unaudited, like the rest of this repository. There is no cryptography in this package; that of its neighbours has had no audit.

## What it does

Encoder:

- SILK, CELT and hybrid, with the switching between them; mono and stereo; 2.5, 5, 10, 20, 40, 60, 80, 100 and 120 ms per packet.
- Input as i16 at 8, 12, 16, 24 or 48 kHz; bandwidths NB to FB, chosen by bitrate or forced.
- Applications `Voip`, `Audio` and `LowDelay`; VBR, constrained VBR and CBR; complexity 0 to 10; speech and music detection.
- DTX and in-band FEC (LBRR): copies of speech frames that a receiver can use after a loss.

Decoder:

- SILK, CELT and hybrid; NB to FB; 2.5–60 ms frames, packets up to 120 ms; frame count codes 0–3, CBR, VBR, padding.
- Mono and stereo in any combination of input and output; 48 kHz i16 output.
- Mode transitions with redundancy, DTX and empty frames, packet loss concealment with the libopus algorithms.
- `opus_read_ogg` extracts packets from Ogg, without `OpusHead` and `OpusTags`.

## Usage

Encoding 20 ms of 48 kHz stereo:

```
let k = OpusEncScratch.new()             // one per thread of execution
let packet = [0u8; 1276]
match OpusEncoder.new(48000, 2, .Audio) { // rate, channels, application
    .None => return
    .Some(made) => {
        let e = made                     // one per stream
        e.config.bitrate = 64000         // settings may change between packets
        if e.encode(mut k, pcm, mut packet) is .Some(n) {   // pcm: 1920 interleaved i16
            send(packet[..n])
        }
    }
}
```

`encode` returns `.None` if the input is not one of the nine packet lengths, or the output is empty or, for 100 ms, a single byte. A packet is never larger than the
output slice. `lookahead()` is the delay in input samples, `final_range()` the range coder state for comparing with a decoder.
The settings are the fields of `OpusConfig`. Memory is allocated by `new` only.

Measuring the level:

```
let k = OpusScratch.new()                // one per thread of execution
let s = OpusLevel.new()                  // one per speaker
let db = [0.0f64; 6]
let n = s.push(mut k, payload, mut db)   // db[0..n] is the level of each completed 20 ms, in dBFS
```

For the audio itself use `OpusDecoder.new(channels)`, `decode(mut k, packet, mut pcm)` and `conceal(mut k, samples, mut pcm)`.
Allocations happen when a decoder is created, on the first stereo SILK packet, and when the channel count changes in
`OpusLevel`. There are none per packet.

## Compared with libopus

| | libopus 1.5.2 | here |
|---|---|---|
| SILK, CELT, hybrid, mono, stereo, VBR, CBR, DTX | yes | yes |
| Writing in-band FEC | yes | yes |
| Recovering lost frames from in-band FEC | yes | no |
| f32 input and output | yes | i16 only |
| Decoding to 8, 12, 16, 24 kHz | yes | 48 kHz only |
| Multistream (surround), ambisonics, repacketizer | yes | no |
| DRED, OSCE, neural concealment | yes, optional | no |
| Custom modes, fixed-point build, 24-bit | yes | no |
| `OPUS_SET_LSB_DEPTH`, prediction off, phase inversion off, expert frame duration | yes | no |

## What it does not do

- The decoder parses LBRR (FEC) and skips it; a lost frame is not recovered from it. libopus does recover from ours.
- At complexity 0 and 1 SILK uses the delayed-decision quantizer with one path where libopus has a separate simpler one.
- `OpusLevel` does not know about lost packets: they are simply missing from the measurements.
- No other output sample rates, no multistream (surround) or self-delimited packets, no `OpusHead` gain, no pre-skip removal.

## Verification

From the package folder, run `sh check.sh`. It needs blood 0.0.22, go, clang, make, curl, python3 and ffmpeg, plus network
access on the first run. The script builds libopus 1.5.2, downloads the RFC 8251 test vectors, encodes speech, music, a tone,
overloaded audio and silence in every mode, and checks:

- vectors 01–12 in mono and stereo: `opus_compare` and the range decoder state of every packet;
- samples against libopus: without losses they differ by at most 1 (for overloaded audio, the difference is at least 90 dB
  below the signal); with losses the difference is at least 30 dB below the signal;
- the encoder in 67 settings: every packet decodes in libopus, in pion and here; in libopus and here the final range equals the
  encoder's; samples of the two decoders agree; the sound is no worse than libopus makes at the same settings (0.3 dB allowed),
  with no more than 3 % extra bits; with FEC, every fifth packet is dropped and libopus restores it from the copies;
- 200 thousand encoded packets with random settings changed on the fly, output limits down to one byte, and silence, noise,
  clipping, clicks, direct current and speech as input: the same decoders, the same final range;
- levels against libopus and pion; the sample clips; 200 thousand corrupted and random packets; the cost of 20 ms of audio.

Downloads and generated files are kept in `target/work`; pass another folder as the first argument to change that.

## Encoder quality and speed

One run of `check.sh` on a shared 8-core x86-64 machine, 20 ms packets, complexity 9. `snr` is the signal-to-noise ratio averaged
over the 21 bands, `lsd` the difference of band levels, both in dB, ours / libopus. This compares the two encoders and says nothing
about absolute quality; nobody has listened to a blind test.

| input, settings | kbit/s | snr, more is better | lsd, less is better |
|---|---|---|---|
| speech, mono, NB, 10 kbit/s | 8.6 / 8.6 | 1.99 / 1.99 | 14.09 / 14.10 |
| speech, mono, WB SILK, 20 kbit/s | 17.4 / 17.4 | 2.21 / 2.21 | 2.74 / 2.76 |
| speech, mono, FB hybrid, 32 kbit/s | 29.5 / 29.5 | 2.51 / 2.50 | 2.05 / 2.03 |
| speech, stereo, WB SILK, 32 kbit/s | 28.2 / 28.2 | 1.62 / 1.63 | 3.10 / 3.10 |
| speech, stereo, SWB hybrid, 40 kbit/s | 37.1 / 37.1 | 1.62 / 1.62 | 2.54 / 2.52 |
| speech, stereo, CELT, 64 kbit/s | 60.7 / 60.7 | 9.12 / 9.12 | 1.37 / 1.37 |
| music, mono, 24 kbit/s | 24.5 / 24.5 | 3.99 / 3.99 | 3.17 / 3.17 |
| music, stereo, 64 kbit/s | 64.4 / 64.4 | 7.48 / 7.48 | 3.95 / 3.94 |
| music, stereo, 128 kbit/s | 128.5 / 128.5 | 13.62 / 13.59 | 2.39 / 2.40 |
| overloaded tone, SILK, 24 kbit/s | 26.6 / 26.6 | −0.03 / 0.08 | 4.68 / 4.66 |

The speech is one short clip, the music is synthesized. Every fifth packet lost, mono WB with FEC at 24 kbit/s: `lsd` 3.61 when
restored from our copies, 3.63 from those of libopus, 4.82 when concealed.

| encoding 20 ms, one core, µs | here | libopus |
|---|---|---|
| speech, mono, WB SILK, 20 kbit/s | 159 | 180 |
| the same, complexity 5 | 84 | 94 |
| speech, mono, FB hybrid, 32 kbit/s | 188 | 217 |
| speech, stereo, WB SILK, 32 kbit/s | 340 | 361 |
| speech, stereo, CELT, 64 kbit/s | 81 | 78 |
| music, stereo, CELT, 96 kbit/s | 119 | 103 |
| the same, complexity 5 | 77 | 65 |

libopus was built by its own `configure` with clang, which found SSE but not AVX2 ("Compiler does not support AVX2 intrinsics"); a
build with AVX2 may be faster.

## Differences

- From the libopus encoder: the floating-point analysis rounds differently (the FFT is another one), so packets are not
  bit-identical. The mode and bandwidth are the same in nearly all packets, the sizes and the quality match as shown above.
- From libopus: the SILK layer is bit-exact, CELT matches to within one least significant bit. CELT loss concealment amplifies
  rounding differences: on an overloaded tone with 2.5 ms frames the difference reaches 36 dB below the signal, on speech 72 dB.
- From libopus on overloaded audio: if two peaks are equal down to the last bit, soft clipping may pick the other peak, and the
  slope at the start of the frame differs. Seen in two files out of 71: up to 144 units in one frame, 0.0004 dB in level.
- From pion/opus v0.1.0: pion gives a different level for quiet DTX frames (about −77 dB, versus −100…−110 in libopus and
  here), and some blocks differ by a few dB in SILK and hybrid. This hardly changes decisions at a −40 dB threshold;
  `check.sh` prints the numbers.
- When comparing with code built on pion: `DecodeToInt16` returns the number of samples per channel, not the total. Code that
  takes it for the total hears only the first half of every stereo packet. `OpusLevel` measures all of the audio.

## Origin and licence

The algorithms and tables (`src/opus_tables.blood`, generated by `tools/gen_tables.py` from the sources) are ported from
libopus 1.5.2, the encoder from its floating-point build, under the three-clause BSD licence: Copyright 2001–2023 Xiph.Org, Skype Limited, Octasic, Jean-Marc Valin,
Timothy B. Terriberry, CSIRO, Gregory Maxwell, Mark Borgerding, Erik de Castro Lopo, Mozilla, Amazon. Include the `COPYING`
file from libopus when redistributing. `testdata/` holds two short clips used by the checks.
