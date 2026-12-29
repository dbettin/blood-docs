<p align="center">
  <img src="assets/AppIcon.png" alt="SpatterShot logo" width="128" />
</p>

<h1 align="center">SpatterShot</h1>

<p align="center">
  <strong>0-Network macOS, Windows &amp; Linux GPU auto-redact screenshot studio, built in <a href="https://github.com/anomalyco/blood">Blood</a>.</strong>
</p>

<p align="center">
  <a href="https://github.com/ahmethacibalgil/spattershot/releases/latest"><img src="assets/badges/release.svg" alt="Release v1.1.3" /></a>
  <a href="https://github.com/ahmethacibalgil/spattershot/actions/workflows/ci.yml"><img src="https://github.com/ahmethacibalgil/spattershot/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="assets/badges/network.svg" alt="0-Network" />
  <img src="assets/badges/blood.svg" alt="Written in Blood (71%)" />
  <img src="assets/badges/platforms.svg" alt="macOS | Windows | Linux" />
  <a href="LICENSE"><img src="assets/badges/license.svg" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="#install">Install</a> &bull;
  <a href="#key-features">Features</a> &bull;
  <a href="#built-in-blood">Architecture</a> &bull;
  <a href="#0-network-guarantee">0-Network Proof</a> &bull;
  <a href="#build-from-source">Build</a>
</p>

<p align="center">
  <img src="assets/preview-editor.png" alt="SpatterShot GPU Editor with Auto-Redact and Annotations" width="49%" />
  <img src="assets/preview-preferences.png" alt="SpatterShot Tabbed Preferences and Hotkey Recorder" width="49%" />
</p>

---

SpatterShot captures screen areas, windows, full displays, scrolling views, clipboard images, or local files, detects sensitive data **100% locally** with native OS OCR (Apple Vision on macOS, `Windows.Media.Ocr` on Windows), and renders crisp GPU annotations with **zero network access** and metadata-free exports.

