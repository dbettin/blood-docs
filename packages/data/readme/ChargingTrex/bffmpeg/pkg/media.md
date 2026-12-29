# bffmpeg

A pure-Blood, zero-FFI FFmpeg-style media toolkit and CLI for probing, synthesizing, transcoding, and filtering audio and images.

## Workspace Layout

- `pkg/media` — Pure-Blood media library (`zero FFI`, depends on Blood's standard `image` package):
  - `error.blood`: shared `Error` enum and `Error.message`
  - `wav.blood`: RIFF/WAVE demuxer (8/16/24-bit integer PCM and 32-bit IEEE float), 16-bit PCM and 32-bit IEEE float muxers (`encode_wav_pcm16`, `encode_wav_f32`), `probe_wav`, and `AudioBuffer.sine` tone synthesizer
  - `audio_filter.blood`: `filter_volume_db`, `filter_normalize`, `filter_trim`, `filter_fade`, `filter_reverse`, `filter_channels`, and `filter_resample`
  - `video_filter.blood`: RGBA8 `Frame` decode/encode over `pkg/image` plus `vf_scale`, `vf_crop`, `vf_hflip`, `vf_vflip`, `vf_rotate90`, `vf_grayscale`, `vf_invert`, `vf_brightness`, and `vf_box_blur`
  - `mp4.blood`: ISO BMFF (`.mp4`/`.mov`/`.m4a`) box parser, `probe_mp4`, and `mux_mp4_pcm` (PCM `sowt` track muxer)
  - `media_tests.blood`: unit and round-trip tests
- `apps/bffmpeg` — CLI application wrapping `pkg/media`:
  - `main.blood`: argument parsing, `probe`, `tone`, audio/image transcoding, and filter chains
  - `bffmpeg_tests.blood`: end-to-end CLI tests over `std.sys.MemFs`

## Development

```sh
blood test
blood lint
blood build
```

### Install as a Blood package

Blood's `blood pkg` installs third-party packages directly from Git tags (there is no central PyPI/crates.io server):

```sh
blood pkg add --name=media https://github.com/ChargingTrex/bffmpeg --tag=v0.1.0
```

## CLI Usage

```sh
bffmpeg probe [--json] FILE
bffmpeg tone [--freq HZ] [--duration SEC] [--rate HZ] [--channels N] -o OUT.wav
bffmpeg -i IN [OPTIONS] -o OUT
```

### Options

- `-i PATH` — Input file (`.wav`, `.mp4`/`.mov`/`.m4a`, `.png`/`.jpg`/`.webp`/`.bmp`/`.tif`/`.gif`/`.qoi`/`.ppm`)
- `-o PATH` — Output file (`.wav`, `.mp4`/`.mov`, `.png`/`.jpg`/`.webp`/`.bmp`/`.tif`)
- `-y` — Overwrite output file without prompting (accepted for FFmpeg compatibility; output writes are atomic overwrites)
- `--json` (with `probe`) — Emit `ffprobe`-style structured JSON metadata
- `-ss SEC` — Start offset in seconds (audio)
- `-t SEC` — Duration in seconds (audio)
- `-ar HZ` — Output audio sample rate (e.g. `44100`, `16000`)
- `-ac N` — Output audio channel count (`1` or `2`)
- `-af FILTERS` — Comma-separated audio filters: `volume=DB`, `normalize=DB`, `fade=IN:OUT`, `reverse`
- `-vf FILTERS` — Comma-separated video/image filters: `scale=WxH`, `crop=W:H:X:Y`, `hflip`, `vflip`, `rotate90`, `grayscale`, `invert`, `brightness=DELTA`, `boxblur=R`
- `-q N` — JPEG quality `1..100` (default `90`)
- `-h`, `--help` — Show help

### Examples

```sh
# Synthesize a stereo 440 Hz tone
bffmpeg tone --freq 440 --duration 1.0 --rate 16000 --channels 2 -o tone.wav

# Probe WAV, MP4/MOV, or image files (human-readable or JSON)
bffmpeg probe tone.wav
bffmpeg probe --json tone.wav

# Trim, downmix, resample, filter, and mux WAV to MP4/MOV (PCM sowt)
bffmpeg -y -i tone.wav -ss 0.1 -t 0.5 -ac 1 -ar 8000 -af volume=-3,normalize=-1,reverse -o clip.mp4

# Transcode and filter an image
bffmpeg -y -i in.png -vf scale=640x480,hflip,grayscale,brightness=10,boxblur=1 -q 85 -o out.jpg
```

## Scope & Limitations

- `bffmpeg` is a **pure-Blood, zero-FFI subset** covering WAV/PCM (8/16/24-bit int and 32-bit IEEE float), basic ISO BMFF/MP4 (`probe_mp4` and PCM `sowt` muxing), and single-frame images via `pkg/image`.
- It is **not** a full replacement for FFmpeg's 400+ codecs and containers (no H.264, HEVC, AV1, VP9, AAC, MP3, Opus, FLAC, or multi-frame video transcoding).
- The Blood compiler (`0.0.26`) is **pre-alpha** software; APIs and toolchain behavior may change.

## Benchmarks

3-run median wall-clock time comparing `bffmpeg` (release build `1.5 MiB`, run inside the `blood-toolchain` Linux `x86_64` Docker container without container spin-up overhead) against host `ffmpeg 9.0.1` (`/usr/local/bin/ffmpeg` on macOS):

| Workload | `bffmpeg` (median ms) | `ffmpeg 9.0.1` (median ms) | Speedup |
| --- | ---: | ---: | ---: |
| Audio: 10s 44.1 kHz stereo WAV → `-ss 1 -t 5 -ac 1 -ar 16000 -af volume=-3,reverse` → WAV (`ffmpeg`: `areverse`, `volume=-3dB`) | 21.92 ms | 84.95 ms | 74.2% faster (3.88×) |
| Image: 1920×1080 PNG (`testsrc`) → `-vf scale=960x540,hflip,grayscale` → JPG (`ffmpeg`: `scale=960:540,hflip,format=gray`) | 38.49 ms | 101.99 ms | 62.3% faster (2.65×) |

Raw runs:
- Audio — `bffmpeg`: `42.04`, `21.92`, `19.48` ms; `ffmpeg`: `141.39`, `83.26`, `84.95` ms
- Image — `bffmpeg`: `38.49`, `45.43`, `37.79` ms; `ffmpeg`: `119.63`, `95.98`, `101.99` ms

Note: for short single-shot invocations on small inputs, `ffmpeg`'s fixed process/libav startup and filtergraph initialization dominate total runtime; outputs were verified to match (`16000 Hz`, `1 ch`, `5.000 s` WAV; `960×540` JPG).

## License

MIT License — see [LICENSE](LICENSE).
