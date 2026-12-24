# qcserver

The rules of Quake around [qcvm](../qcvm/README.md), as a library: levels, monsters, physics, doors, weapons and players. It draws nothing, plays no sound and opens no file. Its host gives it levels and what players do, and gets back what they see, as values, and what happens, as events.

[bqclient](../../apps/bqclient/README.md) plays it in a terminal, and [bqserver](../../apps/bqserver/README.md) runs id Software's levels without a screen. It has no saved games, cheats, translations or network.

## Using it

```text
let server = qcserver.Server.new(progs.Program.from_bytes(program)?)
let player = server.join("ranger", 0)?
let _ = server.enter_level("e1m1", qcserver.Level.from_bytes(bsp)?)?
loop {
    server.set_input(player, qcserver.Input { forward: 400.0 })?
    let failures = server.frame(qcserver.FRAME)?
    for event in server.take_events() { .. }    // sounds, text, explosions, damage
    let view = server.view(player)?             // where everything is, health, ammunition
    server.end_flashes()
    if server.request is .Some(request) { .. }  // load that level, and call `enter_level` again
}
```

Boxes of ammunition and health are levels of their own, in files like `maps/b_shell0.bsp`. Before `enter_level`, `server.missing_models(level)` says which of those it could use, and `add_brush_file` gives it one.

The caller provides a `qcvm.Console` for what programs print. [engine](../engine/README.md) finds the files and keeps such a loop going from level to level. [bqclient/play/session.blood](../../apps/bqclient/play/session.blood) is a small host around that.

There is room for one player, or up to 16 after `server.command("maxplayers 16")`, which has to come before the first level.

## Differences from FTEQW that can matter

The game plays as in [FTEQW](https://github.com/fte-team/fteqw), in single player and with its default settings. To check that, I patched FTEQW's dedicated server to print 50 fields of every entity after each frame, and ran id's 32 single-player levels in both: for 100 seconds without a player, and with one who follows a script until it or the level ends, which is 9 to 99 seconds. All the numbers agreed to within 0.01, and the rest was the same.

These are the differences:

- `random()` has a fixed seed, so runs repeat exactly.
- A fault in one entity's code is recorded and the level goes on. FTEQW ends the game.
- Client code (`csprogs.dat`) doesn't run, and many builtins that only FTEQW or DarkPlaces have are faults. `checkextension` only admits to what works.
- There is room for 16 players at most, and exactly as many as `maxplayers` says.
- The `pause` command goes to the host.
- In messages that a program writes itself, places reach 4096 units from the middle, as in Quake. FTEQW goes further on a level that is larger.

## The files

| Folder | What's in it |
|---|---|
| [server.blood](server.blood) | The server, and which part of it answers each builtin |
| `world/` | The level: its shape, the entities it starts with, and who is where in it |
| `physics/` | How things move |
| `game/` | Starting levels, running frames, players |
| `view/` | What a player sees |
| `messages/` | The bytes that programs write to players, turned into events |
| `builtins/` | What programs ask of a level |
| `testing/` | What the tests share |
