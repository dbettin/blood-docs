---
title: Terminal UI
description: The tui package draws full-screen and inline apps in a terminal, with focus, mouse support, ready-made widgets and tests that need no terminal.
---

A `tui` app is built like a [`ui`](native-ui) app: a state value, a `draw` function that describes the screen for that state, and an update function that changes the state when a message arrives. The difference is the unit. `tui` lays everything out in whole character cells, so widths and gaps are integers. It has no C code and doesn't depend on `ui`, though it takes its colors and themes from `ui.tokens`.

## Setup

`blood pkg add tui` changes nothing at first. It prints the `Dep` and `Grant` lines for you to paste in. Your `main` also uses the `terminal` package and a theme from `ui.tokens`, so list both as dependencies of your own. `terminal` then gets its capabilities on its own `Dep` line instead of a `Grant`, because Blood refuses a `Grant` for a package you depend on directly. The package also needs `ffi: Ffi {}`, because `main` reaches the terminal through foreign calls:

```blood show title="package.blood"
Package {
    name: "app"
    version: "0.1.0"
    entry: "app.main"
    ffi: Ffi {}
    deps: [
        Dep { name: "tui", source: .Blood, caps: [.Env], allow_ffi: true }
        Dep { name: "terminal", source: .Blood, caps: [.Env], allow_ffi: true }
        Dep { name: "ui.tokens", source: .Blood }
    ]
}
```

Run `blood pkg lock` after you edit the manifest. The `tui` README in 0.0.30 shows only the `tui` line, and its counter then fails `blood check` with `undeclared_dep` for `terminal.KEY_ENTER` and `ui.tokens.Theme`.

## A counter

This is the counter from the `tui` README. Its test runs without a terminal:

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

Focus starts on the first control that can take it, and Tab moves it along. Enter, Space or a left click presses a button, which sends the button's message to `update`. `update` returns a `tui.Action`: `.Redraw`, `.Quit` or `.None`.

Any event that didn't send a message goes to `on_key`. If `on_key` returns `.None` for Ctrl-C, the app quits.

`80, 24` is only the starting size. `tui.run` reads the terminal's size and follows it when it changes. `tui.RunConfig` has more settings. Set `alt_screen: false` and `inline_rows` to draw the app below the prompt instead of taking the whole screen. Mouse tracking is off in that mode. `kitty: false` turns off the kitty keyboard protocol, and `tick_ms` wakes the app on a timer.

A background task can feed results into the app:

1. Before `tui.run`, take `let waker = wake.waker()`.
2. Start the task with `fork` inside a `scope` (a block that waits for every task started in it). Call `tui.run` in that same `scope`.
3. In the task, send a message to `inbox` and then call `waker.wake()`.
4. When `tui.run` returns, close the channel with `std.sync.Channel.close(inbox)` and join the task.

`main` then also has to provide `std.tasks.PoolTasks` and `terminal.TermWakeSys`.

## Layout

The groups are `v.col`, `v.row`, `v.box`, `v.scroll`, `v.overlay` and `v.rich`. The block after the call fills the group. You can pass a whole `tui.Box`, or name just the fields you need:

```blood show
v.col(width: .Fill, height: .Fill, gap: 1) { mut v =>
    v.text("Files")
    v.divider()
}
```

A `tui.Box` hugs its content in both directions and stretches its children across: `width: .Hug, height: .Hug, align: .Stretch`. That's the opposite of `ui.Box`, which fills the width. Sizes are `tui.Sizing` values:

| `tui.Sizing` | Size |
|---|---|
| `.Hug` | Just big enough for the content |
| `.Fixed(n)` | `n` cells |
| `.Fill` | What the parent has left |
| `.FillWeight(n)` | A share of what's left, weighted against the other `FillWeight` children |
| `.Percent(n)` | `n` percent of the parent |

`min_width`, `max_width`, `min_height` and `max_height` set limits in cells. Reach for `v.width()` and `v.height()` only to switch between a narrow and a wide layout. They make every resize rebuild the frame.

Plain groups need no key. A group with `focusable: true` or a `hover_background` gets an id from its position among its siblings. If a sibling before it can appear and disappear, use the keyed form, such as `v.col_keyed("list", ...)`, so focus and hover don't jump to a different group. `v.scroll`, `v.overlay`, `v.button`, `v.canvas` and `v.input_box` always take a key.

## Leaves

| Leaf | Draws |
|---|---|
| `v.text`, `v.text_with_suffix` | Text. The second joins two strings without building a new one |
| `v.text_untrusted` | Text from outside the program, with escape sequences stripped so a file name can't take over the terminal |
| `v.span`, `v.link_span` | A piece of styled text inside `v.rich`. `link_span` makes it a link the terminal can open (OSC 8) |
| `v.button`, `v.badge` | A button that sends a message, and a small label |
| `v.progress` | A one-row bar. `permille` runs from 0 to 1000 |
| `v.spacer`, `v.divider` | Empty space, and a line |
| `v.canvas` | Cells you draw yourself |
| `v.input_box`, `tui.text_input` | Text entry. `tui.text_input` keeps its state in a `tui.TextInputState` |

Inside `v.rich`, a span takes the colors of the text around it and adds its own bold, dim or underline. `v.on_click`, `v.on_hover` and, on an overlay, `v.on_backdrop_click` attach to the node declared or closed just before them. Called first thing inside a group, they attach to that group.

