<p align="center">
  <img src="assets/vein.png" alt="Vein" width="112" />
</p>

<h1 align="center">Vein</h1>

<p align="center">
  A tiny, keyboard-first launcher for Windows written in pure <a href="https://github.com/anomalyco/blood">Blood</a> — no C, no Electron, no WebView, no GPU UI runtime.
</p>

---

**Vein** is the pure-Blood evolution of [EskaisRun](https://github.com/p-otero/eskaisrun) (Rust + Rune). It keeps the same interface, keyboard workflow and local-first philosophy, while talking directly to Windows APIs (`user32`, `gdi32`, `dwmapi`, `imm32`, `shell32`, `uiautomationcore`, `winhttp`, WinRT OCR and `winsqlite3.dll`) and drawing to a lightweight CPU canvas with dirty-rect blitting that is freed as soon as the window hides.

## Numbers (1-to-1 vs EskaisRun)

Vein 0.1.1 and EskaisRun, measured in turns on Windows 11 (Ryzen 7 9800X3D) with the exact same dataset (600 clipboard items: 500 texts + 100 images up to 1920×1080, 6 pinned, 52 indexed apps with icons):

| Metric | EskaisRun (Rust + Rune) | Vein (Blood) |
|---|---|---|
| Private memory, hidden at startup | 7.8 MB | **4.3 MB** |
| Private memory, window open | 19.7 MB | **6.4 MB** |
| Private memory, 1920×1080 image preview | 25.2 MB | **7.7 MB** |
| Private memory, hidden after use | 11.7 MB | **5.3 MB** |
| Open idle CPU (while caret blinks) | 0.06 % | **0.06 %** |
| Keystroke to updated list pixels | 9.0 ms (p90: 12.8) | **2.9 ms** (p90: 4.3) |
| Startup to first painted content | 54 ms (p90: 60) | **37 ms** (p90: 43) |
| Reopen to first painted content | 17 ms (p90: 20) | **10 ms** (p90: 15) |
| Child processes | 0 | **0** |
| Executable size | 27.71 MiB | **1.62 MiB** |
| Clean release build, CPU time | 1,019 s | **29 s** |

Medians, with the PC calm: about 315 keystrokes, 15 starts and 26 to 37 reopenings of each. Builds start from nothing, each with its published release profile, on the same 8 threads and without Blood's user cache: about 16 s on the clock for Vein and 7 to 8 minutes for EskaisRun, on a busy PC.

Typing a search in 0.1.1 takes about 58 % less CPU than in 0.1.0, with the same results in the same order.

0.2.0 adds the screen recorder: the program grows to 1.68 MiB and the launcher uses the same memory. While it records, the separate process takes 170 MB for a small area and up to 290 MB for a whole 2560×1440 screen at 60 fps (RTX 5070 Ti, about 6.5 % of one core), all of it given back at the end.

0.2.1 adds T3 threads, time tracking and one-click updates: 0.18 MiB more in the program (1.85 MiB) and up to 0.15 MB more private memory with the window open; idle CPU stays the same.

## Install

Download one of these from [Releases](https://github.com/p-otero/vein/releases/latest):

- `Vein-<version>-setup.exe`, the installer. Recommended.
- `vein.exe`, the program alone.

The files are not signed yet, so Windows may show a blue **"Windows protected your PC"** notice the first time. Choose **More info** and then **Run anyway**. Each release includes `vein.exe.sha256` if you want to check `vein.exe` first (`Get-FileHash vein.exe`).

`EskaisVein-<version>-x64.msix` is the package for the Microsoft Store. It is not signed, so Windows does not install it by double-clicking.

`vein.exe` is one file and needs nothing installed besides Windows. The installer installs per-user into `%LOCALAPPDATA%\Programs\Vein` (no administrator privileges required), keeps your data in `%LOCALAPPDATA%\Vein`, and can optionally register Vein to start with Windows.

## Features

- **Global hotkey** (`Alt+Space` by default, configurable in Settings).
- **Application launcher** with icons, frecency ranking, aliases, per-app hotkeys and run-as-administrator.
- **Clipboard history** for text, links, code, colors and images, with live previews, pins, labels, type filters and password-manager exclusion (`ExcludeClipboardContentFromMonitorProcessing` / `CanIncludeInClipboardHistory`).
- **OCR in images** via Windows' built-in `Windows.Media.Ocr` (WinRT), making screenshots searchable by their text and allowing direct text copy.
- **Screen capture & annotations** (area or window, HDR-aware) with arrows, boxes, freehand pen, text, redaction and notes.
- **Scrolling screenshot**: select any scrollable region or window, automatically scroll and stitch newly revealed rows (handling sticky headers/footers and ignoring moving scrollbars; press `Esc` at any time to stop early and copy what was captured so far).
- **Screen recording**: pick an area, a window or a whole screen and get an MP4 (H.264, up to 60 fps) with the pointer and the sound of the PC. Stop it with the same command or its hotkey, the clock on the screen or the tray icon; the file goes to `Videos\Vein` and to the clipboard, ready to paste. The recorder runs in a process of its own that ends with the recording. Limits: one screen at a time and not rotated, no microphone, and HDR content may look too bright.
- **T3 Code**: write `t3 project message` and press `Enter` to start a thread in that project without leaving what you are doing (`Ctrl+Enter` also opens it). Threads that wait for an answer come first when Vein opens, and an annotated screenshot can go to a thread with the `T3` button. It only appears when T3 Code is on the PC, and works through its own `t3` command. The command takes no attachments, so the message carries the path of the picture, kept in `%LOCALAPPDATA%\Vein\t3` for 30 days.
- **Time tracking**: `fichar project` or `track project` starts, switches or stops, and **Track Time** shows the day and the week by project, lets you correct today's times and copies a week as a table. When the PC was locked, asleep or off for more than 5 minutes, Vein asks whether to take that time out.
- **Turn features on or off** with the settings button: one that is off leaves the search, frees its shortcuts and does no work in the background.
- **Updates in one click**: Vein downloads the new version from GitHub Releases, checks its SHA-256 and restarts.
- **File search** via Windows Search Index, **snippets** with inline editor, **web search**, **action menu** (`Ctrl+K`) and **Settings** (`Ctrl+,`).
- **Accessibility** via native Windows UI Automation (`uiautomationcore`).
- **Local-first**: all data stays in `%LOCALAPPDATA%\Vein\vein.db`. The only network requests go to GitHub Releases: a daily check for new versions, which can be disabled in Settings, and the download when you ask to update.

## Project structure

Everything is written in pure Blood (~13,000 lines, 0 lines of C):

```text
vein/
├── main.blood             Entry point and runtime wiring
├── run.blood              Main event loop and background workers
├── package.blood          Package manifest and Win32 FFI symbols
├── core/                  Domain state, launcher logic, Nucleo-compatible fuzzy matcher, text editing
├── storage/               winsqlite3.dll wrapper, schema, migrations and queries
├── ui/                    CPU 2D canvas, dirty-rect blitting, Geist TTF rasterizer (compressed), Lucide icons, UIA
├── capture/               Screen capture overlay, annotations, HDR helper, scrolling stitcher and screen recorder
├── platform/              Win32 bindings, hotkeys, tray, clipboard, app discovery, Windows Search, WinRT OCR
├── assets/                Application icon (vein.png, vein.ico)
├── installer/             Inno Setup script (vein.iss)
├── packaging/msix/        Microsoft Store MSIX manifest (p-otero.EskaisVein)
├── scripts/               Windows build, PE packaging, GUI verification, installer and MSIX scripts
└── .github/workflows/     CI and automated release pipelines
```

## Build

Requires a Windows x86-64 build of [Blood](https://github.com/anomalyco/blood) (`0.0.19+`), Clang/LLVM with `lld-link`, Visual Studio Build Tools (C++), and Python 3 (for the PE post-processing step that sets the GUI subsystem, icon and `VS_VERSION_INFO` until Blood supports them natively).

```powershell
# Run unit tests
blood test

# Build dist\vein.exe (--release --opt s --lto full)
.\scripts\build.ps1

# Verify GUI subsystem
.\scripts\verify-gui-subsystem.ps1 -Exe dist\vein.exe

# Build per-user Inno Setup installer (requires Inno Setup 6)
.\scripts\build-installer.ps1

# Build Microsoft Store MSIX package (requires Windows SDK makeappx.exe)
.\scripts\build-msix.ps1
```

## Status

Vein is built on pre-alpha Blood (`0.0.19`) with experimental Windows support. Expect rough edges as Blood evolves.

## License

[MIT](LICENSE). Geist is licensed under the [SIL Open Font License 1.1](OFL.txt) and Lucide icons under the [ISC License](LUCIDE-LICENSE.txt).