Inspired by forensic blood-spatter analysis and built with the [Blood](https://github.com/anomalyco/blood) programming language, SpatterShot stays quietly in your Menu Bar / System Tray so one shortcut is always enough.

## Install

### macOS (Apple Silicon, macOS 13+)

**Homebrew (Recommended):**

```bash
brew tap ahmethacibalgil/tap
brew install --cask spattershot
```

**Manual DMG:**

1. Download `SpatterShot-1.1.3-arm64.dmg` from [GitHub Releases](https://github.com/ahmethacibalgil/spattershot/releases/latest) and verify with `.sha256`.
2. Drag `SpatterShot.app` into `/Applications`.
3. For ad-hoc signed releases (before Apple notarization), clear the quarantine attribute once:

```bash
xattr -dr com.apple.quarantine /Applications/SpatterShot.app
```

4. When you update, macOS may ignore the Screen Recording permission of the previous version. If capture stays blocked, quit SpatterShot, run `tccutil reset ScreenCapture com.spattershot.app`, open it again, and grant the permission once more.
5. Launch SpatterShot, toggle **Start automatically at login** if desired, and grant **Screen Recording** permission when prompted (`Open Settings`, `Check Again`, `Restart App`, or `Try Capture Anyway`).
   - *Optional:* Accessibility / Post Events permission is only needed for automatic wheel scrolling during Scrolling Capture.

### Windows (Windows 10/11 `x86_64`)

**Scoop (Recommended):**

```powershell
scoop bucket add ahmethacibalgil https://github.com/ahmethacibalgil/scoop-bucket
scoop install spattershot
```

**Installer or Portable ZIP:**

- **Installer:** Download `SpatterShot-1.1.3-windows-x86_64-setup.exe` from [GitHub Releases](https://github.com/ahmethacibalgil/spattershot/releases/latest) (includes `SpatterShotOcr.dll`, Start Menu shortcut, optional auto-start at sign-in, and **Open With** image integration).
- **Portable:** Extract `SpatterShot-1.1.3-windows-x86_64.zip` and keep `SpatterShotOcr.dll` beside `SpatterShot.exe` for local WinRT OCR.
- Unsigned executables trigger Microsoft Defender SmartScreen until code-signed; verify downloads using the accompanying `.sha256`.
- On Turkish-Q keyboards, prefer `Ctrl+Shift+4`, `Ctrl+Shift+S`, or `PrintScreen` instead of `Ctrl+Alt+<key>` (AltGr).

### Linux (Wayland & X11, `x86_64` / `arm64`)

**Debian / Ubuntu (`.deb`):**

```bash
sudo apt install ./spattershot_1.1.3_amd64.deb
```

**Fedora / RHEL (`.rpm`):**

```bash
sudo dnf install ./spattershot-1.1.3-1.*.rpm
```

**Arch Linux (`.pkg.tar.zst`):**

```bash
sudo pacman -U ./spattershot-1.1.3-1-*.pkg.tar.zst
```

- Works on both **Wayland** (`xdg-desktop-portal` / `grim`+`slurp`, `wl-clipboard`, optional `gtk-layer-shell`) and **X11** (GTK3 overlay picker, `xclip`, `xdotool`).
- The editor needs a Vulkan driver (`mesa-vulkan-drivers` on Debian / Ubuntu also covers machines without a GPU).
- Window capture lists windows on X11, Sway, and Hyprland; other Wayland desktops fall back to area selection. Automatic scrolling needs X11 and `xdotool`; on Wayland, scroll yourself and use `+Snap` / `Done`.
- Local OCR uses `tesseract-ocr` (`eng` + `tur` recommended; dark-mode auto-inversion and contrast stretching enabled).

### Uninstall

Closing the window keeps SpatterShot running in the menu bar or system tray, so choose **Quit** there first. The system does not delete an app that is running.

- **macOS:** `brew uninstall --cask spattershot`, or move `SpatterShot.app` from Applications to the Trash.
- **Windows:** use **Settings > Apps**, `scoop uninstall spattershot`, or delete the portable folder.
- **Linux:** `sudo apt remove spattershot`, `sudo dnf remove spattershot`, or `sudo pacman -R spattershot`.

Settings stay in `~/.config/spattershot` on macOS and Linux. If you turned on Recent Captures, delete them in the app before you uninstall it.

---

## Key Features

- **Local Auto-Redact (Zero Cloud):** Automatically detects API keys, JWTs, auth tokens, emails, IPv4 addresses (ignoring RFC 5737 doc ranges), credit cards (Luhn), URL credentials, phone numbers, TR/EU IBANs (Mod-97), cross-line wrapped secrets, and opt-in home paths (`/Users/`, `/home/`, `C:\Users\`). Supports `Solid` (irreversible default), `Pixelate`, and `Blur`. [Measured, with its limits](docs/accuracy.md).
- **OCR Secret Masking:** Copying OCR text automatically replaces detected secrets with `[REDACTED:<kind>]` by default (configurable in Preferences).
- **Interactive Radial Quick Access (Default) + Corner Card:** Captures open a 6-slice donut radial menu at the cursor (`Copy`, `Save`, `OCR`, `Edit`, `Pin`, `Delete`) with live hover pop-out and instant single-key shortcuts (`C / S / O / E / P / Del / Esc`). Switchable to Corner Card anytime.
- **10 GPU Annotation Tools:** `Select`, `Redact`, `Arrow`, `Box`, `Mark` (highlighter), `Text` (UTF-8 & Turkish support), `Step` badges, `Spotlight` focus mask, `Freehand`, and `Crop`.
- **Color Picker, Ruler & QR Codes:** `I` copies the color under the pointer as hex, `M` measures gaps and areas in pixels, and copying text also reads QR codes. All three read the finished image, so redacted parts stay hidden.
- **Beautify Framing:** `Gradient`, `Custom Image`, `Blurred`, and `Transparent` backgrounds with aspect presets (`Auto`, `16:9`, `4:3`, `1:1`), corner radius, padding, and shadow.
- **Every Capture Mode You Need:** Area, Window, Fullscreen, Previous Area, Countdown Timer (`3s` / `5s`), and **Scrolling Capture** with vertical stitching and sticky header/footer detection.
- **Floating Pinned Windows:** Pin up to 8 always-on-top screenshots that you can drag, resize, and fade with the wheel, with Privacy Shield (`NSWindowSharingNone` / `WDA_EXCLUDEFROMCAPTURE`). Linux has no equivalent: there the shield only keeps pins out of SpatterShot's own captures.
- **Tabbed Preferences & Live Hotkey Recorder:** 4 clean tabs (`Shortcuts`, `Redaction`, `Frame`, `Export`), 7 global capture shortcut slots (`Area`, `Fullscreen`, `Prev Area`, `Scroll`, `Capture OCR`, `Capture Copy`, `Capture Pin`), live key-combo recording, and conflict detection.
- **Background-Ready Workflow:** Closing the window hides SpatterShot to your Menu Bar / System Tray; 40-step full Undo/Redo, 5-capture in-memory history, wall-clock EXIF-free `PNG`/`JPEG` exports (`spattershot-YYYY-MM-DD_HH-MM-SS`), `@1x` web sizing, and clipboard privacy flags.

---

## Built in Blood

SpatterShot is a native compiled [Blood](https://github.com/anomalyco/blood) desktop application: no Electron, no embedded browser, no background telemetry daemon.

| Layer | Language | Share | Responsibility |
|---|---|---:|---|
| `core/` + `app/` + FFI wrappers | **Blood** (`caps: []` in core) | **~71%** (~19.4k LOC with tests) | GPU editor UI, quick menu, pins, countdown, scrolling controls, desktop messages, image scaling, JPEG/PNG export, SDF vector/blur/pixelate/spotlight/beautify rasterizer, secret/PII engine, vertical stitcher, settings, 40-step undo, test suite |
| `native/mac/` | Objective-C (ARC) | **~6%** (~1.6k LOC) | Apple Vision OCR, ImageIO decode, CoreText, NSStatusItem tray, area picker, TCC Screen Recording |
| `native/win/` | C17 + C++/WinRT | **~11%** (~2.9k LOC) | Standalone `SpatterShotOcr.dll`, WIC/GDI capture & clipboard, tray, area picker, PerMonitorV2 DPI |
| `native/linux/` | C17 + GTK3/Cairo/Pango/DBus | **~10%** (~2.7k LOC) | Wayland portal/`grim`/`slurp` + X11 capture, Tesseract async OCR, clipboard, tray |

### Platform Status

| Platform | Status | Graphics & OCR | Packaging |
|---|---|---|---|
| **macOS 13+ (`arm64`)** | Ready (v1.1.3) | Metal GPU + Apple Vision OCR | `.app`, `.dmg`, Homebrew Cask |
| **Windows 10/11 (`x86_64`)** | Ready (v1.1.3) | Native GPU + WinRT `SpatterShotOcr.dll` | Portable `.zip`, Inno Setup `.exe`, Scoop |
| **Linux (Wayland & X11)** | Ready (v1.1.3) | Vulkan GPU + Tesseract local OCR (`eng`+`tur`) | `.deb`, `.rpm`, Arch `.pkg.tar.zst` |

---

## 0-Network Guarantee

- **Compiler-enforced capabilities:** `core/package.blood` declares `caps: []` (pure compute); `app/package.blood` declares `caps: [.Fs, .Process, .Stdio, .Env]` and omits `.Net` completely.
- **Private local storage only:** Temporary capture and permission-resume files live only in user-private directories (`~/.cache/spattershot/` with `0700` on macOS, `%LOCALAPPDATA%\SpatterShot\` on Windows) and are deleted immediately after loading. Recent Captures is off by default; when you turn it on, it stores your last 50 finished images, with redactions burned in, in a folder that only your user can open.
- **macOS binary audit:** `scripts/bundle_macos.sh` checks `otool -L` and fails if any network framework (`CFNetwork`, `Network.framework`, `WebKit`, `NSURLSession`, `libcurl`, `libssl`) is linked.
- **Windows PE audit:** `scripts/build_windows.ps1` inspects PE imports: `SpatterShotOcr.dll` and the Win32 bridge link zero network DLLs (including zero `ws2_32.dll`), and `SpatterShot.exe` rejects `winhttp.dll`, `wininet.dll`, `urlmon.dll`, `dnsapi.dll`, and `mswsock.dll` *(Blood's Windows `std` runtime links `ws2_32.dll` at the toolchain level, while `.Net` omission prevents application code from opening sockets)*.

---

## Build From Source

### macOS

Requires [Blood `v0.0.26`](https://github.com/anomalyco/blood/releases/tag/v0.0.26) (`~/.local/blood/blood`) and Xcode Command Line Tools:

```bash
blood pkg fetch
cd app && blood test
cd .. && ./scripts/bundle_macos.sh
./scripts/package_dmg.sh
```

> **Tip for local macOS development:** Run `./scripts/setup_dev_cert.sh` once and trust `SpatterShot Local Dev` for Code Signing in Keychain Access so macOS keeps Screen Recording permission across rebuilds.

### Windows

Requires Blood `v0.0.26` (`blood-0.0.26-windows-x86_64.zip`), MSVC (`cl.exe`) or `clang` with Windows 10/11 SDK, and optionally Inno Setup 6 (`ISCC.exe`):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\build_windows.ps1 -RequireOcrDll
powershell -ExecutionPolicy Bypass -File .\scripts\package_windows.ps1 -RequireOcrDll
```

### Linux

Requires Blood `v0.0.26` (`blood-0.0.26-linux-x86_64.tar.gz` or `-linux-arm64`), `clang` 19 or newer, `python3`, and the GTK3/Wayland development packages. On Debian / Ubuntu:

```bash
sudo apt install clang-19 lld-19 libc6-dev pkg-config make python3 binutils dpkg-dev rpm \
  libwayland-dev libxkbcommon-dev libxcb1-dev libxcb-randr0-dev \
  libfreetype6-dev libharfbuzz-dev libfontconfig1-dev libdbus-1-dev \
  libgtk-3-dev libgtk-layer-shell-dev libgdk-pixbuf-2.0-dev libcairo2-dev libpango1.0-dev \
  libpng-dev tesseract-ocr tesseract-ocr-eng tesseract-ocr-tur \
  xclip wl-clipboard grim slurp mesa-vulkan-drivers
sudo ./scripts/install_wgpu_linux.sh   # pinned, checksum-verified GPU renderer -> /usr/local
./scripts/build_linux.sh      # tests, release build, 0-Network ELF audit -> dist/linux/spattershot
./scripts/package_deb.sh      # or package_rpm.sh / package_arch.sh
```

---

## Acknowledgements & Inspiration

SpatterShot's workflow is primarily inspired by **Shottr**, alongside **CleanShot X** and the open-source screenshot community (such as [Flameshot](https://github.com/flameshot-org/flameshot)). Built independently from scratch in [Blood](https://github.com/anomalyco/blood) with a strict 0-network guarantee and local-first auto-redaction.

---

## Author & License

Created by **Ahmet Faruk Hacıbalgil**. Released under the MIT License, see [LICENSE](LICENSE).
