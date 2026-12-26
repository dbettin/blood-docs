---
title: Native UI
description: The ui package draws desktop, iOS and browser apps on the GPU, and tui draws in a terminal.
---

## App structure

![A release checklist app with four switches, a progress bar and a Publish button](assets/ui.png)

`ui` renders with Metal on Apple platforms and with Vulkan through wgpu-native on Linux, and in the browser a WebAssembly module feeds a canvas renderer. There's no web view or widget toolkit underneath, so layout, text, keyboard input, screen reader support and animation are all done by `ui` itself. An app is a state value, a `draw` function that describes the screen for that state, and an update function, `on`, that changes the state when a message arrives.

The app in the picture is 64 lines, and this is all of its logic:

```blood show title="checklist.blood"
@derive(Copy, Eq) enum Msg { Toggle(u64), Publish }

@derive(Copy) struct State {
    done: [bool; 4] = [true, true, true, false]
    published: bool = false
}

fn draw(s: State, mut v: ui.View<Msg>) {
    // ... styles ...
    v.col("card", ui.Box { style: card }) { mut v =>
        for i in 0..4u64 {
            if i > 0 { ui.kit.divider_h(mut v, "d${i}", .Dark) }
            ui.kit.switch(mut v, ITEMS[i], ITEMS[i], s.done[i], .Toggle(i), .Dark)
        }
    }
    ui.kit.button(mut v, "publish", label, btn, .Dark, .Publish)
}

fn on(mut s: State, move msg: Msg, move cmds: ui.Cmds<Msg>) -> ui.Cmds<Msg> {
    match msg {
        .Toggle(i) => { s.done[i] = !s.done[i]; s.published = false }
        .Publish => s.published = true
    }
    move cmds
}

pub fn main() -> u8 needs { ui.WindowHost } {
    ui.run("Release checklist", 400.0, 350.0, State {}, draw, on)
}
```

Clicking a switch sends `Msg.Toggle(i)`, `on` flips that entry, and the next `draw` shows it. The state lives only in the `State` value, so there's no second copy to keep in sync.

To run it from a Blood checkout:

```sh
blood run ui.checklist.main
```

## Layout

`v.col`, `v.row`, `v.stack`, `v.scroll`, `v.grid` and `v.list` open a group, and the trailing block fills it. Every element takes a key, a string that keeps its identity across frames so animations and focus follow the right element.

```blood show
v.col("root", ui.Box { h: .Fill, gap: 20.0, style: root }) { mut v =>
    v.row("head", ui.Box { align: .Center }) { mut v =>
        v.text("title", "Release checklist", title)
        v.space()
        v.text("count", "${done} of 4", muted)
    }
}
```

`ui.Box` is layout only: width and height (`.Hug`, `.Fill`, `.Fixed(n)`), `gap`, `align`, `justify` and padding. Looks go in a `ui.Style`: background, border, radius, corner shape, font, color, opacity, shadows and transitions. Make one from another with `ui.Style { bg: .Some(c), ..base }`, and register it for the frame with `v.style(...)`.

| Leaf | Draws |
|---|---|
| `v.text`, `v.label` | Text |
| `v.button`, `v.toggle` | Controls |
| `v.field`, `v.text_field` | One-line text input |
| `v.editor` | Multi-line editing over a shared document |
| `v.image`, `v.canvas`, `v.rect` | Images, custom drawing, plain shapes |

`ui.kit` has finished controls with the dark and light themes applied: `switch`, `segments`, `field`, `button`, `divider_h`, `card_toned` and `rolling_number`. It also has accordions, avatars, badges, cards, checkboxes, dialogs, drawers, menus, popovers, progress bars, radio groups, selects, sliders, spinners, tabs, toasts and tooltips. Each takes the view and a key first, and most take a theme (`.Dark` or `.Light`), but the other arguments come in different orders, so check with `blood show --sig ui.kit.slider`.

## Clicks and keys

`v.on_click(msg)` makes the leaf or container just before it clickable, by pointer and by keyboard. To make a whole container clickable, call it first inside the container or right after the container closes. `v.key(key, mods, msg)` adds a keyboard shortcut for the window.

```blood show
v.col("list", ui.Box { gap: 4.0 }) { mut v =>
    for i in 0..3u64 {
        v.row_ix(i, ui.Box { style: row, gap: 8.0 }) { mut v =>
            v.on_click(.Open(i))
            v.label("Item ${i}")
        }
    }
}
v.key(ui.KeyIn.Char { ch: 's' }, ui.Mods { cmd: true }, .Save)
v.key(ui.KeyIn.Escape, ui.Mods {}, .Close)
```

