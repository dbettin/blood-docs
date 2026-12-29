<p align="center">
  <img src="assets/blood-header.gif" alt="BloodDesk — Fast, lightweight remote desktop" width="100%" />
</p>

<p align="center">
  <strong>Control your PC from any browser, desktop, or phone — fast, private, and ridiculously light.</strong><br/>
  Pure-Blood <strong>BloodRTC</strong> (<strong>H.265/HEVC · 10-bit HDR10 · H.264</strong> + <strong>TWCC</strong> + <strong>2D FlexFEC-03</strong>), <strong>zero-copy VRAM GPU encode</strong> (<code>2.9 ms</code> at <code>3440×1440</code>), <strong>native TLS 1.3 LAN HTTPS/WSS</strong>, <strong>120 FPS native GPU PC viewer</strong> (<code>blooddesk view</code>), <strong>1,455 MiB/s BloodHTTP</strong>, and encrypted <strong>UDP input</strong> in a <code>1.36 MiB</code> desktop binary (or <code>1.28 MiB</code> standalone <strong>CLI edition</strong> with branded darkroom terminal UI), plus <strong>1-click auto-updates</strong>, native <strong>Windows &amp; Linux GUIs</strong>, and a <code>185 KB</code> Android app — in <strong>8 languages</strong>.
</p>

<p align="center">
  <a href="https://github.com/Dafenxz0/blooddesk/releases/download/v3.4.0/blooddesk-windows-x86_64.exe"><img src="https://img.shields.io/badge/Windows-1.36_MiB-d9143a?style=for-the-badge" alt="Download Windows" /></a>
  <a href="https://github.com/Dafenxz0/blooddesk/releases/download/v3.4.0/blooddesk-cli-windows-x86_64.exe"><img src="https://img.shields.io/badge/Windows_CLI-1.28_MiB-181a22?style=for-the-badge" alt="Download Windows CLI" /></a>
  <a href="https://github.com/Dafenxz0/blooddesk/releases/download/v3.4.0/blooddesk-linux-amd64.deb"><img src="https://img.shields.io/badge/Linux_GUI_+.deb_+.pkg-x86__64-111319?style=for-the-badge" alt="Download Linux" /></a>
  <a href="https://github.com/Dafenxz0/blooddesk/releases/download/v3.4.0/blooddesk-macos-arm64"><img src="https://img.shields.io/badge/macOS_Viewer-arm64-111319?style=for-the-badge" alt="Download macOS Apple Silicon" /></a>
  <a href="https://github.com/Dafenxz0/blooddesk/releases/download/v3.4.0/blooddesk-android.apk"><img src="https://img.shields.io/badge/Android_APK-185_KB-111319?style=for-the-badge" alt="Download Android APK" /></a>
  <a href="https://github.com/Dafenxz0/blooddesk/releases/tag/v3.4.0"><img src="https://img.shields.io/badge/Release-v3.4.0-111319?style=for-the-badge" alt="Release v3.4.0" /></a>
</p>

<p align="center">
  <img src="assets/blood-divider.gif" alt="" width="100%" />
</p>

## Ready in 10 Seconds

### 1-Line CLI Install (Ultra-Light `1.28 MiB` Windows / `1.17 MiB` Linux · Branded Terminal UI)

```powershell
# Windows (PowerShell) — installs `blooddesk` & `blooddesk-cli` onto PATH
irm https://raw.githubusercontent.com/Dafenxz0/blooddesk/main/install.ps1 | iex
```

```bash
# Linux (x86_64) — installs `blooddesk` & `blooddesk-cli` into ~/.local/bin
curl -fsSL https://raw.githubusercontent.com/Dafenxz0/blooddesk/main/install.sh | sh
```

<sub>Want the full Desktop GUI + `<1 ms` GPU Viewer via command line too? Pass `$env:BLOODDESK_EDITION="full"` (Windows) or `sh -s -- --full` (Linux). Uninstall anytime with `-Uninstall` / `--uninstall`.</sub>

