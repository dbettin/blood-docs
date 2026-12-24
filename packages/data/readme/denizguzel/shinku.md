<div align="center">

# Shinku 真紅

**See what fills your disk. Red is what your tools can build or download again.**

![Shinku showing a sample workspace, with build output and caches in red](docs/shinku.png)

</div>

*Shinku* (真紅) is Japanese for deep crimson. It sounds almost like *shinkū* (真空), vacuum.

Shinku is a native disk explorer for Windows, macOS and Linux. It draws your disk as a map while it scans: the larger the tile, the more space the folder uses. It is written in [Blood](https://github.com/anomalyco/blood) and drawn with Direct3D 12, Metal or Vulkan. A first test read 1.1 million files on an NVMe drive in 13 seconds.

## What it finds

| Category | Examples |
|---|---|
| Builds | Rust target folders under any name, `.next`, `.turbo`, Gradle, Maven, CMake, Flutter |
| Dependencies | `node_modules`, Python environments, npm, pnpm, Bun, Cargo, NuGet |
| Downloads | Hugging Face, Ollama and LM Studio models |
| App caches | Browser and Electron caches, `.cache`, folders with a `CACHEDIR.TAG` |
| Git worktrees | Linked worktrees, with local changes and pull request state |

Select **App caches** to see them grouped by app, such as Chrome, Steam or VS Code, and pick one to show only its folders. A folder in `.cache` that holds Rust sources is never offered as a whole, only the build output in it.

Search by path, category or app, filter by size and age, and select **Matches only** to redraw the map with the results. **Show in File Explorer** shows the folder you picked. **Open** (Ctrl+O) and **Copy Path** (Ctrl+Shift+C) work on the picked or current folder. When some folders could not be read, click the notice at the bottom to list them.

**Shinku never deletes anything on Windows.** On macOS and Linux it can move the folders you select to the Trash, after you confirm. It recognizes folders by their names and the files next to them, so check a folder before you remove it. Sizes are the space used on disk: a hard-linked file counts once, and sparse or compressed files count what they occupy. On network shares and WSL paths, a total can still be larger than the space you get back.

## Install

Get the package for your system from the [latest release](https://github.com/denizguzel/shinku/releases/latest):

| System | Install | Run without installing |
|---|---|---|
| Windows 10 or 11, x64 | `Shinku-<version>-windows-x64-setup.exe` | `Shinku-<version>-windows-x64-portable.zip` |
| macOS 15 or later, Apple silicon | `Shinku-<version>-macos-arm64.dmg` | |
| Linux, x86-64 | `shinku_<version>_amd64.deb` | `Shinku-<version>-linux-x86_64.AppImage` |

`SHA256SUMS` in the same release has the hash of every file.

- **Windows:** the installer needs no administrator. The files are not signed, so SmartScreen can ask before the first start.
- **macOS:** drag Shinku to Applications. It is not notarized, so macOS blocks the first start: open **System Settings > Privacy & Security** and select **Open Anyway**.
- **Linux:** you need Wayland or X11, a Vulkan driver, and Ubuntu 24.04, Debian 13 or something as new. Install the package with `sudo apt install ./shinku_*_amd64.deb`, or make the AppImage executable and run it.

On Windows and Linux, the processor must support x86-64-v3 (Intel Haswell, AMD Zen or newer).

### Updates

Shinku asks GitHub for a newer release when it starts and every 12 hours. When there is one, **Update to** appears at the top. It downloads the new version, checks it against `SHA256SUMS` and puts it in place of the old one. **Restart to update** then starts it on the same folder. Nothing is downloaded before you click.

The `.deb` belongs to the package manager, so there the button opens the release page. It does the same when Shinku cannot write to its own folder.

### Command line

```sh
shinku                    # your user folder on Windows, the whole disk elsewhere
shinku ~/projects         # one folder
shinku / --time           # print a summary, without a window
shinku / --json           # print every cleanup item as JSON
shinku --version          # print the version
```

On Windows, use `Shinku.exe` with paths like `"D:\Projects"`. You can also drop a folder on it.

## Build

You need [Blood](https://github.com/anomalyco/blood#get-started) 0.0.22 on every system.

### Windows

Build the Windows app from WSL, with:

- Clang and LLD: `sudo apt install clang lld`
- [Visual Studio Build Tools](https://visualstudio.microsoft.com/downloads/#build-tools-for-visual-studio-2022) on Windows, with **Desktop development with C++**

```sh
git clone https://github.com/denizguzel/shinku.git
cd shinku
tools/build-windows.sh        # writes dist/Shinku.exe
```

The script finds the Visual C++ tools and the Windows SDK under `/mnt/c`. Set `VCTOOLS` or `WINSDK` if yours are somewhere else. It also needs `python3`, which adds the icon and version to the exe. `tools/icon.py` draws `assets/shinku.ico`.

### Linux

The app needs Clang 19 or newer and the headers of the desktop libraries. The script prints the compiler to use, and gets wgpu-native for it:

```sh
sudo apt install clang lld libwayland-dev libxkbcommon-dev libxcb1-dev libxcb-randr0-dev libxcb-render0-dev libfreetype-dev libharfbuzz-dev libfontconfig-dev
BLOOD_CC=$(tools/headless-cc.sh desktop) blood build shinku.main --release -o shinku
```

Without `desktop`, the build needs only Clang and can scan with `--time` and `--json`. That is enough to look inside a WSL disk, which is one large `.vhdx` file from Windows.

### macOS

With Xcode 16 or newer on Apple silicon:

```sh
blood build shinku.main --release -o shinku
```

## Develop

```sh
export BLOOD_CC=$(tools/headless-cc.sh)   # only if Wayland or X11 headers are installed
blood test
blood check
blood lint
```

`tools/test-windows.ps1` tests a built `Shinku.exe`: scans, categories, an offscreen frame and the window. Run it from a Windows folder outside `AppData`. `tools/test-unix.sh` does the same for a build on Linux or macOS. `tools/test-update.sh` and `tools/test-update.ps1` let a package update itself to a made-up release. On every push, CI builds the packages for all three systems and runs these tests on them.

| File | What it does |
|---|---|
| `main.blood` | Entry point, window loop, desktop actions |
| `scan.blood`, `windows.blood` | Parallel folder scan |
| `disk.blood`, `bloat.blood` | The folder tree and the cleanup rules |
| `apps.blood` | App names for caches |
| `map.blood`, `look.blood`, `app.blood` | Map layout, drawing and app state |
| `worktrees.blood` | Git worktree checks |
| `liquid.blood`, `flow.blood` | Liquid effects and the 3D view. They need Metal, so Windows shows flat tiles |
| `report.blood` | `--time` and `--json`, the output without a window |
| `update.blood` | The version, and updates from the GitHub releases |
| `shots.blood` | `--render`, which writes frames without a window |

### Release

```sh
tools/release.sh 0.2.0
```

This sets the version in `update.blood`, commits it, tags it and pushes. CI then builds and tests the packages again and publishes them with the commits since the last release. macOS has its own workflow (`macos.yml`), because its runners are often short: the disk image joins the release when it is ready, and `macos-retry.yml` reruns a job that no runner took. The scripts and the installer are in `packaging/`.

## Credits

Shinku is based on [Leech](https://github.com/cyriltovena/leech) by Cyril Tovena. [MIT license](LICENSE).