`v.row_ix(i, ...)` and `v.col_ix(i, ...)` key a group by a loop index. Commands and tests name an element by its path of keys, so if the list above sits in a group keyed `root`, `ui.key("root").child("list").index(2)` is its third row.

A shortcut matches its modifiers exactly, and it takes the key before a focused text field does. On Linux and Windows, Ctrl counts as `cmd`, and Super or the Windows key counts as `ctrl`. `v.on_click` does nothing on a scroll container or a text field.

## Commands and motion

`on` gets a `ui.Cmds<Msg>` to ask for things beyond the next frame: `push` and `send` a message, `after` a delay, `focus` an element, `animate`, `fullscreen` or `quit`.

Animation is set in the style: `Style.transition` animates changes between frames, and `fade_enter` and `fade_exit` animate elements as they appear and disappear. `v.spring_size()` springs a fixed width or height to its new value, as the progress bar above does, and goes right after a leaf such as `v.rect`, first inside a group, or right after a group closes. For an animated number to draw with, use `v.spring(name, target, token)`. The app follows the system's reduced-motion setting, and `w.prefer(.Reduced)` turns reduced motion on.

## Skipping unchanged parts

`draw` runs for every frame, so when part of the screen depends on a little data, use `v.memo(key, deps, body)`. It reuses that part from the last frame while `deps` is unchanged, and calls `body` only when it changes. `body` is a plain `fn` that can't capture locals or use services, so everything it reads comes in through `deps`.

`deps` must implement `ui.Stamp`, which numbers, short strings, `Option`, tuples of up to four and `ui` value types such as `ui.Color` and `ui.Theme` do. For a large value such as a `Vec`, keep it in a `ui.Rev<T>`, new in 0.0.21. A `Rev` carries a stamp that changes on every `set` or `edit`, so the check compares one number instead of hashing the contents. `v.memo2` and `v.memo3` take two or three dependencies.

```blood show
struct Model { names: ui.Rev<Vec<str>> }

fn draw_names(mut v: ui.View<Msg>, names: ui.Rev<Vec<str>>) {
    v.col("names", ui.Box { gap: 4.0 }) { mut v =>
        let ns = names.get()
        for i in 0..ns.len() { v.label(ns[i]) }
    }
}

fn draw(s: Model, mut v: ui.View<Msg>) {
    v.memo("names", s.names, draw_names)
}

// in `on`:
s.names.edit { mut ns => ns.push("cy") }
```

`ui.StyleId` and `ui.Box` can't be dependencies, because a style id lasts one frame. Pass the theme or colors and call `v.style` inside `body`. `v.col_rev(key, rev, box)` and `v.row_rev` reuse a whole group while a number you pass is unchanged. Change that number whenever anything inside changes, including the messages it sends, or the window shows the old content.

Reading `v.width()` or `v.height()`, or using `v.list`, rebuilds the whole frame on every resize. `v.vp()` reads the size without that.

## Testing a UI

A test can drive the whole app without a window. `ui.Scene.open` holds the app's layout, `ui.FakeShell {}` stands in for the GPU and `ui.OutlineText {}` for fonts, so a test for the checklist app above looks like this:

```blood show
test "ticking the last item enables Publish" {
    let s = State {}
    let w = ui.Scene.open<Msg>(64, 400.0, 350.0)
    let sh = ui.FakeShell {}
    let _ = w.step_with(s, mut sh, ui.OutlineText {}, draw)
    let last = ui.key("root").child("card").child("Docs reviewed").child("action")
    w.input_with(mut s, .Activate { id: last }, draw, on)
    assert s.done[3]
    let _ = w.step_with(s, mut sh, ui.OutlineText {}, draw)
    w.input_with(mut s, .Activate { id: ui.key("root").child("publish") }, draw, on)
    assert s.published
}
```

`step_with` draws a frame and `input_with` sends one event through `on`. Draw again after a change, because input goes to the last frame drawn, and Publish was still disabled in that frame. The switch's path ends in `"action"` because `ui.kit` controls put their clickable part under their own key. `w.input_with` also takes pointer and key events, such as `.Down { x, y }` and `.Key { key }`.

`ui.Window.headless(.Dark)` lays out and draws a whole window in memory. A common check is that a steady frame allocates nothing:

```blood show
// warm up twice, then:
w.invalidate()
let before = std.perf.heap_allocs()
// draw a frame
assert std.perf.heap_allocs() == before
```

## Platforms

