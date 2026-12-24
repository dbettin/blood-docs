# engine

A game that runs from level to level, as a library. [qcserver](../qcserver/README.md) has the rules but opens no file. This finds the program, the levels and the models that they need, loose or in PAKs, and keeps the game going.

[bqclient](../../apps/bqclient/README.md) puts a screen and a keyboard around it, and [bqserver](../../apps/bqserver/README.md) plays by a script.

## Using it

This program walks forward for a minute, from level to level if there's an exit in the way. Its package has `engine`, `qcserver` and `qcvm` among its `deps`, and it runs beside Quake's `id1` folder:

```rust
namespace walk

/// Walks forward for a minute, and prints which level that ends on.
pub fn main() fails { engine.Error, qcvm.Fault.Kind } {
    provide { std.sys.Host, qcvm.Console.Stdout } {
        let map = std.path.OsPath.from_str("id1/pak0.pak:maps/start.bsp")
        let .Some(program) = engine.find_program(map) else { return std.sys.Stdio.eprintln("no progs.dat") }
        let game = engine.Game.new(engine.read_program(program)?, engine.GameFiles.new(program, map))
        let player = game.server.join("ranger", 0)?
        let _ = game.enter(engine.level_name(map))?
        while game.clock < 60.0 {
            game.server.set_input(player, qcserver.Input { forward: 400.0 })?
            let _ = game.frame(qcserver.FRAME)?
            if game.wanted_level() is .Some(next) { let _ = game.enter(next)? }
        }
        std.sys.Stdio.eprintln("ended on ${game.map}")
    }
}
```

- **The host is in charge.** It says how much time goes by, sets what the players do with `game.server`, takes the events from there, and decides when to go to the level that the game wants.
- **A bad level doesn't end a game.** `enter` starts the new level in a copy of the server, and only a level that works takes the place of the old one. If a file is missing or damaged, `enter` fails, and the game can run on where it was.
- **Errors are values.** `message()` says in words what an `engine.Error` is about.

## Where it looks

A level is looked for in the game folder of the first level, then in that of the program, then in `id1` beside the first level's folder. In each, loose files come before PAKs, and `pak1.pak` before `pak0.pak`. The first level itself can be anywhere.

`find_program` is for a level that comes without the name of a program. It takes the `progs.dat` of the level's own game, or else that of `id1`.

## The files

| File | |
|---|---|
| [engine.blood](engine.blood) | `Game`: entering levels and running frames |
| [files.blood](files.blood) | `GameFiles`: finding and reading what a game needs |
| [error.blood](error.blood) | Why a game can't go on |
