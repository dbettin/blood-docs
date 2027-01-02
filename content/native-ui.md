---
title: Native UI
description: The ui package draws desktop, iOS and browser apps on the GPU. For an app that runs in a terminal, use tui.
---

A `ui` app is a state value plus two functions: `draw`, which describes the screen for that state, and `on`, which changes the state when a message arrives.

## App structure

![A release checklist app with four switches, a progress bar and a Publish button](assets/ui.png)

On Apple platforms `ui` renders with Metal. On Linux it uses Vulkan through wgpu-native, and in the browser a WebAssembly module feeds a canvas renderer. No web view or widget toolkit sits underneath, so `ui` does its own layout, text, keyboard input, screen reader support and animation.

The app in the picture is 64 lines long. Here is all of its logic:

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

Clicking a switch sends `Msg.Toggle(i)`. `on` flips that entry, and the next call to `draw` shows the change. All of the app's state lives in the `State` value.

To run it from a Blood checkout:

```sh
blood run ui.checklist.main
```

## Layout

`v.col`, `v.row`, `v.stack`, `v.scroll`, `v.grid` and `v.list` each open a group, and the block after the call fills it. Every element takes a key, a string that identifies it from one frame to the next. Animations and focus use the key to stay with the right element.

```blood show
v.col("root", ui.Box { h: .Fill, gap: 20.0, style: root }) { mut v =>
    v.row("head", ui.Box { align: .Center }) { mut v =>
        v.text("title", "Release checklist", title)
        v.space()
        v.text("count", "${done} of 4", muted)
    }
}
```

`ui.Box` only controls layout: width and height (`.Hug`, `.Fill`, `.Fixed(n)`), `gap`, `align`, `justify` and padding.

How an element looks goes in a `ui.Style`, which has background, border, radius, corner shape, font, color, opacity, shadows and transitions. To make a style from another one, write `ui.Style { bg: .Some(c), ..base }`. Register it for the frame with `v.style(...)`.

A style can also say how an element looks while the pointer is over it and while it's pressed. The hover fields are `hover_bg`, `hover_border`, `hover_color` and `hover_opacity`, and each has a `pressed_` twin.

The pressed look also shows while the element has keyboard focus. It falls back to the hover one when you leave it out.

These fields only repaint. `draw` doesn't run again and the layout can't shift. A label inside a clickable row follows the row's hover when its style sets `inherit_hover: true`.

Reading `v.hovered()` in `draw` gives you the element under the pointer instead. It costs more, because every pointer move then rebuilds the frame.

| Leaf | Draws |
|---|---|
| `v.text`, `v.label` | Text |
| `v.button`, `v.toggle` | Controls |
| `v.field`, `v.text_field` | One-line text input |
| `v.editor` | Multi-line editing over a `ui.SharedDocument`. Since 0.0.29 one `ui.View.editor` takes a `ui.EditorSpec` for style and placement, replacing `editor_styled`, `editor_in` and `editor_in_styled` |
| `v.image`, `v.canvas`, `v.rect` | Images, custom drawing, plain shapes |
| `v.text_box`, `v.button_box` | Text and a button with a width and height you give, such as `.Fill` to center a label in the space left |
| `v.action` | A button you don't have to key. Blood keys it by its position |
| `v.icon` | An SF Symbol, a file's icon or an emoji |
| `v.space`, `v.spacer` | Empty space. `v.space()` takes whatever is left in its row or column |
| `v.canvas_static` | A canvas that doesn't change over time, so `v.memo` can reuse it |
| `v.surface` | A slot for a native view from the platform, such as a web view |

`ui.kit` has ready-made controls styled for the dark and light themes:

- `switch`, `segments`, `field`, `button`, `divider_h`, `card_toned` and `rolling_number`
- accordions, avatars, badges, cards, checkboxes, dialogs, drawers, menus, popovers, progress bars, radio groups, selects, sliders, spinners, tabs, toasts and tooltips
- since 0.0.29, `ui.kit.range_slider`, a slider with a low and a high thumb, and `ui.kit.number_field` and `ui.kit.number_scrub`, number inputs that keep their state in a `ui.kit.NumberInput`

