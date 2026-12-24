# The client

Everything a Vampi client does that is the same on every device. A **shell** is what is left: a window, the network, a place to keep
things. The web, desktop, Android and iOS shells use the same core in the same way.

| | |
|---|---|
| `core/` | `Core`: environments, the wire (docs/WIRE.md), modules, pages, navigation, pairing, safe mode. The interface of a shell |
| `sheet/` | Layout, painting, input and the trusted dialogs. `core.sheet` |
| `packages/stage` | Runs the pages |
| `scripts/build-core.mjs` | Puts the kit, the plain style and the screens that show before a server does into `core/pack.blood`. Run it when they change |

`Core` is a value with methods. It opens no sockets, reads no files, knows no clock and keeps no thread. Time, answers and input go in as
calls; what has to be done outside comes out as `Order`s. A native shell calls the methods. A browser calls the same through
`apps/web/core`, where an order is a line of JSON (`Order.json`).

```blood
let c = Core.new(Device { seed, name: "Pixel 9", px: 2.75 }, now, wall)?
c.place(stage.zone_steps(ahead), "de-DE")
c.size(width, height, scale, [top, right, bottom, left])
c.start("")
loop {
    for o in c.orders() { carry_out(o) }        // after every call that is made
    let wait = c.paint(now, measure)            // when something said so, or the time came
    show(c.sheet)                               // with c.sheet.view and c.sheet.load, or c.sheet.pic in a browser
    // …wait for input, an answer or `wait` ms, and tell the core
}
```

`now` is in milliseconds of the clock that input is timed with, and only goes forward. `wall` is the time since 1970 at that moment.

## What a shell tells the core

| Call | When |
|---|---|
| `Core.new(Device, now, wall)` | Once. `seed` is a random number from the system. `fields: true` only for a shell with text fields of its own (a browser). `from` is the address of the server the client was loaded from, if one was. `seat` only for a second window over the same kept things: a few random letters |
| `place(zone, locale)` | Before `start`, and when either changes |
| `size(w, h, scale, insets)` | Before `start`, and when it changes. Points, pixels in a point, and what notch, status bar and home bar take. While a keyboard covers part of the screen, `h` is what is left and the bottom inset is 0. Pages are told of the room without the insets |
| `still(yes)` | The system asks for less motion |
| `start(address)` | Once, last. `address`: what was behind `#`, or a link the app was opened with (`/board?day=3`), or blank |
| `came([(name, text)])` | The answer to `Read`, also when there is nothing |
| `opened(line, now)`, `heard(line, bytes, now)`, `dropped(line, status, now)` | The live connection: it was opened, bytes came (pieces may end anywhere), it ended. `status` is that of an answer that was not 200, else 0 |
| `answered(n, status, body, now)` | The answer to `Send`. 0 when there was none, after 15 seconds at the latest |
| `clock(now, wall)` | The system's clock was set, or the device slept |
| `asleep(yes, now)`, `online(now)` | The client went out of sight or came back; there is a network again |
| `away(yes)` | The person went to another program, or came back, and the window may still be seen. Then what waits for them comes as `Notify` |
| `meet(url, code, now)` | A link from outside asks to pair. The client asks the person first, in a dialog of its own |
| `visit(address, now)` | The person went to an address by the shell's means: the back button of a browser, a link from outside |
| `back(now) -> bool` | The system's back button or gesture. `false`: there is nothing left to close or go back to |
| `pasted(text, now) -> bool` | The answer to the order `Paste`; and whenever a person pastes by the system's means: a key, a menu, the keyboard of a phone. A page or a style in the text is shown in a sheet, and nothing of it gets into a field. `false`: it is something else, and a shell with fields of its own lets the text go into the one with the cursor. So ask before it does |
| `unread(now)` | In place of `pasted`, when `Paste` was ordered and the system did not let the shell read the clipboard. The person then gets a field to paste into |
| `help()` | Opens safe mode. `esc esc esc` does it by itself. A shell with touch calls it for **two fingers held still for 1.2 seconds**, and a desktop has it in its menu. It must work whatever is on the screen |

**Input.** `point(what, x, y, touch, real, now)`, `wheel(…)` and `key(name, shift, far, mod, real, now)`, or for the toolkit `hears(event, touch, now)`,
which takes an `ui.InputEvent` and does the same. Each says whether there is something to paint; `key` says whether the key was taken. `real` is false for what a
program made: a trusted button takes only real presses, so never say `true` for what page code or a test in the page could cause. Call `point(.Rest, …)` half a second
after a finger went down and did not move, and `point(.Gone, …)` for the first finger when a second one comes down, so that it presses nothing. A shell with its own fields puts them where `sheet.fields()` says, and tells `edits(node)` and `typed(node, text, enter, now)`.
For a screen reader: `sheet.marks()` in a browser, `sheet.view` with `sheet.reads = true` in the toolkit, and `act_on(key, now)` for a press.

**Painting.** `paint(now, measure)` does all that is due, lays out and paints. It gives how many milliseconds later it wants to be called, 0 for the next frame, -1 for
when something happens. Call it at most once a frame, but right away after a press or a key, without waiting for the next frame. When it asks to be called although nothing
changed, it sweeps up memory, draws pictures of other pages or makes the world of the pages anew: do call it, also when the window shows nothing new. `frame(now)` is the same for a shell that cannot measure in a closure: it may give `MEASURE`, and then the shell
measures `sheet.type.wants`, calls `sheet.type.learn(i, width)` for each and `sheet.type.learned()`, and calls `frame` again.

## What the core orders

Take them with `orders()` after every call, and carry them out in this order. None has to be done before the call returns.

| Order | |
|---|---|
| `Keep { name, text, secret }` | Keep it, or with a blank text let go of it. `secret`: it holds tokens, so it goes where the system keeps passwords, or at least in a file only this user reads. Names are letters, digits, `.` and `-`. There are `homes` (secret), `sources`, `s.HASH` (one source each), `env.ID`, `state.ID` and `steps.ID` (what waits to be sent); a few megabytes in all |
| `Read { names }` | Answer with one `came`. This happens twice at the start and never after |
| `Listen { line, url, token }` | `GET url` with `Authorization: Bearer token` and `Accept: text/event-stream`; its bytes go to `heard` as they come. One for each environment |
| `Hush { line }` | Close it, and say nothing more of it |
| `Send { n, url, token, body }` | `POST` the JSON `body`, or `GET` when that is blank. Several may be under way. Follow no redirect with a token |
| `Copy`, `Browse` | The clipboard; an address for the system's browser |
| `Paste` | Read the clipboard and answer with `pasted(text, now)`, also when it is blank, or with `unread(now)`. It comes only within a press or a key of the person, during the call that tells of it: take the orders right then, because some systems let a program read only so long. Never read the clipboard without this order, not even to see whether there is something |
| `Notify { title, text }` | A notification, when the person is elsewhere |
| `Address { path, title, way }` | The title of the window. A browser also changes its address: `Push`, `Replace`, or `Back`, which is its own way back |
| `Focus { node }` | Only with fields of the shell's own: the cursor goes in that field, or with -1 in none |

## What holds whatever a page does

- Page code gets no order through that is not its own: copying, links of the web and mail, and actions the server checks. Pairing, removing an environment, and all that is
  `Trusted` come only from a real press on a button the sheet drew with the server's words.
- A module that does not run or draw leaves the last version that did, with its state. A page that never worked says so in its place; the frame stays. When the
  style or the frame is broken they are left out, and safe mode opens.
- An environment that does not answer shows what was there. A drop shorter than three seconds is not mentioned. What a person does meanwhile is sent when it is back.
