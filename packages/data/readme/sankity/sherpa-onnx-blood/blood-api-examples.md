# blood-api-examples

Small Blood programs that exercise the `sherpa_onnx` package against real
models. Each example has a source file in `src/` and a `run-*.sh` wrapper that
sets up library paths, downloads its model on first use, and runs it.

## Examples

| Example | Script | Model(s) downloaded | Run in CI |
| --- | --- | --- | --- |
| `version` | `run-version.sh` | none | yes |
| `offline_vosk` | `run-offline-vosk.sh` | `vosk-model-small-en-us-0.15-onnx-int8` | yes |
| `sense_voice` | `run-sense-voice.sh` | `sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17` | no |
| `streaming_vosk` | `run-streaming-vosk.sh` | `vosk-model-small-en-us-0.15-onnx-int8` | yes |
| `streaming_zipformer` | `run-streaming-zipformer.sh` | `sherpa-onnx-streaming-zipformer-en-2023-06-21` | no |
| `silero_vad` | `run-silero-vad.sh` | `silero_vad.onnx`, `lei-jun-test.wav` | yes |
| `tts_vits` | `run-tts-vits.sh` | `vits-piper-en_US-amy-low`, `lexicon-en-us.txt` | yes |
| `keyword_spotter` | `run-keyword-spotter.sh` | `sherpa-onnx-kws-zipformer-wenetspeech-3.3M-2024-01-01-mobile` | yes |
| `speech_denoiser_gtcrn` | `run-speech-denoiser-gtcrn.sh` | `gtcrn_simple.onnx`, `inp_16k.wav` | yes |
| `audio_tagging_ced` | `run-audio-tagging-ced.sh` | `sherpa-onnx-ced-mini-audio-tagging-2024-04-19` | yes |
| `online_punctuation` | `run-online-punctuation.sh` | `sherpa-onnx-online-punct-en-2024-08-06` | yes |
| `spoken_language_id` | `run-spoken-language-id.sh` | `sherpa-onnx-whisper-tiny`, `spoken-language-identification-test-wavs` (`de-german.wav`) | yes |
| `speaker_embedding` | `run-speaker-embedding.sh` | `3dspeaker_speech_campplus_sv_zh-cn_16k-common.onnx`, `sr-data` | yes |
| `offline_speaker_diarization` | `run-offline-speaker-diarization.sh` | `sherpa-onnx-pyannote-segmentation-3-0`, `3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx`, `0-four-speakers-zh.wav` | yes |
| `forced_alignment_english` | `run-forced-alignment-english.sh` | `english-mfa-v3.1.0` | yes |

`.github/scripts/test-blood.sh` runs the thirteen CI examples and checks
their output. `sense_voice` and `streaming_zipformer` need larger downloads
and are run manually.

## Library path

The scripts use `SHERPA_ONNX_LIB_DIR` when set, otherwise
`<repo>/.sherpa-onnx-libs/lib` (populated by
`./scripts/fetch-sherpa-onnx-libs.sh` from the prebuilt `v2.0.4` release),
otherwise `<repo>/build/install/lib`:

```sh
export SHERPA_ONNX_LIB_DIR="$(./scripts/fetch-sherpa-onnx-libs.sh)"
# or, for a source build:
export SHERPA_ONNX_LIB_DIR=/path/to/sherpa-onnx/build/install/lib
```

They export `LIBRARY_PATH` plus `LD_LIBRARY_PATH` (Linux) or
`DYLD_LIBRARY_PATH` (macOS) for the linker and loader.

## Running directly

Use the wrapper when you want model download and library setup handled for
you:

```sh
./blood-api-examples/run-offline-vosk.sh
```

With the model already present and library paths exported, run the program
itself:

```sh
blood run blood_api_examples.offline_vosk.main
```

Models and generated WAV files are written to the repository root. `.github/scripts/test-blood.sh` cleans them up automatically; remove downloaded model directories manually if running scripts directly before committing.
