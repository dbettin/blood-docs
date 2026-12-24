# Stage

Runs pages. `docs/PAGES.md` is the language they are written in; here is what a client or the server does with them.

A page is JavaScript with JSX. `stage.js` turns what it returns into nodes; it runs in psychoscript, the JavaScript engine in `vendor/`,
which is Blood too, so it is the same on every device. The hot parts are in `vendor/psychoscript/src/page`. The package needs no
capability: no clock, network, files or chance. The time and the records come from outside.

## One screen

```blood
let engine = stage.engine()?                          // once
let world = stage.world(engine, seed)?                // one for each screen
for (path, source) in modules { world.put(path, stage.compile(path, source)?) }   // `kit/…`, `styles/night`, `screens/…`, `apps/…`
world.set_zone(stage.zone_steps({ ms => ahead(ms) }))    // minutes ahead of UTC at a time; in a browser -new Date(ms).getTimezoneOffset()
world.set_time(now)?
world.resize(1200.0, 800.0)?
world.open("screens/home", "{}", true)?

let n = world.draw()?                                 // then walk from world.node(0)
for ask in world.asks()? { … }                        // the records it reads: get them, set_rows, and draw again
```

Then, for as long as the screen is there:

| What happens | What to call |
|---|---|
| A press, a drag, words typed, a key | `set_time`, then `press` `hover` `drag` `change` `fire` `key` |
| A timer is due (`due` after each draw says when) | `tick(now)` |
| The server sends records or saved values | `set_rows` `set_row` `set_saved` |
| The server answers a change | `settled(change.n, taken)` |
| A module is new or was edited | `put`, `forget` |
| A list was scrolled, a drawing got its size | `scrolled`, `measured` |

Each says whether a draw is due. After it, look at `acts()`: what the page wants done (records changed, pages opened, words copied, …). A change
of a record already shows; the server may refuse it, and `settled(n, false)` takes it back.

`wanted()` names modules that a page or a preview asked for and that are not there. When nothing is to be done, `rest()` frees memory.

## Nodes

`world.node(id)` gives a `stage.Node`: its kind, words, properties, the numbers of the nodes in it, and what it answers to. Everything is worked
out: colours are `0xrrggbbaa`, sizes are points. A number stays with its node for as long as that is there. Compare `touched` with the
number the draw gave: when it is lower, nothing in that part has changed. `changed` is about the node alone.

`stage.Trouble` says why, and the line in the page's own source. `over` means that it was stopped for taking too much time or memory.

## Limits

A draw or a press may take 5 million steps of the engine, and the first draw of a page or one with new modules 15 million, once; a world may hold
64 MB. Past that the page is stopped with `over`, and the world goes on: the last good draw is still there and the next call starts clean.
`world.allow(steps, first)` sets other limits. A step is priced so that it takes at most about 20 ns of a processor whatever the page does: 5 million
are 21 ms in the middle and 87 at most in an optimised build, measured with 184 pages that mean no good, and up to 220 on a machine that is
very busy (vendor/README.md, "What costs steps"). Of the 1,030 pages in
`library` and `screens` a first draw takes 0.26 million steps in the middle and 4.96 at most. In WebAssembly the worst first draw is stopped after about half a
second: `node packages/stage_lab/hostile.mjs` runs `hostile.txt` there and says which page takes over a second. A page may go 44 levels deep through
what calls it back (`map`, `sort`, a getter), because WebAssembly's stack is small and one that overflows ends the client. A page cannot change what others use (`Array.prototype`, `app`, the style, a part
of the kit), has only the names of `docs/PAGES.md`, and keeps its state apart from other pages.

## Checking a page

```blood
let r = stage.check(engine, "pages/water", source, modules, now)   // modules: Map<str, stage.Module>, the kit and what it imports
for p in r.problems { p.line; p.why; p.near }                      // `There is no <Buton>`, `<Button>`
                                                                   // also `style`, the one in force, and `clock`, see below
r.words()                                                          // all of it for an agent: problems, or what it draws in words
```

It reads the page for names that do not exist, then runs it with its samples on a wide and a narrow screen and presses and types into everything
once. Steps stop what loops, but a slow regular expression takes few of them, so a host with a second thread can give `clock`, a box with the time that really passes: then a draw or press may take 3
seconds and a screen 4. Clients and the demo have none. `packages/coven/engine.blood` offers it to the server as the layer `coven.Staged`. `world.outline(100)` gives the words of any draw.
`module.facts()` and `stage.facts(source)` say what a module imports, exports and is called without running it.

## Files

| | |
|---|---|
| `stage.js` | How pages become nodes. The lab runs the same file on Node (`lab/ref`) |
| `source.blood` | `stage.js` as Blood text, made by `build.mjs`. Do not edit it |
| `stage.blood`, `check.blood` | The interface |
| `../stage_lab` | The stage as a WebAssembly module, for `lab/ref/same.mjs` and for measuring. `programs.mjs` runs random programs in it and in Node and compares them; `hostile.py` and `hostile.mjs` (WebAssembly) time the pages that mean no good |
| `vendor/psychoscript/src/page` | Lowering of JSX, typed nodes, what is drawn again and what is not, limits, time zones |
