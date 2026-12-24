<div align="center">

<img src="assets/bqtools.svg" alt="bqtools: Quake tools written in Blood" width="480">

[![Tests](https://github.com/phughesmcr/bqtools/actions/workflows/test.yml/badge.svg)](https://github.com/phughesmcr/bqtools/actions/workflows/test.yml)

</div>

https://github.com/user-attachments/assets/2c3d50bf-235f-4b53-b1b1-4cbece574320

bqtools is a set of tools for Quake's game code, written in [Blood](https://github.com/anomalyco/blood): a compiler, a virtual machine, a server that plays the levels, a client that shows them in a terminal, and translators between QuakeC and Blood.

QuakeC is the small language in which Quake (1996) keeps its monsters, doors and weapons, apart from the engine. That's why the game has had so many mods.

- **[For modders](#for-modders):** a compiler, and tests on every level.
- **[For players](#for-players):** ten waves of monsters, and a map to play on in a terminal.
- **[For Blood coders](#for-blood-coders):** a compiler, a virtual machine and a game server to read.

## Speed

![Compiling Quake's 16,100 lines of QuakeC: bqcc 6.1 ms, fteqcc 18.8, gmqcc 22.2, id's compiler 56.6](assets/compile.svg)

![Running five QuakeC programs: bqcvm takes 3.6 to 6.6 ms, and gmqcc's VM 4.6 to 9.4](assets/run.svg)

Processor time on an Apple M4 Pro. `bqcc` writes [the same bytes as id's compiler](apps/bqcc/README.md#how-close-it-is-to-qcc). The other two also optimize a little, and gmqcc's VM isn't meant to be fast.

## QuakeC, and the same in Blood

This makes a lamp flicker, in QuakeC:

```c
void() lamp_flicker =
{
	self.frame = 1 - self.frame;
	self.nextthink = time + 0.1 + random () * 0.4;
};
```

And [in Blood](examples/lamps/README.md), by `qc2b`:

```rust
priv fn lamp_flicker(mut w: World, me: qc.Entity) {
    w.ents[me].frame = 1.0 - w.ents[me].frame
    w.ents[me].nextthink = w.engine.time + 0.1 + w.engine.random() * 0.4
}
```

## Get started

You need [Blood](https://github.com/anomalyco/blood#get-started) 0.0.22, Clang 16 or later, and macOS 15 on Apple silicon, or Linux. Then:

```sh
git clone https://github.com/phughesmcr/bqtools && cd bqtools
blood build bqcc.main
blood build bqcvm.main
blood build bqserver.main
blood build qc2b.main
blood build b2qc.main
```

## For modders

| Job | Command |
|---|---|
| Compile QuakeC | `./bqcc examples/hello/progs.src -o hello.dat` |
| Run a function | `./bqcvm run hello.dat main` |
| Compile a mod in Blood | `./bqcc examples/horde/*.blood -o horde.dat` |
| Play it by a script | `./bqserver play horde.dat pak1.pak:maps/dm4.bsp script.txt` |
| Look for faults on every level | `./bqserver check mod.dat pak1.pak` |
| Find where two builds differ in play | `./bqserver compare old.dat new.dat pak1.pak` |
| Translate QuakeC to Blood | `./qc2b examples/lamps/progs.src -o /tmp/lamps` |
| And back | `./b2qc examples/lamps/*.blood -o lamps.qc` |

The levels come with Quake. `check` runs them without a player, and `compare` also with one. Running all 38 of both PAKs for ten minutes each takes an M4 Pro 1.4 seconds.

Quake's own game code, translated by `qc2b`, [plays the same](apps/qc2b/README.md#how-its-checked) on every level, if a few lines that id's compiler gets wrong are fixed first. `bqcc` [doesn't take the extensions](apps/bqcc/README.md#what-it-doesnt-take-yet) of later compilers. The experimental `b2qc` takes [part of Blood](apps/b2qc/README.md#what-a-game-can-use).

## For players

Nothing here replaces a Quake engine, and Quake's own files aren't included.

**[Horde](examples/horde/README.md)** is a mod for the engine you have: ten waves of monsters, alone or with friends. It needs the registered Quake.

```sh
./bqcc examples/horde/*.blood -o progs.dat
```

Put `progs.dat` in a folder, `horde`, beside `id1`, and start the engine with `-game horde +map dm4`.

**[bqclient](apps/bqclient/README.md)** plays a level in a terminal, as a silent map from above. It needs the levels of Quake, or of a free game such as [LibreQuake](https://github.com/lavenderdotpet/LibreQuake):

```sh
blood build bqclient.main
./bqclient pak0.pak:maps/e1m1.bsp
```

## For Blood coders

You don't need to know Quake. [The tour](TOUR.md) goes through the code, and has [notes on Blood 0.0.22](TOUR.md#notes-on-blood-0022).

### One source, three targets

[hello.blood](examples/hello/hello.blood) runs natively, as WebAssembly, and on Quake's virtual machine:

```sh
blood run hello.main

blood build hello.main --target wasm32-wasip1 -o hello.wasm
node --no-warnings examples/wasi.mjs hello.wasm

./bqcc examples/hello/hello.blood -o hello.dat
./bqcvm run hello.dat play
```

### Bounds checks that cost nothing

This is how [the VM](pkg/qcvm/machine/loop.blood) subtracts:

```rust
.SubF => globals.set_float(c, globals.float(a) - globals.float(b))
```

`a`, `b` and `c` come from the bytecode, so Blood checks each access. But they are 16-bit numbers, `globals` has room for all of those, and the compiler can tell. This is what's left on arm64:

```asm
ldr  s0, [x28, x9, lsl #2]
ldr  s1, [x28, x10, lsl #2]
fsub s0, s0, s1
str  s0, [x28, x8, lsl #2]
```

### Every level at once

[`bqserver check`](apps/bqserver/cli/check.blood) plays the levels on all cores, keeps the results in order, and silences the games:

```rust
let results = provide { qcvm.Console.Null } {
    std.tasks.par_map_dynamic(maps, 1) { map => check_level(program, file, map, seconds) }
}
```

### Bugs that shrink

[A test](pkg/qcvm/machine/expressions_tests.blood) makes up arithmetic, and the VM has to agree with Blood:

```rust
verify.compare(
    verify.TrialOptions { seed, trials: 200 },
    { mut t => draw_expression(mut t, 4) },
    // Compared as text, because NaN isn't equal to itself.
    { e => interpret(e) },
    { e => "${e.value()}" },
)
```

Swap `a` and `b` in the subtraction above, and the test shrinks the failure to `(0.25 - 0.0)`.

## What's here

This is one Blood workspace. The apps are commands to build and run, and the packages are what they share.

### Apps

| | |
|---|---|
| [bqcc](apps/bqcc/README.md) | Compiles QuakeC, or a game in Blood |
| [bqcvm](apps/bqcvm/README.md) | Runs bytecode, and lists it |
| [bqserver](apps/bqserver/README.md) | Plays levels without a screen, to test and compare games |
| [bqclient](apps/bqclient/README.md) | Plays a level in a terminal |
| [qc2b](apps/qc2b/README.md) | Translates QuakeC to Blood |
| [b2qc](apps/b2qc/README.md) | Translates some of Blood to QuakeC |

### Packages

| | |
|---|---|
| [qcvm](pkg/qcvm/README.md) | The virtual machine |
| [qcserver](pkg/qcserver/README.md) | Levels, physics and players |
| [engine](pkg/engine/README.md) | Runs a game from level to level |
| [progs](pkg/progs/README.md) | Reads, checks and writes bytecode |
| [quakec](pkg/quakec/README.md) | Parses, checks and writes QuakeC |
| [qc](pkg/qc/README.md) | Stands in for Quake's engine in tests |
| [disk](pkg/disk/) | Reads files, in a PAK or not |

[vendor/blood_syntax](vendor/blood_syntax/NOTICE.md) is a copy of Blood's own parser, for b2qc. Only bqclient reaches C, through Blood's `terminal` package. No code here uses a raw pointer.

### Examples

| | |
|---|---|
| [hello](examples/hello/hello.blood) | The smallest program, in QuakeC and in Blood |
| [lamps](examples/lamps/README.md) | A light switch, translated there and back |
| [tour](examples/tour/tour.blood) | The parts of Blood that run on Quake's VM |
| [slice](examples/slice/README.md) | A door and a dog from Quake, translated by hand |
| [horde](examples/horde/README.md) | A complete mod: ten waves of monsters |

### Bench

[bqbench](bench/README.md) times the compiler and the VM beside others, and tries random programs on all of them.

[ROADMAP.md](ROADMAP.md) says what comes next, and [CONTRIBUTING.md](CONTRIBUTING.md) how to help.

## Licence and thanks

[GPL](LICENSE), version 2 or later. [COPYRIGHT](COPYRIGHT) lists whose work this follows.

Thanks to id Software for releasing [Quake](https://github.com/id-Software/Quake) and [its tools](https://github.com/id-Software/Quake-Tools), and to those behind [FTEQW](https://github.com/fte-team/fteqw), [Ironwail](https://github.com/andrei-drexler/ironwail), [QuakeSpasm](https://github.com/sezero/quakespasm), FitzQuake, [gmqcc](https://github.com/graphitemaster/gmqcc), [QuakeC-releases](https://github.com/maddes-b/QuakeC-releases) and [Blood](https://github.com/anomalyco/blood).

Quake is a trademark of its owner. This project isn't connected with or endorsed by id Software, Bethesda or ZeniMax.
