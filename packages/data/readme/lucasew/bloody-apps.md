# bloody-apps

Write native apps in Blood and package them for Linux, macOS, Windows, iOS, and Android.

`new` creates a real Blood UI project using Blood's own `pkg/ui` and `ui.app` APIs.
`build` compiles it with `blood build` and wraps the result in the target artifact.
Targets use eletrocromo notation: `<os>-<arch>-<medium>`, for example `ios-arm64-ipa`.
Partial forms such as `android`, `linux-arm64`, or `linux-arm64-appimage` are accepted,
and an omitted target defaults to the current host target.

| Target | Output | Notes |
| --- | --- | --- |
| `linux-<arch>-appimage` | `dist/<product>_linux_<arch>.AppImage` | Blood binary + FreeDesktop `.desktop`, PNG icon, and `.lewkit-app` trailer |
| `darwin-<arch>-app` | `dist/<product>_darwin_<arch>.app` | `Contents/Info.plist`, `Contents/MacOS/<product>`, optional `.icns`; ad-hoc `codesign` on macOS |
| `windows-<arch>-exe` | `dist/<product>_windows_<arch>.exe` | Built with Blood on Windows, or pass `--binary` |
| `ios-<arch>-ipa` | `dist/<product>_ios_<arch>.ipa` | Packs an existing `.app` with `--app` into `Payload/<product>.app`; without `--app` builds a Blood static library + XcodeGen host on macOS |
| `ios-<arch>-app` | `dist/<product>_ios_<arch>.app` | Simulator `.app` bundle; `run` uses `xcrun simctl` |
| `android-<arch>-apk` | `dist/<label>_android_<arch>.apk` | Pure Blood packaging: binary Android XML manifest + stored ZIP written in-process; `<label>` is the last package-id segment |

Architectures are `amd64` or `arm64`. Mobile OS targets without an arch default to `arm64`.

## Requirements

The repo pins its toolchain in `mise.toml`:

```bash
mise install
```

Tools: `github:anomalyco/blood@0.0.19`, `conda:clang@23.1.7`, and `zig@0.15.2`.

Packaging is self-contained inside Blood: Linux AppImage trailers, macOS/iOS bundles,
the IPA stored ZIP, the Android binary Android XML manifest, and the APK stored ZIP
are all generated in-process. Android packaging does not need `aapt2`, `android.jar`,
`zip`, or `zipalign`.

`build` can package every target in the host matrix from any Linux host without
platform SDKs:

- **Linux `amd64`/`arm64` AppImage**: pure-Blood FFI host linked by `zig cc` with its bundled glibc.
- **macOS `amd64`/`arm64` `.app`**: pure-Blood FFI WindowHost using `@objc` + `dlopen` for AppKit, linked as Mach-O by `zig cc` (no Xcode/SDK on Linux; native macOS builds can still use the system toolchain).
- **Windows `amd64`/`arm64` `.exe`**: pure-Blood FFI host linked as PE/COFF by `zig cc` with bundled MinGW libs.
- **Android `arm64` APK**: staged pure-Blood FFI cdylib plus the in-process binary Android XML manifest and stored ZIP; no NDK, `aapt2`, `zip`, or `zipalign`.
- **iOS `arm64` `.app`/`.ipa`**: host-free bundle/package path; `--app PATH` also packages an existing Xcode `.app` directly.

The CLI stages the app with an embedded pure-Blood FFI host and injects a small
`mise.build.toml` for `mise exec -E build`, which supplies `BLOOD_CC`, `BLOODY_APPS_ZIGCC`,
and the stage root through mise instead of a shell wrapper. `BLOOD_CC` points back to the
`bloody-apps` binary itself, whose self-driver mode translates Blood's compiler/linker
requests to `zig cc` (target mapping, macOS `libobjc`/Mach-O signing slot, and minimal
Linux/Windows compatibility stubs). No bash compiler-wrapper script is generated.

## Quick start

```bash
mise run build

./dist/bloody-apps new demo --id br.tec.lew.demo --name "Demo"
cd demo
cp ../mise.toml .        # use the same pinned Blood/Clang toolchain
mise exec -- blood pkg lock
mise exec -- blood check
mise exec -- blood run --release
```

Build and package from the app directory:

```bash
../dist/bloody-apps build                     # current host target
../dist/bloody-apps build linux-amd64-appimage
../dist/bloody-apps build linux-arm64-appimage
../dist/bloody-apps build darwin-amd64-app
../dist/bloody-apps build darwin-arm64-app
../dist/bloody-apps build windows-amd64-exe
../dist/bloody-apps build windows-arm64-exe
../dist/bloody-apps build android-arm64-apk
../dist/bloody-apps build ios-arm64-app
../dist/bloody-apps build ios-arm64-ipa --out ../dist/Demo.ipa    # or --app path/to/Demo.app
```

Build every electroromo target through the in-house Blood workflow (parallel host matrix, no mise build-all task):

```bash
../dist/bloody-apps build-all
```

Build and run in one command:

```bash
../dist/bloody-apps run                       # build + run current host target
../dist/bloody-apps run android-arm64-apk     # adb install -r + am start NativeActivity
../dist/bloody-apps run darwin-arm64-app      # open the .app bundle
../dist/bloody-apps run ios-arm64-app         # xcrun simctl install/launch booted simulator
../dist/bloody-apps run linux-amd64-appimage -- --some-flag value
```

Use `--binary PATH` to package a prebuilt binary/library instead of invoking `blood build`
(useful for CI or for testing the packaging step alone). Other commands:

```bash
bloody-apps show --dir ./demo       # resolved eletrocromo.json as JSON
bloody-apps desktop --dir ./demo    # FreeDesktop entry
bloody-apps create mac|ios|android --dir ./demo --out ./host-dir --force
```

`create` scaffolds host metadata:

- `mac`: `Contents/Info.plist` + `Contents/MacOS`/`Resources` directories
- `ios`: `Info.plist`, XcodeGen `project.yml` linking `libBloodApp.a`, and README
- `android`: `AndroidManifest.xml` for a code-less `android.app.NativeActivity` plus README

## Generated app

`new PATH` writes:

| File | Role |
| --- | --- |
| `package.blood` | Blood manifest with `ui` and `ui.app` deps and `allow_ffi` callbacks |
| `main.blood` | Native UI state, `draw`, `on`, and `ui.app.run` entry |
| `eletrocromo.json` | App identity (`package_id`, `app_name`, `version_name`, `version_code`, `go_main`) |
| `README.md`, `.gitignore` | Development and packaging instructions |

The generated app uses `standalone` Blood UI APIs and checks with `blood check` after
`blood pkg lock`; no Go, Java, or Swift app code is generated.

## Scope and caveats

- Desktop targets produce self-contained artifacts from Blood binaries today.
- Blood 0.0.19 is pre-alpha. `pkg/ui/android` and `pkg/ui/ios` currently ship the
  surface drivers and host adapters, but the public mobile app entry glue is still
  evolving. `build android-<arch>-apk` and `build ios-<arch>-ipa` fully package an existing Blood/native
  library or `.app`; building the mobile runtime from a desktop-only Blood project
  may need the matching Blood host adapter exports for your app.
- Cross builds use pure-Blood FFI WindowHost backends. The macOS host opens a minimal
  AppKit window/event loop; the Android host is a code-less `ANativeActivity` backend with
  software framebuffer rendering (quads, text, and Gouraud triangles), real Android font
  rasterization (`android.graphics` via JNI), density-aware full usable-area layout with
  system-bar/cutout/IME dead-zone insets, and soft-keyboard text input (including Enter and
  backspace key events). Linux and Windows hosts remain linkage-complete stubs until native
  window backends land. Use `--binary`, `--lib`, and `--app` to package real native binaries
  produced on each platform.
- Windows `.exe` packaging copies the Blood binary; icon/version resource stamping
  is not implemented yet.

## Development

```bash
mise run check
mise run test   # blood test --release
mise run lint
mise run ci
```

Use `--release` for native tests with this toolchain: Blood 0.0.19 built in
debug mode links its thread-local allocator counter against the precompiled
std archive with conda's GNU ld and hits a TLS definition mismatch. Release
mode links cleanly.

## Examples

Eight native Blood UI examples live under `examples/app`: `basic`, `counter`, `ticker`, `elm`, `notepad`, `editor`, `chess`, and `tasks`. They mirror the spirit of lewkit's `examples/app` demos using `pkg/ui`. `editor` edits a single UTF-8 buffer with embedded newlines, while `chess` projects a low-poly 3D board through `pkg/ui` triangles. Run `mise run examples` to lock and check them all, build any app with `bloody-apps build`, or see `examples/app/README.md` for running and packaging one.

## Source map

| File | Role |
| --- | --- |
| `src/config.blood` | `eletrocromo.json` parsing, merging, defaults, capabilities validation, git version stamp |
| `src/capabilities.blood` | Android intent filters, Apple plist fragments, UTI mapping, wake scheme |
| `src/spec.blood` | Specification loading, entry parsing, overlay resolution |
| `src/template.blood` | Go-style template subset and render data for generated files |
| `src/templates_data.blood` | Embedded `templates/app` files for `new` |
| `src/scaffold.blood` | `new_app` and mac/ios/android host metadata scaffolds, Info.plist and manifest writers |
| `src/workflow.blood` | In-house workflow graph/task scheduler with injected `TaskExecutor` + `WorkflowReporter` service layers (`build-all`) |
| `src/build.blood` | Target parsing, pure-FFI cross staging (`mise.build.toml` envs), Linux trailer, macOS/iOS bundles, IPA/APK packagers, `run` launchers |
| `src/ffi_host.blood` | Embedded stub pure-Blood WindowHost for Linux/Windows targets |
| `src/android_ffi.blood` | Embedded pure-Blood Android WindowHost over `ANativeActivity` (framebuffer renderer, JNI text, insets, IME) |
| `src/mac_ffi.blood` | Embedded pure-Blood macOS WindowHost (AppKit via `@objc`/`dlopen`), Mach-O signing slot/x64 IR patch, Win32 stubs, and in-CLI `BLOOD_CC`/`zig cc` driver |
| `src/axml.blood` | Binary Android XML manifest writer for APK packaging |
| `src/icon.blood` | Android launcher PNG generation and `resources.arsc` writer |
| `src/zip.blood` | Stored ZIP writer (4-byte aligned) used for IPA and APK bundles |
| `src/trailer.blood` | Linux AppImage trailer writer |
| `src/desktop.blood` | FreeDesktop entry generation |
| `src/naming.blood` | Product, package, path, and artifact naming |
| `src/main.blood` | CLI: `new`, `build`, `run`, `show`, `desktop`, `create`, `version`, `help` |
| `src/*_tests.blood` | Unit tests for config, capabilities, scaffolding, packaging, templates, desktop, trailer |