| 1. Open on your PC | 2. Scan QR or Open Link | 3. Control Anything |
| :--- | :--- | :--- |
| Run [`blooddesk-windows-x86_64.exe`](https://github.com/Dafenxz0/blooddesk/releases/download/v3.4.0/blooddesk-windows-x86_64.exe) (`1.36 MiB`), the standalone [`blooddesk-cli-windows-x86_64.exe`](https://github.com/Dafenxz0/blooddesk/releases/download/v3.4.0/blooddesk-cli-windows-x86_64.exe) (`1.28 MiB`), Linux [`.deb`](https://github.com/Dafenxz0/blooddesk/releases/download/v3.4.0/blooddesk-linux-amd64.deb) / [Arch `.pkg.tar.zst`](https://github.com/Dafenxz0/blooddesk/releases/download/v3.4.0/blooddesk-linux-x86_64.pkg.tar.zst), or [`blooddesk-macos-arm64`](https://github.com/Dafenxz0/blooddesk/releases/download/v3.4.0/blooddesk-macos-arm64). | Connect via **native GPU PC/Mac viewer** (`blooddesk view`, `120 FPS` · `<1 ms` decode on Windows / VideoToolbox on macOS), **any browser** (auto **TLS 1.3 HTTPS/WSS** + **BloodRTC WebRTC** on port `21118` + two-way PC file downloads &amp; folder upload + `Ctrl+V`/`Cmd+V` clipboard paste), or the `185 KB` [`blooddesk-android.apk`](https://github.com/Dafenxz0/blooddesk/releases/download/v3.4.0/blooddesk-android.apk). | **60/120 FPS** `3440×1440` (`H.265` &amp; `HDR10`), **1,455 MiB/s** file transfer (`BloodHTTP`), encrypted **UDP mouse/keyboard**, authenticated **session takeover**, host access limits (`--view-only`, `--no-keyboard`, `--no-clipboard`, `--no-files`), Lock-Screen/UAC `SYSTEM` service, Wake-on-LAN, Auto Screen-Match, WASAPI audio, clipboard sync, mobile **radial wheel + WASD pad**, and **1-click updates**. |

> **AI Agent Install:** Point any coding agent at [`SKILL.md`](SKILL.md) (`Read https://raw.githubusercontent.com/Dafenxz0/blooddesk/main/SKILL.md`) or inspect live host JSON with `blooddesk status --json`.

<p align="center">
  <img src="assets/blood-showcase.jpg" alt="BloodDesk on Desktop and Android" width="100%" />
</p>

## BloodDesk vs TailRemote

Measured back-to-back on the **same Windows x64 PC** (`RTX 5080`, `3440×1440`), capturing the **same live [`rd-bench`](https://github.com/LewisOrton/remote-desktop-benchmark) 60 Hz workload** through the **exact same 1 ms-calibrated `240 ms` RTT lossy UDP proxy** (`freeze > 200 ms`), plus `256 MiB` SHA-256-verified loopback transfers.

<p align="center">
  <img src="assets/blood-vs-tailremote.jpg" alt="BloodDesk vs TailRemote — 240 ms Lossy WAN, BloodHTTP 1,455 MiB/s, 0.30 MB Idle RAM" width="100%" />
</p>

<details>
<summary><strong>Full Benchmark Telemetry &amp; Honest Trade-offs</strong></summary>

<br/>

- **240 ms · 0% loss:** Chrome `H.265 + TWCC`: **`60.0 fps · 0 frz`** (`548–742 kbps` live / `677 KB/s` `rd-bench`) · Chrome `HDR10 (profile-id=2)`: live 10-bit `3440×1440`, `fec_disc=0` · Edge `H.264`: **`60.0 fps · 0 frz`** (TailRemote: `59.5 fps · 0 frz · 1,315 KB/s`).
- **240 ms · 1.5% loss (`0 ms` jitter):** BloodDesk **`59.9 fps · 0 frz · max 54.5 ms`** vs TailRemote `33.5 fps · 13 frz · max 745.4 ms`.
- **240 ms · 1.5% loss + `±10 ms` jitter:** BloodDesk **`58.9 fps · 0 frz · max 66.6 ms`** vs TailRemote `11.8 fps · 30 frz · max 1,890.9 ms`.
- **240 ms · 2.0% loss + `±12 ms` jitter:** BloodDesk Edge `H.264` **`59.7 fps · 0 frz · max 42.4 ms`** / Chrome `H.265` **`53.5 fps · 1 frz`** vs TailRemote `3.3 fps · 20 frz · max 4,782.1 ms`.
- **256 MiB Streaming File Transfer (`BloodHTTP`, up to `4 GiB`, SHA-256 verified):** **`975.4 MiB/s` upload** (`0.262 s`) · **`1,455.1 MiB/s` download** (`0.176 s`) vs TailHTTP `715 MiB/s`.
- **Processing &amp; Network Latency (`RTX 5080`, `3440×1440`):**
  - **Host zero-copy VRAM GPU capture + encode (`blooddesk bench`):** **`2.9 ms`** (`2,968 µs` / `~336 FPS`, worst-case full IDR keyframes at `3440×1440`) via 100% VRAM DXGI → `ID3D11VideoProcessor` BGRA→NV12 + GPU cursor → NVENC (`zero_copy_gpu=true`, `0` PCIe readback, with automatic 4-thread SSE2 fallback).
  - **Native Windows GPU viewer decode + present (`blooddesk view`):** **Locked `120 FPS`** at `3440×1440`, **`0.59 ms` avg** (`2–4 ms` LAN RTT) via zero-copy NVDEC → D3D11 `VideoProcessorBlt` → `DXGI_PRESENT_ALLOW_TEARING` with `MaximumFrameLatency(1)` and a zero-malloc 2.4 MiB UDP FEC slab.
  - **Live 4G / WAN tunnel (`trycloudflare.com`):** `~42–57 ms` RTT (`58–61 FPS`).
  - **Lossy WAN repair:** `2D FlexFEC-03` recovers 1–3 packet drops in `0 ms` extra RTT; native PC viewer &amp; Android send encrypted mouse/keyboard over `BDU1` UDP (2× deduplicated clicks/keys, zero TCP head-of-line blocking). *(No external high-speed camera glass-to-glass test yet.)*
- **Memory (`3440×1440`):** Idle headless **`0.30 MB` RSS** (`3.46 MB` priv) · Win32 GUI `6.77 MB` RSS vs TailRemote `55.2 MB` RSS (`27–36 MB` priv). Active streaming: `~108 MB` RSS in both (dominated by NVIDIA D3D11/NVENC DLLs; BloodDesk reclaims to `0.38 MB` on disconnect).
- **Honest trade-offs:** 2D `FlexFEC-03` uses `1.2–2.7 MB/s` under active loss to eliminate freezes; **macOS host is Coming Soon** (experimental source lives in `native/platform_macos.c`); audio uses E2EE WebSocket `IMA-ADPCM` (not WebRTC Opus yet); browser input still uses WebSocket while native PC &amp; Android viewers use encrypted UDP input; CI-built binaries are unsigned (no paid EV Authenticode cert).

</details>

<p align="center">
  <img src="assets/blood-divider.gif" alt="" width="100%" />
</p>

## Technical Deep Dive

<details>
<summary><strong>How BloodRTC Eliminates Lossy-WAN Freezes (Zero External C WebRTC Libraries)</strong></summary>

<br/>

Standard WebRTC remote desktops rely on **RFC 4588 `RTX` (NACK retransmissions)** alone. On a `240 ms` intercontinental link with `1.5–2.0%` loss + jitter, every dropped packet stalls Chromium's decoder for at least `1 RTT` (`240+ ms`), and NACK storms cascade into `1.8–4.8 s` freezes (`3–12 fps`).

**BloodRTC** ([`src/webrtc.blood`](src/webrtc.blood)) implements the entire WebRTC server stack in pure Blood with **zero** libwebrtc / pion / OpenSSL / libsrtp dependencies:

1. **Zero-dependency DTLS 1.2 + SRTP-GCM:** Ephemeral self-signed X.509 v3 P-256 certificate, `ICE-Lite` + RFC 5389 STUN, DTLS 1.2 (`X25519` ECDHE + `ECDSA-P256` + RFC 7627 EMS), `TWCC` (`PT=205, FMT=15` + RFC 5285 RTP ext), and RFC 7714 `SRTP_AEAD_AES_256_GCM` via hardware AES-NI.
2. **Adaptive 2D Matrix `FlexFEC-03` (separate `FEC-FR` SSRC):** Clean links send lightweight 1D parity; under active packet loss, BloodRTC shifts to a **2D `2×2` row + column parity matrix** so Chromium's iterative peeling XOR solver repairs **100% of 1-, 2-, and 3-packet erasures in `0 ms` extra RTT**.
3. **Replay-proof `RFC 4588 RTX` (`FID` SSRC):** Backstops rare 4-packet simultaneous erasures on a separate monotonic SSRC with a 2,048-slot ring buffer.
4. **Zero-Copy VRAM GPU `BGRA → NV12/P010` + 4-Thread SSE2 Fallback:** DXGI Desktop Duplication hands a VRAM texture straight to `ID3D11VideoProcessor` (color conversion + hardware cursor compositing) and into Media Foundation **NVENC / QuickSync / AMF** (`H.265/HEVC`, `10-bit HDR10`, or `H.264`) with zero PCIe readback (`2.9 ms` at `3440×1440`), falling back seamlessly to 4-thread SSE2 if a driver rejects DXGI surfaces.

</details>

<details>
<summary><strong>Architecture &amp; Stack</strong> — Written in Blood, C11, and pure Java</summary>

<br/>

- **Core engine ([`src/`](src/))** — Written in [**Blood `0.0.26`**](https://blood-lang.org): `BloodRTC` (`H.265/HDR10/H.264` + `TWCC` + 2D `FlexFEC-03` + `RTX`), pure-Blood **TLS 1.3 LAN HTTPS/WSS** ([`src/lan_tls.blood`](src/lan_tls.blood), auto-detected on port `21118`), `BloodHTTP` (`4 GiB` streaming files), `BDU1` UDP Cauchy RS-FEC + encrypted zero-HoL UDP input, `BDK1` wire protocol, X25519 + AES-256-GCM E2EE, 64×64 dirty-tile &amp; JPEG fallbacks, embedded HTML5 viewer, and multi-session Rendezvous + Relay (`blooddesk server`).
- **Native OS / GPU / Audio / UI ([`native/`](native/))** — Zero-dependency C11:
  - **Windows:** Multi-GPU/Optimus DXGI (`IDXGIFactory1::EnumAdapters1`) + `CAPTUREBLT` GDI fallback, **zero-copy VRAM GPU `BGRA→NV12/P010` → NVENC/QSV/AMF** (`2.9 ms` at `3440×1440`, automatic 4-thread SSE2 fallback), **zero-copy D3D11+DXVA native GPU viewer** ([`native/viewer_win32.c`](native/viewer_win32.c), `120 FPS` · `<1 ms` decode+present, `MaximumFrameLatency(1)` + tearing, global `Alt+Tab`/`Win`), `LocalSystem` Lock-Screen/UAC service, Wake-on-LAN, Auto Screen-Match, WASAPI loopback audio, PS/2 scancodes, pure Win32 darkroom GUI with **1-click self-update**, plus a **`1.28 MiB` standalone CLI edition** (`blooddesk-cli`) with branded UTF-8 / 24-bit ANSI darkroom terminal UI.
  - **Linux:** Native zero-dependency C11 X11/XWayland darkroom GUI ([`native/gui_linux.c`](native/gui_linux.c)) + native X11 viewer ([`native/viewer_linux.c`](native/viewer_linux.c)), X11 MIT-SHM + Wayland `grim`, `/dev/uinput` + XTest, VA-API/x265/x264/HDR10, Hyprland/Sway/`xrandr`, `systemd --user`, and `.deb` / Arch `.pkg.tar.zst`.
  - **macOS (Apple Silicon):** Native **AppKit + VideoToolbox hardware H.264 viewer** (`blooddesk view`, [`native/viewer_macos.c`](native/viewer_macos.c), zero external deps, `pbpaste` auto-sync on `Cmd+V`/`Ctrl+V`, `Option+Tab` forwarding, native fullscreen) + experimental `CoreGraphics` + `VideoToolbox` host ([`native/platform_macos.c`](native/platform_macos.c)), built &amp; self-tested on Apple Silicon CI (`macos-latest`).
- **Android Client ([`android/`](android/))** — Pure Java (`185 KB` APK, zero Gradle/AndroidX), hardware `MediaCodec` H.264, Cauchy GF(256) RS-FEC UDP + encrypted UDP input, `BloodHTTP` direct file/photo upload, `Camera2` + stripped ZXing QR scanner, radial wheel, holdable WASD game pad, and **1-click in-app APK auto-updater**.

</details>

<details>
<summary><strong>CLI Usage &amp; Build from Source</strong></summary>

<br/>

```bash
# Launch native desktop GUI (Windows Win32 or Linux X11/XWayland)
./blooddesk ui

# Connect PC-to-PC with the native <1 ms GPU viewer (F11 fullscreen, global Alt+Tab/Win)
./blooddesk view <code|url|host:21118> --pin 482917

# Start headless 60/120 FPS host (auto HTTP + TLS 1.3 HTTPS/WSS on port 21118; granular access limits & relay)
./blooddesk host --fps 60 --hdr --password "YourPermanentPassword"
./blooddesk host --fps 60 --view-only --no-takeover --relay your-vps:21116
./blooddesk host --fps 60 --no-keyboard --no-clipboard --no-files

# Install Windows SYSTEM service (Lock Screen & UAC) or Linux systemd --user service
./blooddesk service install
./blooddesk service status

# Machine-readable status (AI agents) & Wake-on-LAN
./blooddesk status --json
./blooddesk wake AA:BB:CC:DD:EE:FF

# Virtual displays & monitor modes
./blooddesk display list
./blooddesk display resize --monitor 0 --width 1920 --height 1080 --hz 60
./blooddesk display add --width 1920 --height 1080 --hz 60

# Multi-session self-hosted Rendezvous + Relay server & microbenchmarks
./blooddesk server --port 21116
./blooddesk bench

# Build & test from source on Blood 0.0.26 (50/50 Blood tests + 0 lint findings)
blood check --all-errors && blood lint && blood test && blood build --release --opt z --lto full -o blooddesk
# Or build the standalone ultra-light CLI edition (no GUI/viewer, custom crimson terminal UI)
powershell -ExecutionPolicy Bypass -File scripts/build-cli.ps1   # Windows (1.28 MiB)
bash scripts/build-cli.sh                                       # Linux
```

```powershell
# Build & sign the 185 KB Android APK (also built automatically in GitHub Actions)
powershell -ExecutionPolicy Bypass -File android/build.ps1
```

</details>

<br/>

<p align="center">
  <sub>All release binaries are built directly by GitHub Actions CI on pinned Blood `0.0.26` (`50/50` Blood tests + Linux Xvfb GUI smoke test + standalone CLI smoke test + Android `BdkSelfTest`). Blood is early pre-alpha with unaudited crypto — use over trusted networks or with strong unattended passwords. MIT © <a href="https://github.com/Dafenxz0">Dafenxz0</a> · QR decode via Apache-2.0 <a href="https://github.com/zxing/zxing">ZXing Core</a>.</sub>
</p>
