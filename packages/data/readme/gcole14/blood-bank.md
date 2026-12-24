# Blood Bank

An app manager for programs written in [Blood](https://blood-lang.org). Paste a GitHub link, see
what the program may touch, then build it and open it. Blood Bank is written in Blood too.

![The library, with one app picked](assets/screens/library.png)

## Get it

Download it from the [latest release](https://github.com/gcole14/blood-bank/releases/latest), unpack it
somewhere of your own, and open it:

| system | file |
| --- | --- |
| Windows 10 or 11, x64 | `windows-x64.zip` |
| Linux, x64 | `linux-x86_64.tar.gz`, for Ubuntu 24.04 or something as new |
| macOS 15, Apple Silicon | `macos-arm64.zip` |

It isn't signed with a paid certificate, so your system warns you the first time. On Windows, choose
*More info*, then *Run anyway*. On a Mac, move it to Applications, try to open it once, then allow it in
System Settings under Privacy & Security.

**It says what's missing.** When it starts, Blood Bank looks for Blood, Clang, git and, on Windows, Visual
Studio's C++ tools. A panel lists whatever has to be installed or updated, with a button that does it. The
button runs Blood's own installer, `winget`, your Linux package manager or Apple's developer tools
installer. Nothing is installed until you press it.

**It updates itself.** It asks GitHub for a newer release when it starts and every six hours. *Update and
restart* downloads it, compares its SHA-256 with the one in the release, starts it once to see that it
runs, and only then replaces the old one. If any of that fails, you keep the version you have.

Two limits come from Blood 0.0.22 itself:

- **Linux** can't build other people's *window* programs yet
  ([issue 229](https://github.com/anomalyco/blood/issues/229)). Terminal programs work. `build.sh` gets
  around it for Blood Bank by building inside a copy of Blood's source.
- **Windows** can't download the other Blood versions that some projects ask for.

## What it does

- **Library** has the projects you added. Each program in one can be built, opened, stopped, updated
  and removed. A repository with several programs lists them all.
- **Discover** searches GitHub for repositories tagged `blood-lang`.
- **Tools** is where Blood Bank's own tools will go. There are none yet.

Adding a project only downloads it. Nothing is compiled until you press *build*, and nothing runs
until you press *open*. The red labels come from the `caps` in the project's `package.blood`, which
Blood enforces when it compiles. A project without `caps` has no limits, and C code can't be limited,
so Blood Bank says so in both cases.

Your library is one folder per project, with its source, what was built from it and the last log:

| system | folder |
| --- | --- |
| Windows | `%LOCALAPPDATA%\Blood Bank` |
| Linux | `~/.local/share/blood-bank` |
| macOS | `~/Library/Application Support/Blood Bank` |

Set `BLOOD_BANK_HOME` to keep it somewhere else.

## Work on it

You need [Blood](https://github.com/anomalyco/blood#get-started) 0.0.22, git, and what Blood needs to
build windows on your system:

| system | needs |
| --- | --- |
| Windows | LLVM 16 or newer, and Visual Studio Build Tools with the C++ workload |
| Linux | Clang 19, patchelf, a Vulkan driver, [wgpu-native](https://github.com/gfx-rs/wgpu-native/releases) 29 in `/usr/local`, and the development packages listed in [`build.yml`](.github/workflows/build.yml) |
| macOS | Xcode Command Line Tools 16.3 or newer |

```sh
git clone https://github.com/gcole14/blood-bank
cd blood-bank
./build.sh --install       # Linux and macOS
.\build.ps1 -Install       # Windows
```

```sh
./build.sh --test       # the tests                              (.\build.ps1 -Test)
./build.sh --shots      # every screen as a PNG in target/shots  (.\build.ps1 -Shots)
```

| file | what's in it |
| --- | --- |
| `model.blood` | the state, and `on`, which changes it |
| `view.blood`, `theme.blood`, `art.blood` | the window, its look, and its pictures |
| `engine.blood` | runs `git`, `blood` and `curl` without holding up the window |
| `library.blood` | what's on disk |
| `setup.blood`, `installing.blood` | what has to be installed, and installing it |
| `renew.blood`, `renewing.blood` | Blood Bank's own updates |
| `platform.blood` | everything that differs between Windows, Linux and macOS |
| `repo.blood`, `manifest.blood`, `github.blood` | read links, `package.blood` files and search results |

To add a tool, start at `tools` in `view.blood`.

To release a version, change it in `package.blood` and `renew.blood`, write what's new in `RELEASE.md`, and
push a tag such as `v0.2.0`. GitHub builds all three systems and publishes them together, and copies that
are already out there offer to update.

The fonts are [Anton](https://github.com/googlefonts/AntonFont) and OpenMono, both under the SIL Open
Font License. The licenses are next to them in `assets/fonts`. OpenMono's line gap is folded into its
line height here, because Blood 0.0.22 cuts off the last line of a paragraph on a Mac otherwise.