Every one takes the view and a key as its first two arguments. Most also take a theme (`.Dark` or `.Light`). The other arguments come in different orders from one control to the next, so check the signature first, as in `blood show --sig ui.kit.slider`.

## Sizes that follow the window

Give sizes as `ui.Sizing` values instead of computing them from the window: `.Fixed(pt)`, `.Fill` for what the parent has left, or `.Hug` for the content. `ui.Box` adds `min_w`, `max_w`, `min_h` and `max_h`. A grid takes one `ui.GridTrack` per column:

```blood show
v.grid("files", ui.Box {}, [.Fixed(80.0), .Fr(1.0), .Auto]) { mut v =>
    v.label("Size")
    v.label("Name")
    v.label("Kind")
}
```

`.Fixed(pt)` is a set width, `.Fr(n)` a share of what the fixed and `.Auto` columns leave, and `.Auto` the width of the column's widest cell.

Read `v.width()` or `v.height()` only to switch between layouts at a breakpoint. Reading either, or using `v.list`, makes every resize rebuild the whole frame instead of only moving things. `v.vp()` gives you the size without that cost.

## Clicks and keys

`v.on_click(msg)` makes the leaf or container just before it clickable, with the pointer and with the keyboard. To make a whole container clickable, call it as the first thing inside the container, or right after the container closes. `v.key(key, mods, msg)` adds a keyboard shortcut for the window.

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

`v.row_ix(i, ...)` and `v.col_ix(i, ...)` use a loop index as the group's key. Commands and tests find an element by its path of keys. If the list in this example sits in a group keyed `root`, its third row is `ui.key("root").child("list").index(2)`.

- `v.on_right_click(msg)` works like `v.on_click` for the right button.
- `v.on_drag(send)` calls `send` with each `ui.DragEvent` while the button is held: the start, every move (even outside the element), the end, or a cancel. Return `.Some(msg)` to send a message. Keyboard users can't drag, so give a dragged element a click or a key too.
- `v.on_input(send)` gets raw pointer and key events for the element that just closed.

A shortcut fires only when exactly its modifiers are held. It gets the key before a focused text field does. On Linux and Windows, Ctrl counts as `cmd`, and Super or the Windows key counts as `ctrl`.

`v.on_click` does nothing on a scroll container or a text field.

## Commands and motion

When `on` needs to do more than change the state, it adds commands to the `ui.Cmds<Msg>` it was passed. It can `push` and `send` a message, send one `after` a delay, `focus` an element, `animate`, go `fullscreen` or `quit`.

Three commands act on a control by its key:

- `set_enabled(id, false)` turns it off. It stops sending its message until you turn it back on.
- `revoke(id)` drops the input already on its way to it, and leaves it enabled.
- `retire(id)` removes it and cancels the work it still has outstanding.

```blood show
fn on(mut s: Outbox, move msg: Msg, move cmds: ui.Cmds<Msg>) -> ui.Cmds<Msg> {
    match msg {
        .Send => s.sent += 1
        .Lock => cmds.set_enabled(ui.key("root").child("bar").child("send"), false)
    }
    move cmds
}
```

`cmds.scope(wrap, body)` lets a part of the app with its own message type add commands. `body` gets a `ui.Cmds` of that type, and `wrap` turns each of its messages into one of yours.

You set most animation in the style:

- `Style.transition` animates changes from one frame to the next.
- `fade_enter` and `fade_exit` animate an element as it appears and as it disappears.
- `v.spring_size()` springs a fixed width or height to its new value. The progress bar in the picture uses it. Call it right after a leaf such as `v.rect`, first inside a group, or right after a group closes.
- `v.spring(name, target, token)` gives you an animated number to draw with yourself.

Apps follow the system's reduced-motion setting. `w.prefer(.Reduced)` turns reduced motion on.

Since 0.0.28 a notched mouse wheel scrolls `v.scroll` and `v.list` smoothly. It used to jump a whole notch at once. Each step eases to its target and stops on a whole device pixel.

A trackpad still scrolls exactly as far as the fingers move. With reduced motion on, the wheel jumps as before.

`ui.Input.Wheel` tells the app which kind of wheel it has. Its `notch` field says whether the delta came from a notched wheel, and `page` whether it scrolls a whole page.

