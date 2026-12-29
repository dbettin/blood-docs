<div align="center">

# BloodTV

**A 3.4 MB native macOS app, a 5.7 MB Linux `.deb` and a 4.4 MB Android TV IPTV player — powered by a shared [Blood](https://github.com/anomalyco/blood) core.**

Built in [Blood](https://github.com/anomalyco/blood) with native `AVFoundation` / `Metal` / `NSURLSession` on macOS, Vulkan + libcurl + a single persistent `mpv` on Linux, plus a shared `libbloodtv_core.so` (621 KB ARM64) powering the Android TV Compose + Media3 ExoPlayer APK.

<p>
  <a href="https://github.com/isbkch/bloodtv/releases/latest"><img src="docs/images/download.svg" width="290" height="46" alt="Download BloodTV for macOS (Apple Silicon)"></a>
</p>

<p><strong>Website: <a href="https://bloodtv.isbkch.me">bloodtv.isbkch.me</a></strong></p>

<p>
  <a href="https://github.com/isbkch/bloodtv/releases/latest"><img src="docs/images/badges/release.svg" alt="release: v0.7.0"></a>
  <img src="docs/images/badges/platform.svg" alt="macOS: 15+ Apple Silicon">
  <img src="docs/images/badges/size.svg" alt="bundle: 3.4 MB">
  <img src="docs/images/badges/dylibs.svg" alt="external dylibs: 0">
  <img src="docs/images/badges/coverage.svg" alt="coverage: 97.8%">
  <a href="https://github.com/anomalyco/blood"><img src="docs/images/badges/blood.svg" alt="made in: Blood 0.0.26"></a>
  <a href="LICENSE"><img src="docs/images/badges/license.svg" alt="license: PolyForm NC 1.0"></a>
</p>

<img src="docs/images/guide.png" width="880" alt="BloodTV channel guide showing playlists, channel groups, favorites, fuzzy search, and HLS / TS-to-HLS stream badges">

</div>

---

## Why BloodTV?

Most desktop IPTV apps either wrap a browser in Electron (150–300 MB, sluggish on huge playlists) or bundle heavyweight media stacks like FFmpeg/VLC (50–120 MB of dylibs). **BloodTV** takes a radically leaner, macOS-native approach inspired by [Bloodstream](https://github.com/erik-kroon/bloodstream):

| | BloodTV | Typical Electron / Web IPTV | Bundled VLC / FFmpeg Apps |
| :--- | :--- | :--- | :--- |
| **App bundle size** | **3.4 MB** (incl. `.icns` icon) | 150–300 MB | 50–120 MB |
| **Third-party dylibs** | **0** (Apple system frameworks only) | Chromium + Node | libvlc / libav* / libmpv |
| **Video decoding** | Hardware `AVFoundation` + `AVPlayerLayer` | WebView / software mux | Mixed |
| **UI rendering** | Native Metal GPU (`blood` `ui`) | HTML/CSS/JS DOM | Qt / AppKit |
| **Raw MPEG-TS (`.ts`)** | Pure-Blood local TS → Live HLS relay | Often unsupported | Supported |
| **Custom HTTP headers** | Local secret-token HLS/TS proxy | Blocked by CORS | Supported |
| **Privacy** | No accounts, no cookies, no telemetry | Varies | Varies |

### Key Advantages

- **3.4 MB native binary, zero external dependencies:** Links strictly against Apple system frameworks (`AVFoundation`, `AVKit`, `AppKit`, `CFNetwork`, `Foundation`, `MediaPlayer`, `Metal`, `QuartzCore`) with a custom macOS `.icns` icon. No Homebrew packages or bundled codecs required.
- **Xtream Codes API + Movies (VOD) + M3U/M3U8:** Sign in with your provider's Xtream Codes server, username, and password (`player_api.php`) to load Live TV categories/channels, Movies (VOD), and automatic XMLTV EPG (`xmltv.php`), or open local/remote M3U playlists with full refresh/delete management and paged browsing for 50k+ channel lists.
- **2D EPG TV Guide Timeline (`G`) + Channel Logos:** Parses plain `.xml` and gzipped `.xml.gz` XMLTV feeds (auto-discovered from `#EXTM3U url-tvg=...` or Xtream `xmltv.php`), rendering both a proportional 3-hour 2D TV Guide grid (`-2h` / `Now` / `+2h`) and Now/Next progress bars in channel rows, player OSD, and macOS Control Center — plus async disk-cached `tvg-logo` thumbnails.
- **Audio & Subtitle Track Picker (`A` / `C`):** Native `AVMediaSelectionGroup` integration lets you switch audio languages and toggle closed captions / HLS subtitles right from the player OSD.
- **Floating Picture-in-Picture (`P`) & macOS Media Keys:** Pop any live channel into a floating window over all macOS Spaces while browsing the guide, control playback with hardware media keys / AirPods (`MPRemoteCommandCenter`), and enjoy auto-hiding OSD + stall auto-recovery.
- **Zero-copy hardware video compositing:** An `AVPlayerLayer`-backed `NSView` sits directly underneath Blood's transparent Metal `UiMetalView` (`window/plane.blood`). macOS composites video frames natively at 60fps with minimal CPU and battery draw while Blood renders translucent OSD controls and the quick-zap mini-guide on top.
- **AirPlay on macOS:** In the main player’s top bar, click the AirPlay button and choose an Apple TV on the same network. Switch channels without reselecting the TV. Choose your Mac in the same picker to bring playback back.
- **English, Arabic, and Turkish:** The Mac and Android TV apps follow your system language, with a picker in the side menu to choose another. Arabic mirrors the whole layout. Channel, group, and programme names stay as your provider sends them.
- **Smart stream routing:**
  - Clean `https://` HLS (`.m3u8`) and MP4 streams go **straight to `AVPlayer`** (`HLS Direct` / `MP4 Direct`).
  - HLS feeds needing custom `User-Agent` / `Referer` headers or plain `http://` route through the **Mac’s HLS proxy** (`HLS Relay`), rewriting nested variant and segment URLs transparently.
  - Raw `.ts` and extensionless IPTV live endpoints stream through the **live MPEG-TS → HLS segmenter** (`TS -> HLS Relay`).
- **Single-connection friendly channel zapping:** Switching channels bumps an atomic generation counter that cancels the previous upstream `NSURLSession` stream immediately, preventing HTTP 403/509 kicks on single-connection IPTV accounts.
- **Real-world M3U / M3U8 support:** Handles `#EXTINF` attributes (`tvg-id`, `tvg-name`, `tvg-logo`, `group-title`, including commas inside quoted values), `#EXTGRP`, `#EXTVLCOPT:http-user-agent` / `http-referrer`, and Kodi-style `url|User-Agent=...&Referer=...` pipe options — from both local files (native `NSOpenPanel`) and remote URLs.
- **Instant fuzzy search & keyboard control:** Built-in fuzzy ranking (`pkg/fuzzy`), group filters, persistent favorites and recents, and full keyboard navigation.
- **Private by default:** Ephemeral `NSURLSession` (no cookies, no disk cache) and zero telemetry. The relay listens on the Mac’s network interfaces, but serves other devices only during AirPlay with a token specific to the current channel. Use a trusted LAN: relayed media travels over HTTP, even though the proxy hides provider URLs. The macOS app asks GitHub for the latest release at launch; turn that off in the update dialog (`Cmd+U`).

---

## Screenshots

### 2D EPG TV Guide Timeline (`G`)
Proportional 3-hour schedule grid with live program highlighting, `-2h / Now / +2h` navigation, and click-to-watch:

<p align="center">
  <img src="docs/images/tvguide.png" width="880" alt="BloodTV 2D EPG TV Guide timeline showing channels, half-hour time ruler, and live program blocks">
</p>

### Live Player, Audio/Subtitles & Quick Channel Zap Mini-Guide
Translucent top/bottom playback controls (`Audio` & `CC` track pickers, PiP, Retry) and a slide-in channel zapper rendered by Metal directly over `AVPlayerLayer`:

<p align="center">
  <img src="docs/images/player.png" width="880" alt="BloodTV live player overlay with Quick Channel Zap mini-guide, Audio/CC pickers, live status, route badge, and playback controls">
</p>

### Xtream Codes & M3U Source Dialog (`Cmd+L`)
Switch between M3U/M3U8 URLs and Xtream Codes API login (auto-loading Live TV, Movies VOD, and XMLTV EPG):

<p align="center">
  <img src="docs/images/xtream.png" width="880" alt="BloodTV Add IPTV Source dialog with Xtream Codes login tab">
</p>

---

## Install (Prebuilt Binary)

### macOS (Apple Silicon, macOS 15+)

With [Homebrew](https://brew.sh):

```sh
brew install --cask isbkch/tap/bloodtv
```

Or install it by hand:

1. **[Download the latest `.dmg` from GitHub Releases](https://github.com/isbkch/bloodtv/releases/latest)** (4.8 MB DMG / 4.4 MB ZIP).
2. Open the disk image and drag **BloodTV.app** into **Applications**.
3. Launch **BloodTV** directly — releases are Developer ID signed and Apple-notarized, so no Gatekeeper workaround is required.

Later versions install from inside the app: choose **Check for Updates** in the sidebar (`Cmd+U`). BloodTV verifies the download's checksum, Developer ID signature, and notarization before replacing itself.

### Linux (x86_64, Wayland or X11)

Download `bloodtv_0.7.0_amd64.deb` or `BloodTV-0.7.0-linux-x86_64.tar.gz` from [GitHub Releases](https://github.com/isbkch/bloodtv/releases/latest).

Needs a processor with AVX2, which most PCs since 2013 have.

Debian / Ubuntu (pulls in `mpv`, libcurl and the Vulkan/font libraries):

```sh
sudo apt install ./bloodtv_0.7.0_amd64.deb
```

Any other distribution: install `mpv`, libcurl, a Vulkan driver (Mesa), Wayland or X11, xkbcommon, FreeType, HarfBuzz and Fontconfig, then unpack and run:

```sh
tar -xzf BloodTV-0.7.0-linux-x86_64.tar.gz
./BloodTV/bloodtv
```

On Linux the guide, search, EPG and TV Guide are drawn by BloodTV; channels play in one long-lived **mpv** window with hardware decoding (`--hwdec=auto-safe`). Changing channel sends `loadfile` to the running mpv over its JSON IPC socket, so zapping starts no new process and opens no second upstream connection. mpv plays raw MPEG-TS, HLS and header-protected streams directly, so the localhost relay stays out of the playback path. Not on Linux yet: BloodTV's own OSD over the video, the floating PiP window (`P` keeps mpv's window on top instead), media keys, and in-app updates (update through your package). The relay itself listens on localhost only. File dialogs need `zenity` or `kdialog`. Library, cache and logos live in `$XDG_DATA_HOME/BloodTV` (default `~/.local/share/BloodTV`). Use `Ctrl` wherever this README says `Cmd`.

### Android TV (64-bit `arm64-v8a`, Android 9+ / API 28+)

Compatible with **Nvidia Shield TV Pro**, **Google TV Streamer**, 64-bit Android TV boxes, and Android tablets/phones (includes `LEANBACK_LAUNCHER` banner, full D-Pad remote navigation, Media3 ExoPlayer native MPEG-TS/HLS/MKV playback, and the 621 KB Blood `libbloodtv_core.so` engine):

1. **[Download `BloodTV-0.7.0-android-tv-arm64.apk` from GitHub Releases](https://github.com/isbkch/bloodtv/releases/latest)** (4.4 MB).
2. Sideload over ADB (or install via a TV file manager):

```sh
adb install -r BloodTV-0.7.0-android-tv-arm64.apk
```

To build the Android TV APK from source (requires Android SDK, NDK 27+, and JDK 21):

```sh
./scripts/build_android
```

---

## Build From Source

### Requirements

- **macOS 15+** on **Apple Silicon** (`arm64`)
- **Xcode Command Line Tools** (`xcode-select --install`)
- **[Blood](https://github.com/anomalyco/blood) `0.0.26`**:

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
```

### Build & Run

```sh
git clone https://github.com/isbkch/bloodtv.git
cd bloodtv

# Run all unit & loopback integration tests
blood test

# Run tests + LLVM PGO coverage gate (enforces >= 90% function coverage)
./scripts/coverage

# Build & sign the standalone 3.4 MB macOS app bundle (build/BloodTV.app)
./scripts/bundle

# Or build a Developer ID signed & Apple-notarized .dmg + .zip release:
# BLOODTV_CODESIGN_IDENTITY="Developer ID Application: ..." \
# BLOODTV_NOTARY_PROFILE="YOUR_NOTARY_PROFILE" \
#   ./scripts/bundle --dmg

# Launch BloodTV
open build/BloodTV.app
```

### Linux

On Debian/Ubuntu, `./scripts/setup_linux_deps` installs everything the Linux build needs (uses `sudo`): Clang ≥ 19 (Blood's Linux UI uses C23 `#embed`), the Wayland/X11, font and libcurl dev packages, `mpv`, `lintian`, and wgpu-native v29 into `/usr/local`. Then, with Blood `0.0.26` installed as above:

```sh
export BLOOD_CC=$(command -v clang-20)   # if the script printed this line
blood test
./scripts/coverage                       # same >= 90% gate as macOS
./scripts/bundle_linux                   # build/BloodTV-<ver>-linux-x86_64.tar.gz and build/bloodtv_<ver>_amd64.deb
```

You can also pass a local `.m3u`/`.m3u8` file or playlist URL directly on the command line:

```sh
./build/BloodTV.app/Contents/MacOS/bloodtv /path/to/channels.m3u
./build/BloodTV.app/Contents/MacOS/bloodtv https://example.com/playlist.m3u
```

To regenerate headless Metal GPU screenshots of the UI without opening a window:

```sh
./build/BloodTV.app/Contents/MacOS/bloodtv look guide docs/images/guide.png
./build/BloodTV.app/Contents/MacOS/bloodtv look player docs/images/player.png
./build/BloodTV.app/Contents/MacOS/bloodtv look dialog docs/images/dialog.png
```

Add `ar` or `tr` at the end to render the page in Arabic or Turkish.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Cmd+O` | Open local `.m3u` / `.m3u8` file (`NSOpenPanel`) |
| `Cmd+L` | Open Add Source dialog (M3U / M3U8 & Xtream Codes) |
| `Cmd+E` | Load XMLTV EPG guide (`.xml` or `.xml.gz`) |
| `Cmd+R` | Refresh active playlist & EPG |
| `Cmd+U` | Check for updates and install them (macOS) |
| `Cmd+F` or double-click the video | Toggle native fullscreen |
| `G` | Toggle 2D TV Guide Timeline (browsing) or Quick Channel Zap mini-guide (watching) |
| `A` / `C` | Cycle audio tracks / cycle subtitles & closed captions |
| `P` | Toggle Floating Picture-in-Picture window |
| `R` | Retry / reconnect stream |
| `Space` | Play / Pause (or hardware Play/Pause media key) |
| `Up` / `Down` | Previous / Next channel (or media Next/Prev keys) |
| `I` | Show / hide player OSD |
| `M` | Mute / Unmute |
| `-` / `=` | Volume down / Volume up |
| `Esc` | Close dialog or return to channel guide |

---

## Architecture

BloodTV is organized into 8 cleanly separated Blood packages plus the Android TV JNI shell:

| Package | Responsibility |
| :--- | :--- |
| [`core/`](core/) | Pure logic (zero FFI): M3U/M3U8 parser, Xtream Codes Live/VOD decoders, XMLTV EPG & gzip, fuzzy search, and 188-byte MPEG-TS → Live HLS segmenter |
| [`core_ffi/`](core_ffi/) | Stateless C-ABI shared library (`libbloodtv_core.so`, 621 KB stripped ARM64) cross-compiled with `blood build --emit cdylib --target aarch64-linux-android` |
| [`android/`](android/) | Android TV APK (Jetpack Compose 10-foot D-Pad UI + Media3 ExoPlayer + thin C JNI bridge to `libbloodtv_core.so`) |
| [`sources/`](sources/) | Networking: macOS `NSURLSession`, Linux libcurl (`curl_shim.c`) — one-shot HTTP GET + live chunked streaming with custom headers |
| [`relay/`](relay/) | Token-protected HTTP server serving live segmented `.m3u8`/`.ts` and proxied HLS playlists to the Mac and AirPlay receivers |
| [`player/`](player/) | `Player`: macOS `AVFoundation` (`AVPlayer`, `AVPlayerItem`, display sleep prevention); Linux: one persistent `mpv` driven over JSON IPC (`mpv.blood`, `mpv_ipc.blood`) |
| [`window/`](window/) | AppKit bridge: `AVPlayerLayer` video plane under `UiMetalView`, `NSOpenPanel`, fullscreen toggle; Linux: `zenity`/`kdialog` file pickers, XDG data folder |
| [`app/`](app/) | Application state (`model.blood`), Metal GPU views (`view.blood`), macOS self-update (`update.blood`), main event loop & headless `look` (`run.blood`) |
| [`program/`](program/) | Thin CLI & app entry point (`main.blood`) |

---

## Testing & Coverage

BloodTV ships with **26 unit and loopback integration tests** across every package (`core`, `core_ffi`, `sources`, `relay`, `player`, `window`, `app`) plus an LLVM PGO-instrumented coverage gate ([`scripts/coverage`](scripts/coverage)) that enforces **≥ 90% function coverage**:

| Package | Function Coverage | What's Tested |
| :--- | :---: | :--- |
| `bloodtv` (`app/`) | **98.1%** (52/53) | All `Msg` transitions, Xtream dialog, 2D TV Guide, pagination, Audio/CC cycling, EPG Now/Next, logo cache, PiP, OSD auto-hide, headless Metal UI, full scripted `run_gui_with` loop |
| `bloodtv.core` + `core_ffi` | **100.0%** (41/41) | M3U/M3U8 & `url-tvg` parser, Xtream Codes Live/VOD decoders, XMLTV EPG & `.xml.gz` gunzip, TV Guide windowing, favorites/recents/fuzzy search, 188-byte MPEG-TS → live HLS segmenter, C-ABI JSON bridge |
| `bloodtv.relay` | **100.0%** (14/14) | 4-worker concurrent localhost HTTP server (`live.m3u8`, `seg-N.ts`, `HEAD`, `400`/`404`/`405`), live TS upstream pump, HLS header proxy |
| `bloodtv.player` | **100.0%** (13/13) | `CMTime`/`Moment` math, `AVPlayer` open/play/pause/volume/mute/tend/state/idempotent close, `AVMediaSelectionGroup` audio & subtitle track API |
| `bloodtv.sources` | **100.0%** (8/8) | Real loopback `NSURLSession` one-shot GET & live chunked streaming (`200`, `404`, `503`, `TooLarge`, `Cancelled`, `BadUrl`) |
| `bloodtv.window` | **80.0%** (8/10) | `AVPlayerLayer` attachment on hidden `NSWindow`, fullscreen check/toggle, `MPRemoteCommandCenter` & `MPNowPlayingInfoCenter` |
| **Total** | **97.8%** (136/139) | Enforced via `./scripts/coverage` (`blood build --pgo=generate` + `llvm-profdata`) |

---

## Roadmap to v1.0.0 & Contributing

BloodTV is actively moving toward a rock-solid **`v1.0.0`** for both **macOS (Apple Silicon)** and **Android TV (`arm64-v8a`)**. Contributions, bug reports, real-world playlist/EPG edge cases, and PRs are very welcome!

### Planned Milestones

#### `v0.5.0` — Scale, Series & Seamless TV Setup
- [x] **SQLite channel & EPG cache (`pkg/bsqlite`)** for instant startup and flat memory on 50k–200k channel playlists
- [x] **Xtream Codes Series (Seasons & Episodes)** + VOD resume playback position
- [x] **Mac → Android TV QR / LAN playlist sync** & JSON backup export/import (no typing long URLs with a TV remote)

#### `v0.6.0` — Playback Hardening & Native Polish
- [ ] **macOS `AudioToolbox` audio fallback** for MPEG-TS feeds using `MP2` / `AC3` / `DTS` (keeping zero external dylibs)
- [ ] **MPEG-TS 33-bit PTS wrap-around & exponential-backoff reconnects** for 24/7 live streams
- [ ] **Android TV in-player Quick Channel Zap mini-guide**, local `.m3u` USB/storage import, and emulator/device UI tests
- [x] **macOS AirPlay (`AVRoutePickerView`)**
- [ ] Drag-and-drop `.m3u` window support

#### `v1.0.0` — Production Release
- [ ] **Apple Developer ID signing & notarization** (removes the `xattr -cr` Gatekeeper step on macOS)
- [ ] **Dedicated Android release keystore** for seamless in-place APK upgrades
- [ ] **GitHub Actions CI/CD** running `blood check`, `blood test`, `./scripts/coverage` (≥90% gate), and `./scripts/build_android` on every PR and tag
- [x] **In-app updates on macOS** via GitHub Releases
- [ ] **In-app updates on Android TV** (needs the dedicated release keystore)

### How to Collaborate

Whether you write **Blood**, **Kotlin / Jetpack Compose**, **C / JNI**, or **macOS AppKit/AVFoundation**, there's an easy place to jump in:

1. **Pick an item above or open an issue** at [github.com/isbkch/bloodtv/issues](https://github.com/isbkch/bloodtv/issues) to share ideas, report stream/EPG parsing edge cases, or claim a milestone task.
2. **Fork, branch, and run the checks** before opening a Pull Request:
   - Blood changes: `blood check && ./scripts/coverage` (must stay **≥ 90%** LLVM PGO function coverage).
   - Android TV changes: `./scripts/build_android`.
3. **Test on real hardware:** Feedback from Nvidia Shield TV, Google TV Streamer, Android TV boxes, and real-world M3U/Xtream/XMLTV feeds is especially valuable.

#### Contribute with an AI Coding Agent (Gemini, Claude, Codex, etc.)

Want to pair with your AI coding agent to pick up a roadmap item? Copy and paste this prompt directly into your agent:

````text
You are helping me contribute to BloodTV (https://github.com/isbkch/bloodtv), a native macOS (Apple Silicon) & Android TV IPTV player written in Blood (v0.0.26) with a shared C-ABI core (`core_ffi/` -> `libbloodtv_core.so`) and a Jetpack Compose + Media3 ExoPlayer Android TV shell (`android/`).

1. Setup & Environment:
   - Clone https://github.com/isbkch/bloodtv (or inspect the current checkout if already cloned) and read `README.md` and `workspace.blood`.
   - Check if `blood` (v0.0.26) is installed (`export PATH="$HOME/.blood/bin:$PATH" && blood --version`). If missing, install it with:
     `curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh`
   - Run `blood check && blood test` to confirm a clean baseline.
   - If we are working on Android TV, also verify Android SDK/NDK (API 28+) and JDK 21 are available for `./scripts/build_android`.

2. Pick a Roadmap Item:
   - Read the "Roadmap to v1.0.0" section in `README.md` and list the unchecked items for `v0.5.0`, `v0.6.0`, and `v1.0.0` (and check open GitHub issues if `gh` is available).
   - Ask me which item I want to work on, then propose a concise implementation plan before editing code.

3. Engineering Rules & Verification:
   - Create a dedicated feature branch (e.g., `feat/<short-name>`).
   - Keep macOS strictly zero external dylibs (Apple system frameworks only) and keep shared IPTV parsing/EPG/search logic in pure Blood (`core/` + `core_ffi/`) so both macOS and Android TV benefit.
   - Write thorough unit/integration tests and update `tools/cov/main.blood` if new Blood functions are added.
   - Before finishing, verify all gates pass:
     - `blood check`
     - `./scripts/coverage` (must pass >= 90% LLVM PGO function coverage)
     - `./scripts/bundle` (macOS changes) and/or `./scripts/build_android` (Android TV / `core_ffi` changes)
   - Summarize the changes, test results, and help me open a clean Pull Request against `main`.
````

---

## Built On & Inspiration

- Inspired by [Bloodstream](https://github.com/erik-kroon/bloodstream) by Erik Kroon.
- Built with [Blood](https://github.com/anomalyco/blood) (`ui`, `ui.app`, `fuzzy`) and [mackit](https://github.com/erik-kroon/mackit).
- BloodTV does not provide, host, or endorse any IPTV streams or playlists (the built-in sample entries are standard public developer test streams from Apple, Mux, and Akamai).

---

## License

BloodTV is licensed under the **[PolyForm Noncommercial License 1.0.0](LICENSE)**.

- **100% free** to use, copy, modify, and redistribute for **any noncommercial purpose** (personal entertainment, hobby projects, learning, research, education, charities, and non-profits).
- **Commercial use is not permitted** without a separate commercial license from the copyright holder (`isbkch@gmail.com`).