| Where | Entry point |
|---|---|
| macOS, Linux desktop | `ui.run` for one window, `ui.app.Runner` for several |
| iOS | `ui.App<Msg>` in a `ui.ios.Surface<Msg>`, linked as a static library into an Xcode project |
| Browser | `ui.App<Msg>` in a `ui.web.Surface<Msg>`, built for `wasm32-unknown` |
| Android | `ui.android.Surface<Msg>`, in a native activity built with the Android NDK |
| Windows | Experimental: `ui` uses Win32, Direct3D 12 and DirectWrite |

`ui.app.run` opens one window, like `ui.run`, but its `on` takes `mut cmds: ui.Cmds<Msg>` and returns nothing. `ui.app.Runner` adds more windows, panels and overlays. Since 0.0.21, `ui.Window.open_layer` with a `ui.WaylandOptions` places a panel or HUD on a Wayland layer (`Background`, `Bottom`, `Top` or `Overlay`), anchored to screen edges. Compositors without layer-shell open an ordinary window instead.

`ui.desktop` has file dialogs, opening links, revealing files in the file manager, dock badges, notifications, files and PNG images on the clipboard, and stored credentials in the macOS Keychain. Windows has dialogs and links but no badges, notifications or credentials. On Linux every call returns `Unsupported`. `ui.terminal` puts a terminal pane, built on `vt` and `pty`, inside a `ui` window.

Limits to plan around:

- On the desktop, only the left mouse button reaches your app.
- On Linux there's no screen reader support, no input method under Wayland and no horizontal scrolling, and triangle edges aren't antialiased.
- A `ui.StyleId` lasts one frame, so anything you keep for the next frame has to be the `ui.Style` value.
- `v.canvas` draws at most 256 strokes and 128 triangles. `ui.lint_layout` reports how many it dropped. Use `v.tris` for larger meshes.
- Single-line text fields turn tabs and line breaks into spaces and drop other control characters.
- The `frost` style works only on macOS, with `overlay: true` and a fill that isn't fully opaque, and at most 8 frosted nodes draw per frame.

The manifest needs the `ui` package with C access, because it talks to the GPU and the window system:

```blood show title="package.blood"
deps: [
    Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
    Dep { name: "ui.app", source: .Blood, allow_ffi: true }
]
```

`blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb` writes the first line for you. The callback lets the window redraw while you drag its edge.

On macOS, `ui` needs Xcode Command Line Tools 16.3 or newer. On Linux it needs Clang 19 or newer, a Vulkan driver, `wgpu-native` v29 and the Wayland, XCB, xkbcommon, FreeType, HarfBuzz and Fontconfig development packages. Without them, headless tests still build and run, but `ui.run` returns `2` because it can't open the window.

Blood clears `CPATH` and `C_INCLUDE_PATH` when it compiles a package's C code. If wgpu-native isn't in a system path such as `/usr/local`, point `BLOOD_CC` at a Clang wrapper that adds its directories:

```sh
#!/bin/sh
prefix="$HOME/.local/wgpu-native"
exec clang -DUI_LINUX_HAS_WGPU=1 -I"$prefix/include" -L"$prefix/lib" -Wl,-rpath,"$prefix/lib" "$@"
```

`prefix` is the directory with `include/webgpu/` and `lib/libwgpu_native.so`. `UI_LINUX_HAS_WGPU=1` turns missing headers into a build error, and the `rpath` lets the program find the library when it runs. The official wgpu-native v29 builds reserve GPU memory in blocks of 128 MiB on the device and 64 MiB visible to the CPU, however small the window. The `ui` README shows the one-line change for building wgpu-native with 8 MiB and 4 MiB blocks.