To ease scrolling you draw yourself, use `motion.WheelEase` from the `motion` package:

1. Start one with `motion.WheelEase.new(from, to, scale, curve)`. Offsets are in logical points, and `scale` is device pixels per point.
2. On each frame, call `advance(dt, catch_up)` and read `value()`.
3. When another notch arrives mid-flight, call `retarget(to, scale)`. It keeps the current velocity.

| `motion.WheelCurve` | Timing |
|---|---|
| `.Chromium` | Matches Chrome's notched scrolling. A short step takes 200 ms and a long one 100 ms; `motion.wheel_duration(delta, scale)` gives the exact time. |
| `.CubicBezier { x1, y1, x2, y2 }` | Your own curve over the same 100 to 200 ms. |
| `.FastStart` | The spring that `motion.WheelCurve.fast_start_spring()` returns. |
| `.Spring(s)` | Your own spring. |

`motion.device_pixel` snaps an offset to a whole device pixel. `motion.on_grid_or_end` does the same, but lands exactly on the end:

```blood
test "a notch eases to its target and lands on a whole pixel" {
    let e = motion.WheelEase.new(0.0, 100.0, 2.0, .Chromium)
    e.advance(1.0 / 60.0, false)   // the first frame sets the start time
    e.advance(1.0 / 60.0, false)
    assert e.value() > 0.0 && e.value() < 100.0
    assert e.duration() > 0.1 && e.duration() <= 0.2
    assert e.retarget(200.0, 2.0)   // another notch
    e.advance(std.f64.INFINITY, false)   // reduced motion lands at once
    assert e.done() && e.value() == 200.0
    assert motion.device_pixel(10.3, 2.0) == 10.5
    assert motion.on_grid_or_end(99.8, 100.0, 2.0) == 100.0
}
```

A touchpad can send a delta that looks like a whole notch in the middle of a swipe. `motion.WheelDeltaKind` tells the two apart: `step(now, whole)` returns `true` while every delta in the run has been a whole notch.

Once a fraction arrives, the run stays precise until the wheel has been still for `motion.WHEEL_RUN_IDLE`, half a second. `reset()` starts over:

```blood
test "a run of wheel deltas stays precise once a fraction arrives" {
    let k = motion.WheelDeltaKind.new()
    assert k.step(0.0, true)
    assert !k.step(0.1, false)
    assert !k.step(0.2, true)
    assert k.step(0.2 + motion.WHEEL_RUN_IDLE + 0.1, true)
    k.reset()
    assert k is .Idle
}
```

## What `draw` may do

`ui` can call `draw` more than once for one frame: to find the element an event landed on, and again when `v.measure_text` meets text it hasn't measured yet. A frame takes at most four passes (`ui.engine.MAX_MEASURE_PASSES`).

Keep `draw` to describing the screen. File and network access, state changes and random numbers belong in `on`. When something outside `on` changes what the window should show, call `w.invalidate()`.

## Skipping unchanged parts

`draw` runs on every frame. If part of the screen depends on only a little data, wrap it in `v.memo(key, deps, body)`. That part is reused from the last frame, and `body` runs again only when `deps` changes.

`body` has to be a plain `fn`. It can't capture local variables or use services, so everything it reads comes in through `deps`.

`deps` must implement `ui.Stamp`. These types do:

- numbers and short strings
- `Option`
- tuples of up to four
- `ui` value types such as `ui.Color` and `ui.Theme`

Keep a large value, such as a `Vec`, in a `ui.Rev<T>` (new in 0.0.21). A `Rev` carries a stamp that changes on every `set` or `edit`. Checking whether it changed means comparing one number, with no hashing of the contents.

`v.memo2` and `v.memo3` take two or three dependencies.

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

`ui.StyleId` and `ui.Box` can't be dependencies, because a style id lasts only one frame. Pass the theme or the colors instead, and call `v.style` inside `body`.

`v.col_rev(key, rev, box)` and `v.row_rev` reuse a whole group for as long as a number you pass stays the same.

> [!WARNING]
> Change that number whenever anything inside the group changes, including the messages it sends. If you don't, the window keeps showing the old content.


