# qc

The engine, as a game in Blood sees it. A game takes this where QuakeC has `self`, `time` and the builtins, and so it runs and is tested as ordinary Blood, without a VM. [bqcc](../../apps/bqcc/README.md) compiles the same game for one, and there the real engine does all of this.

A test can play a game for as long as it likes, and then look at everything:

```text
let w = World.new()
let dog = w.spawn()
monster_dog(mut w, dog)
for _ in 0..100 { w.frame(0.05) }
assert w.ents[dog].enemy == qc.WORLD      // nobody to bite
```

| File | |
|---|---|
| [engine.blood](engine.blood) | `Engine`: its globals, its constants, and the builtins that need nothing of the game's |
| [game.blood](game.blood) | `Game`, the trait that a game's world has, and the builtins that work on its entities |
| [physics.blood](physics.blood) | How things move in a frame |
| [body.blood](body.blood) | `HasBody`, which a game's entities derive |
| [number.blood](number.blood) | Builtins that only work something out |
| [vector.blood](vector.blood) | `Vec3`, QuakeC's `vector` |

## It isn't Quake

It does as much of the engine's part as the games here need:

- The level is a flat floor. Things fall to it, bounce on it and walk about on it as they do in Quake. [A test](../../apps/bqserver/testing/stand_in_tests.blood) lets random things go here and on a server, and compares them.
- There's nothing else to bump into. Monsters walk straight to their goal, everyone sees everyone, and a rocket goes through whoever it's fired at. When two things should touch, a test calls `touch`.
- Nobody plays, so a player only moves when a test moves it.
- `random` gives the numbers that a test puts in `randoms`, over and over.
- What a player would see and hear is written down in `events`, and what's printed in `console`.

To run a game on Quake's own levels, compile it and use [bqserver](../../apps/bqserver/README.md) or an engine.

## A game of your own

[hello](../../examples/hello/hello.blood) has no entities and only takes the `Engine`. For a game that has them, copy [the slice's world.blood](../../examples/slice/world.blood), which implements `Game`, and put `@derive(qc.HasBody)` on what it keeps for each entity: that gives `qc` the fields that the engine works on, and tells you if one is missing. `qc2b` writes all of this itself. The package needs this one:

```blood
deps: [Dep { name: "qc", caps: [.Stdio] }]
```
