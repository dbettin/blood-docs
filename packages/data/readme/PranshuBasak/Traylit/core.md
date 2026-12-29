# Traylit

[![Verified on Blood 0.0.25](https://awesome-blood.pages.dev/badges/PranshuBasak/Traylit.svg)](https://awesome-blood.pages.dev/projects/PranshuBasak/Traylit)
[![Listed on BloodBank](https://bank.bloodpkgs.org/badge.svg)](https://bank.bloodpkgs.org/?q=traylit)

[![Traylit on Product Hunt](https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1384097&theme=light)](https://www.producthunt.com/products/traylit)
[![Traylit on BloodBank](https://bank.bloodpkgs.org/badge/apps/traylit.svg)](https://bank.bloodpkgs.org/)

A Windows tray app with many small tools, 60 of 103 so far.
[traylit.pranshubasak.site](https://traylit.pranshubasak.site)

**Inspired by and rewritten from [QUANT](https://github.com/noqter/QUANT) by
[noqter](https://github.com/noqter) and its contributors.** The idea, the tools and the look are theirs.

## Why it exists

[Blood](https://github.com/anomalyco/blood) is a brand-new language, and it was making waves. I wanted
to know how it holds up in a real app, so I rebuilt one I like in it and measured the result:

| | Traylit 0.1.0 preview |
|---|---|
| From the click to the window | 0.3 s |
| Processor while it waits | under 0.2 % of one core |
| Memory | 86 to 97 MB |
| The program | 5.5 MB |

Measured on one Windows 11 PC in December 2026.

Blood is pre-alpha and changes often, so the version is pinned in `workspace.blood`.

## Working tools

| Group | Tools |
|---|---|
| Text | Word count, Letter case, Clean lines, JSON formatter, Base64, URL encoding |
| Utilities | Password maker, UUID generator, Color picker, Unix time, Data size, Percentages, Symbol library |
| Time | Random picker, Stopwatch, Countdown |
| Color | Color contrast, Color shades, Gradient maker, Color Finder, Photo palette, Image info |
| Images | Crop, effects, blur, JPEG size, pixelate, sharpen, avatar, border, rotate, convert and resize an image, Remove background, QR code |
| Video | Video speed, Frame rate, Video size, Rotate video, Video crop, Loop video, Convert to MP4, Video frame, Video to GIF, Mute video, Compress video, Fit, Reframe |
| Audio | Normalize audio, Reduce noise, Mono audio, Audio speed, Bass boost, Fade in, Shorten pauses, Audio volume, Extract audio, Voice Split |
| Files | Mega Converter (34 formats), Documents & PDF |

The video and audio tools need [ffmpeg](https://ffmpeg.org): a `tools\` folder beside
`Traylit.exe` holding `ffmpeg.exe` and `ffprobe.exe` is used if there is one, else they are looked
for on `PATH`.

The **Library** page has the results: small pictures, search, order, rename, copy, export and the
Recycle Bin. Pictures open in the app, everything else in your usual program.

What else some tools need:

- Remove background and Voice Split use the ONNX Runtime of Windows (`System32\onnxruntime.dll`); a
  newer `onnxruntime.dll` in `tools\` goes before it.
- Voice Split downloads the Spleeter models (49 MB) from GitHub the first time, checks them, and
  keeps them in `%APPDATA%\Traylit\Models`. Nothing else goes online.
- Word, Excel and PowerPoint files become PDF through [LibreOffice](https://www.libreoffice.org), and
  PDFs get smaller through [Ghostscript](https://ghostscript.com), if you have them installed.
- Text in PDFs is read with the languages that Windows has for it (Settings > Time & language).

## Set up

Windows 10 or 11 (x64). From the project folder:

```bat
powershell -ExecutionPolicy Bypass -File tools\setup.ps1
```

It checks for Blood, LLVM, the MSVC build tools and git, and prints the install command for anything
missing. Then it downloads the Windows SDK and the U-2-Net model for Remove background into
`.toolchain`, and the QUANT source, which serves as the specification, into `.reference`. The script itself needs no administrator rights; installing
LLVM and the Build Tools does. It is safe to run again. `-ExecutionPolicy Bypass` is there because a
Windows PC does not run scripts by default.

## Build and run

```bat
tools\build.cmd
out\Traylit.exe
```

This makes a release build, `out\Traylit.exe`, with its `assets\` and `models\` folders beside it.
They belong together.

Closing the window hides it to the tray. The tray icon, a second start and Ctrl+Alt+F11 bring it
back; Quit is in the tray menu. A countdown that ends while the window is hidden or minimized is
told by a Windows notification without a sound; a click on it shows the window.

Settings are kept in `%APPDATA%\Traylit`. On the first start they are taken over from QUANT's
`%APPDATA%\QUANT`, which is only read. With no saved language, Traylit is in Czech on a Windows
shown in Czech or Slovak, and in English on any other. Results go to `Downloads\Traylit` unless the
settings name another folder, and never replace a file. A folder chosen in QUANT is kept; QUANT's
usual `Downloads\QUANT` is not.

## Known limits

- A crash during a job ends the app at once, and can leave a `.traylit-<number>` folder with an
  unfinished file in the output folder. A start removes such folders once they are a day old.
- Pictures can have up to 67 megapixels, the limit of Blood's `image` package.
- Controls scrolled out of view cannot be reached with the Tab key (Blood 0.0.23).
- ffmpeg installed while Traylit runs, with `winget install Gyan.FFmpeg`, is found only after
  Traylit is quit from the tray and started again.

## Test

```bat
tools\b.cmd blood test core
tools\b.cmd blood test pictures
tools\b.cmd blood test vision
tools\b.cmd blood test engine
tools\b.cmd blood test host
tools\b.cmd blood test app
```

`tools\b.cmd` runs a command with the compiler and SDK paths set, so run every `blood` command
through it. The `engine` and `app` tests run the ffmpeg on `PATH`.

## License

MIT, see `LICENSE`. `vision/native/onnxruntime_c_api.h` is from Microsoft's ONNX Runtime, also MIT,
see `vision/native/LICENSE-onnxruntime`.

## Website and release

The website is in [`site/`](site), a Next.js page that takes its tool list and pictures from the app:
`npm run sync-app`, `npm run dev`, `npm run check`, `npm run e2e`.

Supabase keeps the visits and the app's zip. [`site/supabase/migrations`](site/supabase/migrations) makes
the tables, the reports and the public bucket `releases`: `npx supabase login`, `npx supabase link`, then
`npx supabase db push`. The build needs `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (never a secret key). Without the two, nothing is counted, and the
privacy page says so. The browser sends its hits straight to Supabase, so the site stays plain files. Before
"Accept all" a hit holds only what happened and on which page. `metrics_daily` and the other `metrics_` views
are the reports.

A new version of the app goes out with `npm run publish:app -- <version> "What is new"`, once
`tools\package.ps1`, `tools\installer.ps1` and `tools\installer_test.ps1` have made and tested it.

The launch film is a web page too, in [`video/`](video): `bash video/make.sh` renders it, with music made by
`music.py`. Its fonts, Schibsted Grotesk and Martian Mono, are under the SIL Open Font License 1.1.
`tools\installer.ps1 <version>` makes the setup from the same files, with NSIS. `tools\package.ps1 <version>` makes the zip of a release. It puts Microsoft's own `onnxruntime.dll` in it,
as the one in an older Windows is too old for Remove background and Voice Split. Put that file with its
`LICENSE` and `ThirdPartyNotices.txt` into `.toolchain\onnxruntime` first; they are in the `onnxruntime`
package of Python, 1.23.2.
