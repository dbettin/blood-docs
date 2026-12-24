# Sanguine

A headless game engine in [Blood](https://blood-lang.org), made to be driven by programs and agents:
an ECS, fixed-step time, physics, particles, a software renderer and a JSON-lines protocol to play,
inspect, save and look at a running game. No window, no GPU, no audio.

The engine package declares `caps: []`: the compiler refuses to give it files, sockets, processes, the
system's clock or entropy. It does let the timers in `std.perf` pass, so a test checks that the engine
leaves them alone. The same seed and inputs give the same game, bit for bit, on any number of threads.

**Not for production.** Blood itself is an early pre-alpha and says so. Sanguine has been tested on
x86-64 Linux only.

## Try it

```bash
blood build hello.main -o out/hello
echo '{"id":1,"method":"hello"}' | out/hello
```

The reply lists every method with an example that works. Two more to try:

```bash
printf '%s\n' '{"id":1,"method":"step","params":{"ticks":60,"input":{"wind":2}}}' '{"id":2,"method":"render","params":{"name":"look"}}' | out/hello
```

The picture is `out/look.png`.

## Write a game

A game is a table of components, some resources, an input, and three functions.
[`examples/hello/hello.blood`](examples/hello/hello.blood) is a whole one in 75 lines:

```
@derive(sanguine.Table, sanguine.Component)
pub struct Parts { pub pos: Vec<Pos> = [], pub vel: Vec<Vel> = [], pub ball: Vec<Ball> = [] }

pub fn setup(mut s: sanguine.Sim<Parts, Yard, Input>) { .. }                       // the state at tick 0
pub fn tick(mut s: sanguine.Sim<Parts, Yard, Input>) { .. }                        // the rules
pub fn view(s: sanguine.Sim<Parts, Yard, Input>, mut scene: sanguine.Scene) { .. } // what a camera sees

pub fn main() -> u8 needs { std.sys.Stdio, std.sys.Fs, std.sys.Env } {
    provide { std.tasks.PoolTasks } { serve.run("hello", setup, view, tick) }
}
```

[`skills/sanguine/SKILL.md`](skills/sanguine/SKILL.md) is the guide to all of it, for agents and people. It
begins with the commands that set up a game of your own.

## What is here

| Where | What |
|---|---|
| `sanguine/` | the engine: worlds, commands, events, time, transforms, physics, particles, renderer |
| `sanguine/agent/` | the protocol, without any input or output of its own |
| `serve/` | runs a game over stdin and stdout |
| `examples/hello` | the smallest game, with a recorded session |
| `examples/breakout` | a game with physics, particles and a bot that wins it in a test |
| `examples/sand` | a billion grains of sand poured into a cube |
| `examples/primordia` | a black cube in which life starts by itself and evolves bodies of basic shapes |
| `examples/window` | the same world in a browser, by way of WebAssembly |
| `examples/thalassa` | a sea of particles that form bodies, feed, hunt, learn and branch into species |
| `examples/thalassa_window` | the same sea in a browser |
| `bench/` | benchmarks: `blood bench`, and `blood run --release bench.main -- pictures` |

## How fast it is

One thread of a cloud machine, medians of three rounds, 10,000 entities, in millionths of a second. The Rust
libraries ran the same work in turn with ours.

| Work | Sanguine | bevy_ecs 0.20 | hecs 0.11 |
|---|---:|---:|---:|
| add one column to another | 10.8 | 25.6 (11.0 without its change detection) | 14.1 |
| spawn, all at once | 260 | 702 | 382 |
| spawn, one by one | 826 | 1,143 | 557 |
| add a component and take it away | 817 | 1,007 | 534 |
| look up entities in mixed order | 54 | 75 | |
| spawn and despawn | 543 | 1,140 | |

Sanguine has no change detection. A copy of a world of 10,000 to go back to takes 80. With 10,000 bodies in columns the
physics takes 4.5 ms a tick, in one heap 7.9 ms. A picture of 1280×720 with 100,000 triangles takes 6.3 ms on four threads.

## Check it

```bash
blood check
blood test
```

Tests compare each fast part with a slow, obvious version of itself, explore small worlds to the last
state, feed every reader damaged input, and compare runs on different numbers of threads.
