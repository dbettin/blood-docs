# XM2we for macOS and Linux

**A native mouse utility written in [BLOOD](https://github.com/anomalyco/blood).** Check the battery from the menu bar or system tray, tune the sensor, and change button assignments on an Endgame Gear XM2we through its 2.4 GHz receiver.

[Download the latest release](https://github.com/okms/xm2we-linux/releases/latest) · [Installation](#installation) · [Build from source](#build-from-source) · [HID protocol](PROTOCOL.md)

![CPI settings on macOS showing a live mouse at 1600 CPI, 500 Hz and 3 ms debounce](docs/screenshots/cpi.png)

## Why BLOOD?

This project started as a Python battery reader for Linux. The goal was to bring the useful parts of the Windows configuration software to both desktops, with one implementation of the mouse protocol. BLOOD now handles HID reports, profile decoding, backups, editing, validation, rendering and the command line. The editor uses BLOOD UI and the BLOOD image package. There is no Python runtime or SDL dependency.

The [platform adapters](platform) call AppKit on macOS and GTK/AppIndicator on Linux through BLOOD's foreign function interface. HIDAPI provides device access. BLOOD UI uses Metal on macOS and wgpu-native with Vulkan on Linux.

## What you can do

- **Check the mouse.** Open the Endgame Gear icon for battery, charging state, polling rate, active CPI and debounce. A sleeping mouse can leave the receiver reporting a last-known battery estimate.
- **Tune the sensor.** Edit four stored CPI values in steps of 50 from 50 to 10,000. Each slider sets both axes. Choose 125, 250, 500 or 1000 Hz, 2–12 ms debounce, or 1 or 2 mm lift-off distance.
- **Follow the hardware button.** The bottom button cycles polling rate. The CPI tab checks every second and the tray every two seconds while connected. The full menu refreshes every 30 seconds. Failed reads back off.
- **Remap standard buttons.** Select a numbered target or a row. Standard mouse actions on buttons 2–5 can be reassigned. Primary click and the polling switch are protected.
- **Inspect a backup offline.** The CLI decodes saved profiles without opening the receiver. The editor also has an offline preview.

![BLOOD key editor showing the six numbered controls and button assignments](docs/screenshots/keys.png)

### Saving settings

Choose **Configuration…**, make an edit, then select **Apply** and **Confirm**. The app checks the affected records against the mouse, writes a backup under `~/XM2we Backups`, and reads each record back after writing. **Revert** discards pending edits. It cannot undo an applied change. A failed multi-record write can leave a partial update.

Slot 1 CPI changes have been verified on hardware. Other writes are experimental. Only enabled stages affect the device. Keep the mouse awake and use **Refresh** if the editor shows preview mode. The app does not flash firmware, edit macros or restore backups automatically.

## Installation

Download the archive for your platform and `SHA256SUMS` from [Releases](https://github.com/okms/xm2we-linux/releases). The artwork is included.

### macOS · Apple Silicon

The app targets macOS 15 or later and was tested on macOS 27.2.1. Unzip the archive, move **XM2we.app** to Applications and open it. Look for the monochrome Endgame Gear logo in the menu bar. The app is Developer ID signed. This release has not been notarized, so Gatekeeper may block the first launch.

If prompted, allow XM2we under **System Settings → Privacy & Security → Input Monitoring** and relaunch. The app opens the mouse nonexclusively.

### Linux · x86-64

The prebuilt archive targets modern x86-64 Linux with glibc 2.38 or later and a Vulkan driver. It includes wgpu-native. Keep the extracted directories next to the executable. Use a desktop with a StatusNotifierItem host or an AppIndicator extension.

On Arch Linux install the runtime dependencies and your GPU's Vulkan driver. From the extracted folder, install the device rule once, reload udev, then reconnect the receiver.

```sh
sudo pacman -S hidapi gtk3 libayatana-appindicator vulkan-icd-loader fontconfig freetype2 harfbuzz wayland libxkbcommon libxcb dbus ttf-dejavu
sudo install -m644 udev/70-xm2we.rules /etc/udev/rules.d/
sudo udevadm control --reload-rules
```

Run `./xm2we` as your desktop user. If your panel lacks a tray, run `./xm2we settings` directly. [Linux screenshot in offline preview](docs/screenshots/linux-cpi.png)

## Command line

Use `./xm2we` from the Linux archive, `build/xm2we` from a source build, or `/Applications/XM2we.app/Contents/MacOS/xm2we` on macOS.

| Argument | Action |
| --- | --- |
| `menu` (default) | Run the menu bar or tray utility |
| `menu --once` | Print one desktop status snapshot to stderr |
| `settings` | Open or focus the editor |
| `settings --cpi` | Start a new editor on the CPI tab |
| `battery` / `watch` | Read once or every 30 seconds |
| `config` | Print the mouse profile |
| `backup FILE` | Save the 320-byte EEPROM selection in hex |
| `inspect FILE` | Decode a CLI backup or an editor backup offline |
| `raw` | Print raw link, battery and profile replies |
| `measure` | Count one stroke and compare it with the selected CPI |

## Build from source

Use BLOOD 0.0.19 with its matching standard library, Make and Clang with C23 support. Put `blood` on PATH or pass `BLOOD=/absolute/path/to/blood` to Make. The build fetches the locked BLOOD dependencies. The Windows installer is unnecessary.

**Linux** requires the packages above plus the corresponding development headers, Clang, lld, curl, unzip and patchelf. The first command fetches and verifies wgpu-native v29 for x86-64. Skip it if you have a compatible system installation.

```sh
make wgpu
make check test all
build/xm2we settings
```

**macOS** requires Apple Silicon and Xcode Command Line Tools. For a local build, install HIDAPI with Homebrew.

```sh
brew install hidapi
make check test app
open build/XM2we.app
```

For a self-contained Mac app, use a fresh build directory and `make HIDAPI_SRC=/path/to/hidapi-0.16.0 check test app`. This links HIDAPI statically and ad-hoc signs the local bundle. Run `make linux-archive` with the local wgpu library for a Linux archive.

## Under the hood

- [Mac performance measurements](docs/performance.md) cover a 30-minute idle run and a separate test of 120 receiver reads.
- [Architecture and validation](docs/architecture.md) covers the editor, event loop, write safeguards and packaging.
- [Protocol](PROTOCOL.md) and [profile decoding](docs/protocol-research.md) explain the 17-byte HID reports and what was verified on hardware.
- [Windows UI research](docs/windows.md) and [asset catalog](docs/assets.md) document how the two screens were reconstructed.
- [Legacy CLI](legacy/xm2we) and [research scripts](probe/README.md) preserve the early Linux work. Some research tools can write directly to EEPROM.

## License

Independent project. The source code is [MIT licensed](LICENSE). Endgame Gear artwork and trademarks are covered separately in the [artwork notice](assets/NOTICE.md). See [third-party licenses](licenses).
