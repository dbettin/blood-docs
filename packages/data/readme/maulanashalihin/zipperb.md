<p align="center">
  <img src="brand/bongkar-zipper-diag-v7.png" width="128" alt="Zipper B app icon">
</p>

# Zipper B

**Drop it. Peek inside. Done.**

A macOS archive utility that always shows you what's inside before anything happens to it. Zipper B is preview-first: open an archive, see its contents, then extract — or drop files and folders to pack them into a new archive. A headless CLI with the same engine ships alongside the app, so scripts and AI agents can do the same work without touching the window.

**macOS 11+ · Apple Silicon releases · Built with [Blood](https://github.com/anomalyco/blood) 0.0.25 + [BloodHeroUI](https://github.com/maulanashalihin/BloodHeroUI) · Native engine with bsdtar fallback · GPL-3.0**

| Empty state | Preview before extracting |
|---|---|
| ![Empty state](screenshots/empty-state.png) | ![Archive preview](screenshots/preview.png) |

## Features

- **Preview-first extraction** — double-click, drag, or pick an archive and see its full contents (names + sizes) before anything is written to disk.
- **Drop anything** — dropping an archive opens its preview; dropping files or folders opens the pack (create archive) flow. The **Open archive** button mirrors drag & drop, including selecting folders to zip.
- **Contextual passwords** — a password field appears only when an archive is actually encrypted, is masked with a reveal toggle, and wrong-password feedback sticks to the field instead of shouting in a toast.
- **Safe destinations** — extraction defaults to a sibling folder named after the archive, uniquified (`name`, `name-2`, `name-3`, …) so it never overwrites anything; change it with the native directory picker.
- **Headless CLI companion** — `detect`, `list`, `extract`, and `create` with JSON output and stable exit codes, designed for scripts and AI agents.
- **Follows your system appearance** — light/dark automatically (including live switching), with an env override for terminal launches.
- **Single instance** — opening another archive afterwards (e.g. a second Finder *Open With*) reuses the same window instead of spawning a new one.
- **Zip-slip safe** — absolute paths, `..` traversal, backslash tricks, and drive prefixes in entry names are rejected, and pack inputs skip symlinks.

## Supported formats

| Format | List / Extract | Create | Engine |
|---|---|---|---|
| ZIP | ✔ | ✔ | Native (stored/deflate); encrypted ZIPs fall back to bsdtar |
| TAR | ✔ | — | Native |
| TAR.GZ / TGZ | ✔ | ✔ | Native (tar writer + gzip) |
| GZ (single file) | ✔ | — | Native |
| RAR | ✔ | — | bsdtar (libarchive) fallback |
| 7Z | ✔ | ✔ | bsdtar fallback |

Encrypted ZIPs list their entry names without a password but require one to extract. Encrypted RAR/7Z listings may come back empty until a password is supplied. Everything outside the table (bz2, zstd, split/multi-volume archives) is reported as explicitly unsupported — never a silent failure. The native ZIP reader enforces sanity bounds (archive ≤ 512 MiB, entry ≤ 256 MiB, total inflated ≤ 1 GiB), and native ZIP/TAR.GZ packing rejects selections larger than 512 MiB.

## Install

### Install script (Terminal — fastest)

Apple Silicon Macs can install straight from the Terminal in one paste. The script downloads this release, verifies it against `SHA256SUMS`, installs `Zipper B.app` to `/Applications`, clears quarantine (so Gatekeeper will not block the first launch), and links the `zipperb` CLI into `~/.local/bin`:

```sh
curl -fsSL https://github.com/maulanashalihin/zipperb/releases/download/v0.1.0/install.sh | sh
```

Prefer to read before you run? Download `install.sh` from the [release page](https://github.com/maulanashalihin/zipperb/releases/tag/v0.1.0), inspect it, then run `sh install.sh`. Override the version with `ZIPPERB_VERSION=vX.Y.Z sh install.sh`. The script refuses non-Apple-Silicon machines and any download whose checksum does not match.

### Manual download

Download `ZipperB-0.1.0-macOS-arm64.zip` from the [v0.1.0 release](https://github.com/maulanashalihin/zipperb/releases/tag/v0.1.0), unzip it, and move `Zipper B.app` to `/Applications`. The CLI is inside the bundle at `Contents/MacOS/zipperb` if you want it on your `PATH`. Downloaded copies are quarantined — see the Gatekeeper note below for the one-time step to open them.

### Build from source

Requirements:

- macOS 11 or later
- The [Blood](https://github.com/anomalyco/blood) 0.0.25 toolchain (`blood` on your `PATH`), pinned in `package.blood`
- Possibly `wasm-ld` for Blood's link step (`brew install lld`)
- `bsdtar`/`tar` for RAR/7Z support — both ship with macOS

```sh
git clone https://github.com/maulanashalihin/zipperb.git
cd zipperb

blood build bongkar.main -o bongkar-desktop
blood build bongkar.cli.main -o zipperb   # optional CLI; included in the app bundle when present
./make-app.sh                              # installs ~/Applications/Zipper B.app (or pass an install dir, e.g. ./make-app.sh /Applications)
```

### Make Zipper B the default handler (optional)

After installing, you can right-click any archive in Finder → *Open With → Zipper B*. To set it for every supported type at once with [duti](https://github.com/moretension/duti) (`brew install duti`):

```sh
for uti in public.zip-archive com.rarlab.rar-archive org.7-zip.7-zip-archive public.tar-archive org.gnu.gnu-zip-archive; do
  duti -s com.zipperb.app "$uti" all
done
```

`.tgz` is deliberately not in that list: macOS resolves the extension to a dynamic UTI that `duti` cannot set (error -50), even though the bundle declares `com.zipperb.tgz-archive` and is the default for that UTI. See Known limitations below.

### "Zipper B can't be opened" — Gatekeeper note

Downloads are currently **ad-hoc signed** (no paid Apple Developer ID yet), so the first time you open a downloaded copy macOS will refuse with a warning that Apple cannot check it for malware. Apps you build yourself from the steps above are not quarantined and open normally. (The install script above removes quarantine for you.)

To open a downloaded build, do one of these:

- Open **System Settings → Privacy & Security**, scroll to the Zipper B message, and click **Open Anyway** (then confirm the follow-up dialog), or
- Remove the quarantine attribute from Terminal:

  ```sh
  xattr -dr com.apple.quarantine "/Applications/Zipper B.app"
  open -a "Zipper B"
  ```

Only bypass Gatekeeper for builds you trust — ideally ones you downloaded from this repository's releases or built from a tagged source revision. A Developer ID signature plus notarization (Apple Developer Program) would remove this friction entirely; that step is intentionally not taken yet.

## GUI usage

1. **Open an archive** — double-click it (once Zipper B is the default handler), drag it onto the window, or click **Open archive**.
2. **Peek inside** — the contents list shows every entry with its size. Encrypted archives reveal a password field only when one is actually needed.
3. **Extract** — press **Extract** to unpack into the suggested folder next to the archive (or **Change…** to pick another destination). Existing folders are never overwritten; a `-2`, `-3`, … suffix is added instead.
4. **Create an archive** — drag files/a folder onto the window, or click **Open archive** and select them. Name the archive, pick ZIP, TAR.GZ, or 7Z, and press **Create**. A *Reveal* button takes you to the result in Finder.

## CLI usage

The same engine is available headless — handy for scripts, automation, and AI agents that should inspect and unpack archives without driving the GUI:

```sh
zipperb detect sample.zip
# {"ok":true,"code":0,"path":"sample.zip","format":"zip","encrypted":false}

zipperb list sample.rar
# {"ok":true,"code":0,"path":"sample.rar","format":"rar","encrypted":false,"entries":[{"name":"test.txt","size":null}]}

ZIPPERB_PASSWORD=secretpw zipperb extract encrypted.zip --dest ./out
zipperb create backup.zip ./photos ./documents --format zip
```

| Command | Description |
|---|---|
| `zipperb detect <path>` | Report format (`zip`, `tar`, `tar.gz`, `gz`, `rar`, `7z`, `unknown`) and whether a ZIP is encrypted |
| `zipperb list <path> [--password-env NAME]` | JSON listing of entries (`name`, `size`; `null` when sizes are unknown, e.g. bsdtar listings) |
| `zipperb extract <path> [--dest DIR] [--password-env NAME]` | Extract to `--dest`, or to the same uniquified sibling folder the GUI uses |
| `zipperb create <output> <input...> [--format zip\|tar.gz\|7z] [--force]` | Create an archive from files/folders; refuses to overwrite without `--force` (`tgz` is accepted as an alias for `tar.gz`) |

Rules of the CLI:

- Exactly one JSON object on stdout per invocation (`{"ok":true,...}` or `{"ok":false,"code":N,"error":"..."}`); `--help` prints human-readable usage instead.
- **Exit codes:** `0` ok · `1` error/usage · `2` unsupported format · `3` password required or wrong · `4` unsafe entry path (zip-slip rejected, nothing written).
- **Passwords are read from the environment only** — never from argv, where they would leak into process lists and shell history. Resolution order: the variable named by `--password-env` (if given), then `ZIPPERB_PASSWORD`, then the legacy `BONGKAR_PASSWORD` fallback.
- Entry sizes in listings can be `null` when the underlying lister (bsdtar) does not report them.

The CLI binary is built from `cli.blood` and, when present at bundle time, is installed inside the app at `Contents/MacOS/zipperb`.

## Safety model

- Entry paths are normalized and rejected if absolute, containing `..`, backslashes, or drive prefixes (classic zip-slip) — validation happens before anything is written.
- Packing skips symlinks and non-regular files, refuses duplicate entry names, and (for native ZIP/TAR.GZ) selections over 512 MiB.
- Extraction destinations are uniquified — pre-existing files and folders are never overwritten.
- The GUI and CLI share one engine, so safety behavior is identical in both.

## Development

```sh
# GUI app (dev binary)
blood build bongkar.main -o bongkar-desktop

# Headless CLI
blood build bongkar.cli.main -o zipperb

# Headless verification suite (run from the repo root; fixtures live in testdata/)
blood build bongkar.selftest.main -o bongkar-selftest
./bongkar-selftest   # exits 0 only if every check passes
```

The selftest writes extracted outputs into `testdata/`; those paths are git-ignored and regenerated each run. Clean them before the next build (`git clean -fdX testdata` removes only ignored files — tracked fixtures are untouched), because the Blood 0.0.25 loader rejects the symlink the tar fixture extracts inside the package.

Environment variables (terminal launches): `ZIPPERB_OPEN=<path>` seeds the GUI with a file/folder on startup, `ZIPPERB_THEME=dark|light` locks the appearance, `ZIPPERB_PASSWORD` supplies archive passwords to the CLI. The legacy `BONGKAR_*` spellings still work as fallbacks.

### Project layout

| Path | What it is |
|---|---|
| `main.blood` | The GUI: model, update, custom controls, custom runner loop |
| `engine.blood` | Shared engine: detection, listing, extraction, creation (native + bsdtar fallback) |
| `cli.blood` | Headless CLI entry point (`bongkar.cli`) |
| `selftest.blood` | Headless verification program over `testdata/` fixtures |
| `drop.blood` + `drop_mac.m` | ObjC FFI shim: drag & drop destination, open panels, AppleEvent/default-handler plumbing, system-appearance probe |
| `make-app.sh` | Builds `Zipper B.app` (default `~/Applications`; Info.plist document types, icon, ad-hoc codesign, Launch Services registration) |
| `install.sh` | Terminal installer for published releases: download, SHA-256 verify, install to `/Applications`, dequarantine, link CLI |
| `screenshots/` | README screenshots, captured from the running bundle |
| `brand/` | Final app icon (`bongkar-zipper-diag-v7.png`/`.svg`) and the Bediz scripts that draw it |
| `testdata/` | Fixtures: sample archives in every supported format, an encrypted ZIP (password `secretpw`), and an `evil.zip` zip-slip case |

## Known limitations

- **Apple Silicon only** for published downloads; the installer refuses Intel Macs. (Nothing in the app itself needs the CPU — there is simply no Intel build published.)
- **Ad-hoc signed builds** — see the Gatekeeper note under Install.
- **`.tgz` default handler** — macOS resolves `.tgz` to a dynamic UTI that `duti` cannot set (error -50), so `.tgz` files may keep opening in the previous default handler even though the bundle declares `com.zipperb.tgz-archive`. Use *Open With → Zipper B* for those files.
- **Hover cursor** — the pointer does not change over buttons on hover; a Blood framework limitation, not an app bug.
- **Unsupported formats** (bz2, zstd, split/multi-volume) fail explicitly with an "unsupported" error rather than a partial extraction.

## About the name

Zipper B was formerly called **Bongkar** — Indonesian for "to unpack / take apart" — which is still the folder this code lives in and the source of the letter B. The app icon is a cropped macro of a half-open zipper, drawn from code with Bediz (`brand/logo-v7.mjs`).

## License

Copyright © 2026 Maulana Shalihin.

Zipper B is free software: you can redistribute it and/or modify it under the terms of the **GNU General Public License v3.0** as published by the Free Software Foundation — see the [LICENSE](LICENSE) file in this repository. Zipper B is distributed in the hope that it will be useful, but **without any warranty**; see the license text for details.

Third-party components keep their own licenses: the [Blood](https://github.com/anomalyco/blood) toolchain/framework is MIT, and the UI layer is the [BloodHeroUI fork](https://github.com/maulanashalihin/BloodHeroUI) (Apache-2.0, pinned in `package.blood`). RAR/7Z support calls the system `bsdtar` (libarchive) at runtime; it is not bundled.
