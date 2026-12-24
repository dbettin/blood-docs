# blood-transfusion

Build [Blood](https://github.com/anomalyco/blood) programs for Windows and macOS from Linux, without Visual Studio or Xcode.

```sh
export BLOOD_CC=blood-transfusion
blood build --target windows-x64 -o hello.exe
blood build --target macos-arm64 -o hello-mac
blood build --target linux-arm64 -o hello-arm
```

Blood can already compile for these systems. The last step, linking, is what fails, because it needs each system's own libraries. [Zig](https://ziglang.org) comes with what's needed, so this program sits between the two: Clang still compiles, and Zig does the final link. [cargo-zigbuild](https://github.com/rust-cross/cargo-zigbuild) does the same for Rust.

> [!WARNING]
> This is an experiment, tested only with Blood 0.0.19 and Zig 0.17.1. Blood is pre-alpha, so any release can break it.

## Install

You need Linux x86-64, Blood, Clang 16 or newer, and Zig 0.17.1 as `zig` on your `PATH`.

```sh
git clone https://github.com/Onik97/blood-transfusion
cd blood-transfusion
blood build -o ~/.local/bin/blood-transfusion
```

Run that before you set `BLOOD_CC`, and check that `~/.local/bin` is on your `PATH`. If your Clang has a version in its name, set `BLOOD_TRANSFUSION_CLANG=clang-18`.

`BLOOD_CC` applies to every build, so unset it to build for your own computer.

## What works

CI builds two programs on Linux, then runs them on a real machine for each target: the `blood new` starter, and `bgrep`, a search tool from Blood's repository.

| Target | Runs on | Built for |
|---|---|---|
| `windows-x64` | Windows Server 2025 | Windows 10 and newer, no Visual C++ Redistributable |
| `macos-arm64` | macOS 15 | macOS 15 and newer |
| `linux-arm64` | Ubuntu 24.04 | glibc 2.27 and newer |

## Limits

- **Packages with C or Objective-C code are untested.** That includes Blood's `ui` package, which needs Apple's or Microsoft's headers.
- **macOS programs are not notarized.** To give one to other people, sign and notarize it with your Apple developer account.
- **Windows programs use Zig's MinGW startup code, not Microsoft's.** Libraries built for Visual Studio might not link.
- **Link-time optimization is off.** Blood turns it on only when the compiler's name looks like Clang.

## How it works

Blood runs the program named in `BLOOD_CC` as its C compiler. [`main.blood`](main.blood) looks at each call:

1. Compiling goes to Clang unchanged.
2. Blood's question about how Clang would link (`-###`) is refused, so Blood asks this program to link.
3. Linking goes to `zig cc` with the matching Zig target. Flags Zig refuses and Microsoft's library names are left out. A flag it doesn't know is passed on, so Zig reports it.

Windows links also get a one-line C file that defines `_fltused`, a symbol Microsoft's startup code normally provides.

## Develop

```sh
blood test
blood check && blood lint
```

## License

[MIT](LICENSE)
