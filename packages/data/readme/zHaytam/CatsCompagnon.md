# Taskbar Cats

Two pixel-art cats living in a cozy mini room on the Windows 11 taskbar, written in
[Blood](https://github.com/anomalyco/blood).

![A black cat and a gray Nebelung in their room](docs/room.png)

They walk, sit, play with the yarn and sleep in their own beds. Every few minutes they chase
your mouse, running along the room and leaping at it. The window shows day or night from your clock.
The room follows the taskbar: it slides away with auto-hide and hides behind fullscreen apps.

- **Left-click** pets the nearer cat.
- **Right-click** quits.

## Build and run

Needs Windows 11 x86-64, Blood 0.0.19, LLVM, and the Visual Studio Build Tools with a Windows SDK.

```powershell
./build.ps1
./cat.exe
```

Quit the cats before rebuilding: Windows locks a running `cat.exe`.

Run the tests with `blood test`.

## Code

| File | What it does |
|---|---|
| `cat.blood` | What the cats decide to do |
| `room.blood` | The pixel art; every pose is a text drawing |
| `win.blood` | The window and following the taskbar, through Win32 |
| `main.blood` | The loop |
| `build.ps1` | Builds, then marks the program as windowed so no console opens |

Blood is pre-alpha, so newer versions may need changes here.