## Testing a UI

A test can drive the whole app without opening a window.

- `ui.Scene.open` holds the app's layout.
- `ui.FakeShell {}` stands in for the GPU.
- `ui.OutlineText {}` stands in for fonts.

Here is a test for the checklist app:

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

`step_with` draws a frame, and `input_with` sends one event through `on`. Input goes to the last frame drawn, so draw again after each change. Without the second `step_with`, the Publish event would reach a frame where the button was still disabled.

The switch's path ends in `"action"` because `ui.kit` controls put their clickable part under their own key. `w.input_with` also takes pointer and key events, such as `.Down { x, y }` and `.Key { key }`.

`ui.lint_layout(w, ui.LayoutLintConfig {})` checks the last frame and returns a `ui.LayoutFinding` for each problem it finds. Its `rule` names the problem, such as `.DuplicateSiblingKey` for two siblings with the same key, `.TinyHitTarget` for something clickable smaller than 16 points, `.ContentOverflow`, `.SiblingOverlap`, `.LowContrast` or `.HoverLayoutShift`. `ui.LayoutLintConfig.strict()` also turns on `.ViewportRead`, which flags a frame that read `v.width()` or `v.height()`:

```blood show
fn draw(_s: u8, mut v: ui.View<Msg>) {
    v.row("bar", ui.Box { gap: 8.0 }) { mut v =>
        v.button("go", "Go", .Go)
        v.button("go", "Stop", .Stop)
    }
}

test "lint finds a key used twice in one row" {
    let s = 0u8
    let w = ui.Scene.open<Msg>(64, 320.0, 200.0)
    let sh = ui.FakeShell {}
    let _ = w.step_with(s, mut sh, ui.OutlineText {}, draw)
    let found = ui.lint_layout(w, ui.LayoutLintConfig {})
    assert found.any { f => f.rule == .DuplicateSiblingKey }
}
```

`ui.lint_contrast` runs only the contrast check, against WCAG 2.1, over text, button labels and tinted symbols. Disabled controls are skipped, because WCAG exempts them.

`ui.Window.headless(.Dark)` lays out and draws a whole window in memory. A common check is that redrawing a frame where nothing changed doesn't allocate:

```blood show
// warm up twice, then:
w.invalidate()
let before = std.perf.heap_allocs()
// draw a frame
assert std.perf.heap_allocs() == before
```

`ui.Tape` replays a list of inputs against a scene. `tape.run(w, app, shell, text)` records, for each input, the kind of frame it caused, the allocations it made and the screen reader updates it sent.

## Platforms

| Where | Entry point |
|---|---|
| macOS, Linux desktop | `ui.run` for one window, `ui.app.Runner` for several |
| iOS | `ui.App<Msg>` in a `ui.ios.Surface<Msg>`, linked as a static library into an Xcode project |
| Browser | `ui.App<Msg>` in a `ui.web.Surface<Msg>`, built for `wasm32-unknown` |
| Android | `ui.android.Surface<Msg>`, in a native activity built with the Android NDK |
| Windows | Experimental: `ui` uses Win32, Direct3D 12 and DirectWrite |

`ui.app.run` opens one window, like `ui.run`. The difference is its `on`, which takes `mut cmds: ui.Cmds<Msg>` and returns nothing. `ui.app.Runner` adds more windows, panels and overlays.

Since 0.0.21 you can call `ui.Window.open_layer` with a `ui.WaylandOptions` to place a panel or HUD on a Wayland layer (`Background`, `Bottom`, `Top` or `Overlay`). The layer is anchored to screen edges. A compositor without layer-shell opens an ordinary window instead.

`ui.desktop` reaches the operating system's desktop features:

- file dialogs
- opening links and revealing files in the file manager
- dock badges and notifications
- files and PNG images on the clipboard
- stored credentials in the macOS Keychain

On Windows you get dialogs and links, but no badges, notifications or credentials. On Linux every call returns `Unsupported`.

`ui.terminal` puts a terminal pane, built on `vt` and `pty`, inside a `ui` window.

`ui` has these limits today:

- On the desktop, only the left mouse button reaches your app.
- On Linux there's no screen reader support, no input method under Wayland and no horizontal scrolling, and triangle edges aren't antialiased.
- A `ui.StyleId` lasts one frame, so anything you keep for the next frame has to be the `ui.Style` value.
- `v.canvas` draws at most 256 strokes and 128 triangles. `ui.lint_layout` reports how many it dropped. Use `v.tris` for larger meshes.
- Single-line text fields turn tabs and line breaks into spaces and drop other control characters.
- The `frost` style works only on macOS, with `overlay: true` and a fill that isn't fully opaque. At most 8 frosted nodes draw per frame.

`ui` calls C code to reach the GPU and the window system, so your manifest has to give it C access:

```blood show title="package.blood"
deps: [
    Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
    Dep { name: "ui.app", source: .Blood, allow_ffi: true }
]
```

`blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb` writes the first line for you. The callback lets the window redraw while you drag its edge.

On macOS, `ui` needs Xcode Command Line Tools 16.3 or newer. On Linux it needs:

- Clang 19 or newer
- a Vulkan driver
- `wgpu-native` v29
- the Wayland, XCB, xkbcommon, FreeType, HarfBuzz and Fontconfig development packages

Without them, headless tests still build and run, but `ui.run` returns `2` because it can't open the window.

Blood clears `CPATH` and `C_INCLUDE_PATH` when it compiles a package's C code. If wgpu-native isn't in a system path such as `/usr/local`, point `BLOOD_CC` at a Clang wrapper that adds its directories:

```sh
#!/bin/sh
prefix="$HOME/.local/wgpu-native"
exec clang -DUI_LINUX_HAS_WGPU=1 -I"$prefix/include" -L"$prefix/lib" -Wl,-rpath,"$prefix/lib" "$@"
```

- `prefix` is the directory with `include/webgpu/` and `lib/libwgpu_native.so`.
- `UI_LINUX_HAS_WGPU=1` turns missing headers into a build error.
- The `rpath` lets the program find the library when it runs.

The official wgpu-native v29 builds reserve GPU memory in blocks of 128 MiB on the device and 64 MiB visible to the CPU, however small the window. The `ui` README shows the one-line change for building wgpu-native with 8 MiB and 4 MiB blocks.

Up to 0.0.23, a project that added `ui` with `blood pkg add` didn't build on a Linux machine that had the HarfBuzz, FreeType and Fontconfig headers installed. The C compile of `wgpu_linux.c` stopped with `error: GNU-style inline assembly is disabled`. The 0.0.24 notes say that's fixed ([#6534](https://github.com/anomalyco/blood/issues/6534)), but it hasn't been retested for these docs.

## Previewing a view in the browser

Blood's repository has a script that builds one view file into a page you can open in a browser, without the desktop toolchain. Run it from a checkout of the repository at the tag that matches your compiler. It needs Bash, `rsync` and `wasm-ld`:

```sh
git clone --branch v{{VERSION}} https://github.com/anomalyco/blood && cd blood
BLOOD=$(command -v blood) tools/ui-preview/build.sh view.blood target/view
cd target/view && python3 -m http.server 8000
```

The view file uses `namespace preview`. It defines a `Model` whose fields all have defaults, a `Msg` enum, and two functions:

- `pub fn draw(s: Model, mut v: ui.View<Msg>)`
- `pub fn on(mut s: Model, move msg: Msg, move cmds: ui.Cmds<Msg>) -> ui.Cmds<Msg>`

If you don't pass a file, the script builds [`switches.blood`](https://github.com/anomalyco/blood/blob/v{{VERSION}}/tools/ui-preview/switches.blood), which is a good one to copy. Set `PREVIEW_HEIGHT` to give your own view a height in pixels.

The first build compiles `std` and the `ui` packages from source. With 0.0.24 on a 4-core Linux machine, that took 81 seconds. Later builds with the same inputs reuse the module.

The page draws with WebGPU, or with Canvas 2D in a browser that lacks it. The script isn't part of the `blood` command, and the release notes may not mention changes to it.

## Terminal apps

For an app that runs in a terminal, use `tui`. It works the same way, with a state, `draw` and an update function, but lays everything out in character cells and needs no C code or GPU. [Terminal UI](terminal-ui) covers it.
