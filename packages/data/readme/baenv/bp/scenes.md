<a href="https://bp.nineheavens.online"><img src="docs/banner.gif" width="100%" alt="A drop of blood and the word PRESSURE hang in the night. Below, a red car crosses a rope bridge and drives through a wall of crates"></a>

**BP** is 2D physics for games, written in [Blood](https://blood-lang.org).<br>
Tall stacks **stay up**, fast bullets **stop at walls**.<br>
Replays match **bit for bit**, native or in the browser.

**[drive it](https://bp.nineheavens.online)** &nbsp; **[play Pressure](https://bp.nineheavens.online/game)**, a game made with it

## Use it

```sh
blood pkg add github:baenv/bp@v0.1.0 --path bp
```

```blood
let world = bp.World.new(bp.Settings {})

let floor = world.add(bp.Body { kind: .Fixed })?
world.attach(floor, bp.Shape.block(50.0, 1.0)?, bp.Skin {})?

let crate = world.add(bp.Body { at: bp.vec(0.0, 6.0) })?
world.attach(crate, bp.Shape.block(0.5, 0.5)?, bp.Skin { friction: 0.4 })?

world.step(1.0 / 60.0)
for blow in world.blows() { thud(blow.at, blow.speed) }

let saved = world.clone()    // all of it; assign it back to return to this moment
```

Needs Blood 0.0.21 and nothing else.

## What is in it

| | |
|---|---|
| shapes | balls, capsules, boxes, convex polygons, ground lines, boards solid from above only. `Shape.split` cuts outlines that fold in |
| bodies | fixed, driven, free. they sleep at rest. `bullet` for small fast things |
| joints | `Pin` `Slide` `Rod` `Rope` `Wheel`, with limits, motors and springs. `grab` for a pointer |
| events | `touched` `parted` `blows`, with place and speed |
| questions | `ray` `sweep` `overlaps` `at_point` |
| time | `clone` `checksum` `to_bytes` `from_bytes` |

After `reserve`, no step asks for memory. Bad numbers come back as errors.

## Racing Rapier

<img src="docs/race.png" width="100%" alt="BP against Rapier in eight scenes in Chrome's engine: level in two, 1.08 to 1.50 times faster in six">

Wasm in Chrome's engine, one thread, scenes picked by us. All numbers, native ones too: [bench](bench/README.md).

## Where it loses

- **threads**: Rapier uses many cores, BP uses one.
- **3D**: Rapier has it, BP does not.
- **age**: Rapier runs in many real games. BP is new.
- **bits**: equal between builds of one version of BP. A new version may move things differently.
- **speed**: moving bodies pass through each other when fast, unless one is a `bullet`.

## Pressure

<a href="https://bp.nineheavens.online/game"><img src="docs/pressure.gif" width="100%" alt="A drop of blood steps on a plate, and a wrecking ball swings into a stack of crates"></a>

Five rooms in [500 lines](game), with nothing but the public side of BP. Hold a key to turn time back.

## Build it

```sh
blood check && blood test
tools/rapier/build.sh && ./build.sh    # both pages, into build/site; needs cargo with wasm32-unknown-unknown
```

MIT. Learned from [Box2D v3](https://github.com/erincatto/box2d) and [Rapier](https://github.com/dimforge/rapier).
