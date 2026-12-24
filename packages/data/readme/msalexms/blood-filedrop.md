# blood-filedrop

**Files dropped on a window from the Windows Explorer, for [Blood](https://github.com/anomalyco/blood) programs.** For a window made by a toolkit that doesn't tell about them, such as Blood's own `ui`: all it needs is the window's `HWND`.

```blood
namespace viewer

/// Call it on each turn of the window's loop.
fn look(window: u64) needs { filedrop.DropSys, std.sys.Stdio } {
    if filedrop.take(window) is .Some(drop) {
        for path in drop.paths {
            std.io.println("$path at ${drop.x}, ${drop.y}")
        }
    }
}

pub fn start(window: u64) -> bool needs { filedrop.DropSys } {
    filedrop.accept(window)
}
```

## Install

Requires Blood 0.0.19. Add to your `package.blood`:

```blood
deps: [
    Dep {
        name: "filedrop",
        source: .Git { url: "https://github.com/msalexms/blood-filedrop", tag: "v0.1.0" },
        allow_ffi: true,
        allow_callbacks: ["blood_filedrop_proc"],
    },
]
```

Then `blood pkg lock`. Provide `filedrop.DropSys` in `main`.

## Use

| Function | Does |
| --- | --- |
| `accept(window)` | Lets files be dropped on `window`. False when Windows refuses. Calling it again changes nothing |
| `take(window)` | The drop that is waiting, once: its `paths`, and where in the window, in pixels |
| `refuse(window)` | Goes back to how it was |

All three must run on the thread that made the window. A drop is a message to the window, so a loop that waits for messages wakes up with it.

If you don't have the `HWND`, `GetActiveWindow` gives the one in front among those of your thread.

## How it works

`accept` adds a procedure of its own to the window with `SetWindowSubclass`, which leaves the toolkit's in place, and calls `DragAcceptFiles`. When `WM_DROPFILES` comes, the procedure keeps its handle as a property of the window; `take` reads the paths from it and frees it. Nothing is global, and a window that is destroyed frees what was waiting.

## Limits

- Only Windows. Elsewhere `accept` returns false and `take` finds nothing.
- Only files and folders, not text or pictures dragged from another program.
- A second drop before `take` replaces the first.
- Windows doesn't let a program without administrator rights drop on one that has them.
- Paths that are not valid UTF-16 are left out.

## Develop

`blood test` makes hidden windows and drops files on them.
