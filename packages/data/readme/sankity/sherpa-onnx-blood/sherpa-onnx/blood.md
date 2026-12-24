# sherpa_onnx (Blood)

Blood bindings for the sherpa-onnx C API. Package version: `2.0.4`.

## Overview

`sherpa_onnx` exposes the sherpa-onnx speech stack (ASR, VAD, TTS, audio
utilities) to Blood code.

- **Direct C bindings.** `src/ffi.blood` declares a single shareable
  `extern service Native` that binds `libsherpa-onnx-c-api` and a minimal C11
  shim (`csrc/sherpa_onnx_blood_shim.c`). The shim exists only where C ABI
  details are hard to express directly: C struct layouts, callback bridging,
  multi-channel wave copies, and multi-stream decode fan-out.
- **No unsafe code.** The Blood sources use no unsafe facilities.
- **Linear handles.** Every native object (`OfflineRecognizer`, `OfflineStream`,
  `OnlineRecognizer`, `OnlineStream`, `KeywordSpotter`, `VoiceActivityDetector`,
  `OfflineTts`, `OfflineSpeechDenoiser`, `OnlineSpeechDenoiser`, `AudioTagging`,
  `SpokenLanguageIdentification`, `OfflinePunctuation`, `OnlinePunctuation`,
  `SpeakerEmbeddingExtractor`, `SpeakerEmbeddingManager`,
  `OfflineSpeakerDiarization`,
  `OfflineSourceSeparation`, `ForcedAligner`,
  `OfflineDiacritization`, `LinearResampler`,
  `CircularBuffer`) is a `linear struct` wrapping an opaque pointer. It must be
  closed exactly once with its `close(move handle)` function.
- **Vendored header.** `csrc/c-api.h` is a copy of
  `sherpa-onnx/c-api/c-api.h` at the tag in `UPSTREAM_VERSION` (currently
  `v2.0.4`) and must stay byte-identical
  (`.github/workflows/test-blood.yaml` enforces this with `diff -u`).

Source modules (21): `audio_tagging`, `circular_buffer`, `common`, `diacritization`,
`diarization`, `error`, `ffi`, `forced_alignment`, `kws`,
`offline_asr`, `online_asr`, `punctuation`, `resampler`, `slid`,
`source_separation`, `speaker_embedding`, `speech_denoiser`, `tts`, `vad`,
`version`, `wave`. There are 21 linear handles, each closed exactly once.

## Prerequisites