Up to 0.0.23, a project that added `ui` with `blood pkg add` didn't build on a Linux machine that had the HarfBuzz, FreeType and Fontconfig headers installed. The C compile of `wgpu_linux.c` stopped with `error: GNU-style inline assembly is disabled`. The 0.0.24 notes say that's fixed ([#6534](https://github.com/anomalyco/blood/issues/6534)), but it hasn't been retested for these docs.

## Previewing a view in the browser

Blood's repository has a script that builds one view file into a page you can open in a browser, which is the quickest way to see a `ui` view without the desktop toolchain. It runs from a checkout of the repository at the tag that matches your compiler, and needs Bash, `rsync` and `wasm-ld`:

```sh
git clone --branch v{{VERSION}} https://github.com/anomalyco/blood && cd blood
BLOOD=$(command -v blood) tools/ui-preview/build.sh view.blood target/view
cd target/view && python3 -m http.server 8000
```

The view file uses `namespace preview` and has a `Model` whose fields all have defaults, a `Msg` enum, and two functions: `pub fn draw(s: Model, mut v: ui.View<Msg>)` and `pub fn on(mut s: Model, move msg: Msg, move cmds: ui.Cmds<Msg>) -> ui.Cmds<Msg>`. With no file it builds [`switches.blood`](https://github.com/anomalyco/blood/blob/v{{VERSION}}/tools/ui-preview/switches.blood), a good one to copy. Set `PREVIEW_HEIGHT` to change the page's height.

The first build compiles `std` and the `ui` packages from source, which took 81 seconds on a 4-core Linux machine with 0.0.24, and the same inputs later reuse the module. The page draws with WebGPU and falls back to Canvas 2D without it. It's a tool from Blood's own repository rather than part of the `blood` command, so it may change without notice in the release notes.

## Terminal apps

`tui` is the same model for the terminal: a `View<Msg>`, keyed groups with trailing blocks, focus, widgets and a `TestApp` for tests. It doesn't depend on C code or the GPU.

`blood pkg add tui` changes nothing at first and prints the `Dep` and `Grant` lines to paste. `main` reaches the terminal through foreign calls, so the package also needs `ffi: Ffi {}`. Run `blood pkg lock` after editing:

```blood show title="package.blood"
Package {
    name: "app"
    version: "0.1.0"
    entry: "app.main"
    ffi: Ffi {}
    deps: [Dep { name: "tui", source: .Blood, caps: [.Env], allow_ffi: true }]
    grants: [Grant { via: ["tui", "terminal"], caps: [.Env], allow_ffi: true }]
}
```

This counter is the first program from the `tui` README. Its test runs without a terminal:

```blood show title="main.blood"
namespace app

@derive(Copy)
enum Msg { Add }

@derive(Copy)
struct State { count: u64 }

fn draw(s: State, mut v: tui.View<Msg>) {
    v.col(tui.Box { padding: .all(1) }) { mut v =>
        v.text("Count: ${s.count}", .{ bold: true })
        v.button("add", "Add one", .Add)
        v.text("Enter adds one, q quits", .{ dim: true })
    }
}

fn update(mut s: State, msg: Msg) -> tui.Action {
    match msg {
        .Add => {
            s.count += 1
            .Redraw
        }
    }
}

fn on_key(ev: terminal.Event) -> tui.Action {
    if tui.matches_chord(tui.chord('q', 0), ev) { .Quit } else { .None }
}

pub fn main() -> u8 {
    provide { std.sys.Host, std.os.Libc, std.os.ExitCleanup, terminal.HostSys, terminal.TermWakeCtlSys } {
        let config = tui.RunConfig { title: "counter" }
        let rt = tui.Runtime.new<Msg>(80, 24, ui.tokens.Theme.Dark, terminal.caps_from_env(), config)
        let wake = terminal.WakeChannel.open()
        defer terminal.WakeChannel.close(move wake)
        let inbox = std.sync.Channel.new<Msg>(16)
        defer std.sync.Channel.release(inbox)

        let state = State { count: 0 }
        let status = tui.run(
            mut rt, mut state, config, wake, inbox,
            { mut s, mut v => draw(s, mut v) },
            { mut s, move msg => update(mut s, msg) },
            { _, ev, _ => on_key(ev) },
        )
        if status == 0 { 0 } else { 1 }
    }
}

test "the button adds one" {
    let state = State { count: 0 }
    let app = tui.TestApp.new<Msg>(40, 8)
    app.draw { mut v => draw(state, mut v) }
    if app.press(terminal.KEY_ENTER, 0) is .Some(i) { update(mut state, app.rt.view.msgs[i]) }
    app.draw { mut v => draw(state, mut v) }
    assert app.contains("Count: 1")
}
```

The first control that can take focus starts with it, and Tab moves on. Enter, Space or a left click presses a button and sends its message to `update`. Every event that sent no message goes to `on_key`, and Ctrl-C quits if `on_key` returns `.None` for it. `80, 24` is only the starting size: `tui.run` reads the terminal's size and follows it.

To feed results from a background task, take `let waker = wake.waker()` before `tui.run`. The task sends a message to `inbox` and then calls `waker.wake()`. Put the `fork` and `tui.run` in one `scope`, close the channel with `std.sync.Channel.close(inbox)` after `tui.run`, and join the task. `main` then also provides `std.tasks.PoolTasks` and `terminal.TermWakeSys`.

- Groups: `v.col`, `v.row`, `v.box`, `v.scroll`, `v.overlay`.
- Leaves: `text`, `span`, `button`, `canvas`, `input_box`, `tui.text_input`.
- Always draw text that comes from outside the program with `v.text_untrusted`. It strips escape sequences, so a file name can't take over the terminal.
- `tui.VList` draws only the visible rows of a long list.

`tui` uses the `terminal` package for raw input, screen diffing and output. `vt` emulates a terminal for tests and embedded consoles.