`tui.VList` draws only the rows of a long list that are on screen. Create one with `tui.VList.new(cap)` and `push` each row's height in cells. `visible_range(viewport_h, overscan)` then returns the rows to draw (`first` to `end`) and the offset to scroll `v.scroll` by, `offset_y - first_y`.

## Widgets

`tui.kit` has ready-made pieces:

| Function | Draws |
|---|---|
| `panel`, `card` | A bordered box, with or without a title |
| `status_bar`, `key_hints`, `tabs` | A bottom line with text at both ends, a row of key and label pairs, and a row of tabs |
| `modal`, `confirm_dialog` | A box over the rest of the screen, and one with a question and two buttons |
| `toast`, `spinner_glyph` | A one-line notice (`ToastKind`: `Info`, `Ok`, `Warn`, `Danger`), and one frame of a spinner |
| `table_header`, `table_row`, `table_cell` | A table, with `TableState` holding the selected row, the scroll offset and the sort |

`confirm_dialog` puts focus on Cancel, so pressing Enter by accident doesn't confirm:

```blood
@derive(Copy, Eq) enum Msg { Delete, Keep }

struct Files { names: Vec<str>, asking: bool = false }

fn draw(s: Files, mut v: tui.View<Msg>) {
    v.col(width: .Fill, height: .Fill) { mut v =>
        tui.kit.panel(mut v, "files", "Files", tui.Box { width: .Fill, height: .Fill }) { mut v =>
            for n in s.names { v.text_untrusted(n) }
        }
        tui.kit.status_bar(mut v, "status", "${s.names.len()} files", "d delete")
    }
    if s.asking {
        tui.kit.confirm_dialog(mut v, "ask", "Delete", "Delete every file?", Msg.Delete, Msg.Keep)
    }
}

fn update(mut s: Files, msg: Msg) {
    match msg {
        .Delete => { s.names.clear(); s.asking = false }
        .Keep => s.asking = false
    }
}

test "Enter keeps the files, Tab then Enter deletes them" {
    let s = Files { names: ["a.txt", "b.txt"], asking: true }
    let app = tui.TestApp.new<Msg>(60, 14)
    app.draw { mut v => draw(s, mut v) }
    if app.press(terminal.KEY_ENTER, 0) is .Some(i) { update(mut s, app.rt.view.msgs[i]) }
    assert !s.asking && s.names.len() == 2

    s.asking = true
    app.draw { mut v => draw(s, mut v) }
    let _ = app.press(terminal.KEY_TAB, 0)
    if app.press(terminal.KEY_ENTER, 0) is .Some(i) { update(mut s, app.rt.view.msgs[i]) }
    app.draw { mut v => draw(s, mut v) }
    assert app.contains("0 files")
}
```

The header and each row of a table are laid out on their own. A `.Hug` column can then come out a different width on every row. `table_resolve_widths` measures the header and every cell first and turns each `.Hug` column into a fixed width:

```blood
test "a hugging column takes the width of its longest cell" {
    let cols: Vec<tui.kit.TableCol> = [
        tui.kit.TableCol { title: "Name", width: .Hug },
        tui.kit.TableCol { title: "Size", width: .Fixed(6) },
    ]
    let rows: Vec<Vec<str>> = [["report.pdf", "12K"], ["a", "1K"]]
    let widths = tui.kit.table_resolve_widths(cols, rows, tui.kit.TableState {})
    assert widths[0].width == tui.Sizing.Fixed(10)
    assert widths[1].width == tui.Sizing.Fixed(6)
}
```

`table_cell` draws with `v.text`, so pass cells from outside the program through `terminal.sanitize` first.

## What `draw` may do

`tui` can call `draw` up to four times for one frame (`tui.RENDER_PASSES`) while the layout settles. Keep `draw` to describing the screen: no file or network access, and no changes to the state. Changes belong in `update`.

## Tests

`tui.TestApp.new<Msg>(cols, rows)` runs the app in memory. `tui.TestApp.new_mono` does the same without colors. After `app.draw`, drive it with:

- `press(key, mods)`, which returns the index of the message it sent, if any
- `click(col, row)`, with the same result
- `feed_bytes(bytes)`, which reads raw terminal input and returns the events in it

Check what's on screen with `app.contains(text)`, or take the whole screen with `app.text()` and compare it with a saved copy using `tui.golden_diff(want, got)`. That returns `.None` when they match, and otherwise the first line that differs.

`tui.audit_focus(app.rt)` returns a list of problems, such as focus on a control that's no longer on screen. `tui.lint_layout` and `tui.audit_frame` check a frame's layout and its drawn cells. They're meant for tests, not for the running app.

## The terminal package

`tui` uses the `terminal` package for raw input, screen diffing and output. You can use it directly for a program that draws its own screen:

- `terminal.Screen.new(look, cols, rows)` holds the screen.
- Before each read, call `u.keys_from_start()`. Then call `u.read_event(input)` until it returns `terminal.Event.None`.
- `u.present(rev)` writes the changes since the last frame into `u.out` and returns the byte count, `0` when nothing changed. Pass that count to `h.show(mut u, bytes)` on every turn.
- `terminal.has_term_hazard(s)` tells you whether a string has escape sequences in it, and `terminal.sanitize(s)` removes them.

`vt` emulates a terminal for tests and embedded consoles. A `ui` app can show one in a window with `ui.terminal`.