- Blood `0.0.21` or newer.
- Clang 16+ (Blood's C toolchain; set `BLOOD_CC` if `clang` is not the right one).
- A shared `libsherpa-onnx-c-api` library (plus its `libonnxruntime`
  dependency) matching `UPSTREAM_VERSION` (`v2.0.4`).

## Building `libsherpa-onnx-c-api`

Prebuilt (default in this standalone repository):

```sh
export SHERPA_ONNX_LIB_DIR="$(./scripts/fetch-sherpa-onnx-libs.sh)"
export LIBRARY_PATH="$SHERPA_ONNX_LIB_DIR${LIBRARY_PATH:+:$LIBRARY_PATH}"
export LD_LIBRARY_PATH="$SHERPA_ONNX_LIB_DIR${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"   # Linux
export DYLD_LIBRARY_PATH="$SHERPA_ONNX_LIB_DIR${DYLD_LIBRARY_PATH:+:$DYLD_LIBRARY_PATH}" # macOS
```

From source (in an upstream `k2-fsa/sherpa-onnx` checkout at `v2.0.4`):

```sh
cmake -S . -B build \
  -DCMAKE_BUILD_TYPE=Release \
  -DBUILD_SHARED_LIBS=ON \
  -DSHERPA_ONNX_ENABLE_BINARY=OFF \
  -DSHERPA_ONNX_ENABLE_PORTAUDIO=OFF \
  -DCMAKE_INSTALL_PREFIX="$PWD/build/install"
cmake --build build -j 2 --target install
export SHERPA_ONNX_LIB_DIR="$PWD/build/install/lib"
export LIBRARY_PATH="$SHERPA_ONNX_LIB_DIR${LIBRARY_PATH:+:$LIBRARY_PATH}"
export LD_LIBRARY_PATH="$SHERPA_ONNX_LIB_DIR${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export DYLD_LIBRARY_PATH="$SHERPA_ONNX_LIB_DIR${DYLD_LIBRARY_PATH:+:$DYLD_LIBRARY_PATH}"
```

If `SHERPA_ONNX_LIB_DIR` is unset, `check.sh` falls back to
`.sherpa-onnx-libs/lib`, then `build/install/lib`.

## Using `sherpa_onnx` in another Blood package

```sh
blood pkg add github:sankity/sherpa-onnx-blood@v2.0.4 --path sherpa-onnx/blood --allow-ffi
```

For local development, reference this checkout's `sherpa-onnx/blood` directory
with a local `.Path` dependency instead.

```blood
Package {
    name: "my_app"
    src: "src"
    deps: [Dep { name: "sherpa_onnx", allow_ffi: true }]
}
```

The caller needs `allow_ffi: true` but no `ffi:` block of its own; the FFI
symbols and C sources are declared by the `sherpa_onnx` package.

```blood
provide { sherpa_onnx.Native } {
    let wave = sherpa_onnx.read_wave("./audio.wav")?
    // ...
}
```

## Running checks and tests

```sh
./sherpa-onnx/blood/check.sh              # header diff, check, lint, tests, example builds
blood test sherpa-onnx/blood             # tests only
blood test --release sherpa-onnx/blood   # release mode
blood test --asan sherpa-onnx/blood      # AddressSanitizer (Linux)
```

`check.sh` also builds every example in `blood-api-examples` when the shared
library is available.

## Feature coverage

Implemented and tested by the package test suite. All 16 bound areas
are covered (100% of the `v2.0.4` non-OHOS, non-deprecated `c-api.h`);
post-`v2.0.4` upstream additions will be synced
when the next upstream release ships; the Verification column distinguishes unit-tested areas also
exercised with a live model download in CI from those with ABI/error tests
only (not yet exercised with a live model in CI).

| Area | Coverage | Verification |
| --- | --- | --- |
| Version / files | `version`, `git_sha1`, `git_date`, `onnxruntime_version`, `file_exists` | Unit + Live model (CI) |
| Wave I/O, LinearResampler, CircularBuffer | Read/write mono WAVE, read from bytes, read/write multi-channel; `LinearResampler` create, resample, reset, sample rates, close; `CircularBuffer` create, push, get, pop, size, head, reset, close | Unit + Live model (CI) |
| Offline ASR | Every model family in `OfflineModelConfig` (20+): transducer, paraformer, NeMo CTC, Whisper, TDNN, SenseVoice, Moonshine, FireRed ASR, Dolphin, Zipformer CTC, Canary, WeNet CTC, Omnilingual, MedASR, FunASR-nano, FireRed ASR CTC, Qwen3 ASR, Cohere Transcribe, W2v-BERT CTC, teleSpeech CTC, Kaldi; plus hotwords, options, LM/FST decoding config, multi-stream decode; live: Vosk; manual example: SenseVoice | Unit + Live model (CI) |
| Online ASR | Transducer, paraformer, Zipformer2 CTC, NeMo CTC, T-One CTC, Kaldi; endpointing, reset, hotwords, options, multi-stream decode; live: Vosk; manual example: Zipformer | Unit + Live model (CI) |
| Keyword Spotting | Keyword spotter create/reset/close, `keywords_file`/`keywords_buf`, multi-stream decode, JSON result decoding; live: Zipformer WenetSpeech 3.3M | Unit + Live model (CI) |
| VAD | Silero, TEN (`accept_waveform`, `is_empty`, `is_speech`, `front`, `pop`, `clear`, `flush`, `reset`); live: Silero VAD | Unit + Live model (CI) |
| Offline TTS | VITS, Matcha, Kokoro, Kitten, ZipVoice, Pocket, Supertonic + `GenerationConfig` + progress callback/early cancel; live: Piper VITS | Unit + Live model (CI) |
| Speech Denoiser | GTCRN, DPDFNet, VoxLock offline & online + `set_voice_sample`; live: GTCRN offline & online | Unit + Live model (CI) |
| Audio Tagging | Zipformer, CED; live: CED mini | Unit + Live model (CI) |
| Spoken Language Identification | Whisper; live: Whisper-tiny `de-german.wav` | Unit + Live model (CI) |
| Online Punctuation | CNN-BiLSTM; live: online-punct-en | Unit + Live model (CI) |
| Speaker Embedding Extractor & Manager | Extractor + Manager lifecycle; live: 3D-Speaker CamPlus + `sr-data` + full Manager unit lifecycle | Unit + Live model (CI) |
| Offline Speaker Diarization | Pyannote + embedding + progress callback + confidence; live: Pyannote + ERes2Net | Unit + Live model (CI) |
| Forced Alignment | Kaldi/MFA nested tiers & TextGrid; live: `english-mfa-v3.1.0` | Unit + Live model (CI) |
| Offline Punctuation | CT-Transformer; NOT yet exercised with a live model download in CI | Unit + ABI/error tests |
| Offline Source Separation | Spleeter, UVR + progress callback + multi-channel validation/ABI/error tests; NOT yet exercised with a live model download in CI | Unit + ABI/error tests |
| Offline Diacritization | CATT ABI/config/error tests; NOT yet exercised with a live model download in CI | Unit + ABI/error tests |

Unit tests run in debug mode, with `--release` + `BLOOD_RT_SCRUB=1`, and
with `--asan`. Live-model verification is `.github/scripts/test-blood.sh`.

Intentionally excluded from `c-api.h`:

- OHOS-specific convenience variants (`*OHOS`)
- Deprecated C API functions (superseded by `SherpaOnnxOfflineTtsGenerateWithConfig`)
- Legacy non-JSON struct-result / `NoArg` callback duplicates superseded by `*AsJson`, `AddListFlattened`, and `void *arg` (`std.ffi.Ctx`) callbacks
- `SherpaOnnxDisplay` ANSI terminal helper (Blood provides `std.sys.Stdio`)

## Platform support

| Platform | Status |
| --- | --- |
| Linux x86_64 | Verified locally |
| macOS arm64 | Configured in CI; pending runner verification |
| Linux arm64 | Configured in CI; pending runner verification |
| Windows x86_64 | Experimental (Blood 0.0.21+ prebuilt archive available; not runtime-tested) |
