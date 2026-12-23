---
title: Native UI
description: GPU-drawn desktop, iOS and browser apps with the ui package, and terminal apps with tui. A whole app is a state, a draw function and an update function.
---

## A state, a draw function and an update

![A release checklist app with four switches, a progress bar and a Publish button](assets/ui.png)

Blood's `ui` package draws native windows on the GPU: Metal on Apple platforms, Vulkan through wgpu-native on Linux, and a canvas renderer fed by a WebAssembly module in the browser. There's no web view and no widget toolkit underneath. It handles layout, text, keyboard input, screen readers and animation itself. An app is three things:

- a **state** value,
- a **draw** function that describes the screen for that state, and
- an **update** function, `on`, that changes the state when a message arrives.

The app in the picture is 64 lines. This is its whole logic:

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

Clicking a switch sends `Msg.Toggle(i)`. `on` flips that entry, and the next `draw` shows it. Nothing else holds state, so there's nothing to keep in sync.

To run it from a Blood checkout:

```sh
blood run ui.checklist.main
```

## Layout is nested blocks

`v.col`, `v.row`, `v.stack`, `v.scroll`, `v.grid` and `v.list` open a group, and the trailing block fills it. Every element takes a **key**, a string that keeps its identity across frames so animations and focus follow the right element.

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

`ui.kit` has finished controls with the dark and light themes applied: `switch`, `segments`, `field`, `button`, `divider_h`, `card_toned` and `rolling_number`.

## Commands and motion

`on` gets a `ui.Cmds<Msg>` to ask for things beyond the next frame: `push` and `send` a message, `after` a delay, `focus` an element, `animate`, `fullscreen` or `quit`.

Motion is part of the style. `Style.transition` animates changes between frames; `fade_enter` and `fade_exit` handle elements that appear and go; `v.spring_size()` springs a group to its new size, as the progress bar above does. `v.spring(name, target, token)` gives you a moving number to draw with. The app respects the system's reduced-motion setting, and `w.prefer(.Reduced)` forces it.

## Testing a UI

A test can drive the whole app with no window: `ui.Window.headless(.Dark)` lays it out and draws it in memory, and `ui.FakeShell {}` feeds it input. A common check is that a steady frame allocates nothing:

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

The manifest needs the `ui` package with C access, because it talks to the GPU and the window system:

```blood show title="package.blood"
deps: [
    Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
    Dep { name: "ui.app", source: .Blood, allow_ffi: true }
]
```

On macOS, `ui` needs Xcode Command Line Tools 16.3 or newer. On Linux it needs Clang 19 or newer, a Vulkan driver, `wgpu-native` v29 and the Wayland, XCB, xkbcommon, FreeType, HarfBuzz and Fontconfig development packages.

## Terminal apps

`tui` is the same model for the terminal: a `View<Msg>`, keyed groups with trailing blocks, focus, widgets and a `TestApp` for tests. It has no C and no GPU dependency.

- Groups: `v.col`, `v.row`, `v.box`, `v.scroll`, `v.overlay`.
- Leaves: `text`, `span`, `button`, `canvas`, `input_box`, `tui.text_input`.
- Always draw outside text with `v.text_untrusted`. It strips escape sequences, so a file name can't take over the terminal.
- `tui.VList` draws only the visible rows of a long list.

Underneath, `terminal` handles raw input, screen diffing and output, and `vt` emulates a terminal for tests and embedded consoles.
