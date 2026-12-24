# Bird's Rally

A top-down pixel art combat racer for one to six pilots. Play on a shared screen, over a LAN or online. Draft a rival through a bend, slip past on the inside, then leave an egg mine behind. The game fills every open seat with a CPU bird, so even a solo race starts with six contenders.

**[Download v1.1.0 for Windows and Linux x64](https://raw.githubusercontent.com/TimothyMeadows/birds-rally/main/downloads/BirdsRally-v1.1.0.zip)** · [LAN setup](#lan-and-online-play) · [Watch 37 seconds of gameplay](https://raw.githubusercontent.com/TimothyMeadows/birds-rally/main/docs/media/BirdsRally-Gameplay.mp4) · [Checksums](downloads/SHA256SUMS.txt) · [Build from source](#build-from-source)

![A cardinal in flight goggles at sunset on the Bird's Rally title screen](docs/media/title-v11.png)

## Get airborne

Extract the ZIP. Launch `BirdsRally.exe` on Windows 10 or 11, or run `./BirdsRally-linux-x64` on Linux. Keep `Slipstream.wav` beside the executable for music. The Windows build is unsigned. Linux requires glibc 2.34+, X11 or XWayland, and libasound. If your unzip tool drops execute permissions, run `chmod +x BirdsRally-linux-x64`.

For a solo race, press **Enter three times**. Hold **Up** to fly, steer with **Left** and **Right**, fire with **Z**, and dive with **X**. Release the steering controls and your bird follows the course. F11 toggles fullscreen.

[![Watch the gameplay video with all five tracks, weapons and two local pilots](docs/media/lap.png)](https://raw.githubusercontent.com/TimothyMeadows/birds-rally/main/docs/media/BirdsRally-Gameplay.mp4)

*Select the race image to play or download the [gameplay video](docs/media/BirdsRally-Gameplay.mp4). Recorded in v1.0.0, it shows a two-player local race and highlights from all five tracks.*

## Meet the flock

The cardinal, blue jay, kestrel, parakeet, owl and galah each have their own silhouette, colors and racing gear. The flight preview enlarges the actual overhead sprites so you can see the feathers retract on each wingbeat.

![Animated in-game portraits and overhead flight sprites of all six pilots](docs/media/BirdsRally-Flight.gif)

## How a race works

- **Quick Race** lets you pick a circuit and fly three laps. Rematches rotate the starting order.
- **Sky Cup** takes the same flock through all five courses. Finishers earn 10, 7, 5, 3, 2 or 1 point. A DNF earns zero. The final heat breaks ties. Cup progress lasts for the current session.
- **Drafting** gives you speed and refills boost while you follow close behind a rival. Each of the first two completed laps also restores up to 20 boost.
- **Combat** costs time. A knocked-out bird returns after 1.3 seconds with full health and temporary protection. The green bar tracks health and the cyan bar tracks boost.
- **The finish** starts a 20-second countdown when the leader crosses the line. Each race has a three-minute limit.

## LAN and online play

One pilot hosts and up to five others join from separate computers. The CPU flies every open seat. Use the same version on all machines.

| Choose a mode | Ready on the grid |
| --- | --- |
| ![Network menu with Quick Race, Sky Cup and Join](docs/media/network.png) | ![Host and five guests ready at Cedar Rush](docs/media/room.png) |

1. **Host** — Choose **LAN + Online** and then **Host Quick Race** or **Host Sky Cup**. Pick a track for Quick Race. Share your reachable IPv4 address and the six-digit code on the grid.
2. **Guests** — Choose **LAN + Online → Join a Room**. Type the address, then the code, and press **Enter**. Each address group has three digits, so `192.168.1.7` fits as `192.168.001.007`. Periods complete short groups. You can also move with Left and Right and change digits with Up and Down.
3. **Equip** — Press **Z** or **A** on a controller to open The Roost. Change your bird, weapon or training, then press **Enter** or **Start** to return. Editing a loadout clears that guest’s ready flag.
4. **Fly** — Guests press **Enter** or **Start** to ready up. The host presses the same button to begin. Only the host can pause or advance to the next race. Guests can leave with **Esc** or controller **Start** during a race and confirm.

### Connecting across networks

On a LAN, use the host computer’s local IPv4 address. For internet play, the host must be reachable on **TCP 42860**. You can use a shared virtual LAN or a reachable public IPv4 address with port forwarding where needed. There is no matchmaking service, relay or automatic port mapping. The room uses unencrypted TCP and a shared code. Play with people you trust.

### When a pilot drops out

An NPC takes over when a guest disconnects or stops sending controls for a second. To reclaim the bird, keep the game running and rejoin with the same address and code. The lobby holds a disconnected seat for 15 seconds before another player can take it. New pilots can join before a cup starts or between Quick Races. During a race or an active cup, only returning guests can reconnect. Closing the host ends the session.

<details>
<summary>Follow a network race from joining to the finish</summary>

| Joining by IPv4 and room code | Ready as the galah |
| --- | --- |
| ![Guest entering the test room on loopback](docs/media/join.png) | ![P6 ready with five other pilots](docs/media/guest.png) |
| ![P6 drafting in the middle of the pack](docs/media/network-race.png) | ![The CPU takes over the third seat](docs/media/takeover.png) |
| ![P3 returns to the kestrel in flight](docs/media/rejoin.png) | ![Galah wins a rematch with all six finish times recorded](docs/media/network-results.png) |

</details>

## Shared-screen multiplayer

The device that confirms a mode hosts the lobby. On the grid, other players press Fire to join or Dive to leave. The host highlights a pilot and presses Fire to open The Roost. Confirm launches the race. A disconnected controller hands its bird to the CPU until the device slot reconnects.

| Action | Keyboard 1 | Keyboard 2 | Xbox-style pad |
| --- | --- | --- | --- |
| Throttle / brake | ↑ / ↓ | W / S | RT / LT or D-pad up / down |
| Bank | ← / → | A / D | Left stick or D-pad |
| Fire / join / edit | Z | F | A |
| Dive / back | X | G | B |
| Confirm / start | Enter | Tab | Start |
| Pause | Esc, or Enter as host | Tab as host | Start or Back as host |

On Windows, six local players can use the two keyboard layouts and four XInput controllers. Linux reads up to six Xbox-style joystick devices at `/dev/input/js0` through `/dev/input/js5`. Some keyboards limit simultaneous key presses. Check the seat labels before you launch.

| Starting grid | The Roost |
| --- | --- |
| ![Two pilots and four CPU racers](docs/media/lobby.png) | ![Assigning training points to a kestrel](docs/media/nest.png) |

## Five circuits

| Course | Racing line | Track |
| --- | --- | --- |
| **Cedar Rush** | Draft down the long straight and cut inside above the lodge. | ![Forest river and track](docs/media/course-1.png) |
| **Azure Keys** | Save your dive for the long run along the eastern shore. | ![Island circuit](docs/media/course-2.png) |
| **Cinder Crown** | Leave room for the second turn beside the volcano. | ![Volcanic course](docs/media/course-3.png) |
| **Frostbite** | Ease off at the hairpins, then accelerate along the southern straight. | ![Snow and ice hairpins](docs/media/course-4.png) |
| **Neon Narrows** | Watch the chevrons through the rooftop switchback. | ![City circuit at night](docs/media/course-5.png) |

## Loadouts and pickups

Every pilot starts with three training points and earns two more between cup rounds. Each upgrade takes up to three points. In The Roost, press Right to train and Left to refund. You can change weapons for free between races. Before round one, you can swap birds with a CPU pilot.

| Upgrade | Effect | Weapon | Best use |
| --- | --- | --- | --- |
| Wings | Higher top speed | Quill Gun | Sustained fire on a straight |
| Tail | Quicker steering | Briar Fan | Three shots across a pack |
| Down | 20 more health per rank | Sun Seeker | Chase an opponent ahead |
| Heart | 20 more boost per rank | Egg Mines | Leave a trap behind you |
| Talons | 10% shorter base cooldown per rank | Thunderclap | Hit nearby birds with an expanding wave |

Power-ups activate as you fly through them. A new token appears after 3.75 seconds. **Tailwind** adds speed, **Bubble** blocks hits, **Nectar** restores up to 50 health and refills boost, **Frenzy** doubles the firing rate, and **Magnet** draws pickups from farther away.

## Screen gallery

<details>
<summary>Course selection, controls, six-seat test, race and results</summary>

| Select a course | Flight guide |
| --- | --- |
| ![Course selector](docs/media/menu-1.png) | ![Flight guide](docs/media/menu-7.png) |
| ![Six simulated controllers joined](docs/media/six-seats.png) | ![Countdown at Azure Keys](docs/media/start.png) |
| ![Flying through the islands](docs/media/run.png) | ![Pause screen](docs/media/pause.png) |
| ![Azure Keys standings](docs/media/results.png) | ![Neon Narrows results](docs/media/podium.png) |

</details>

<details>
<summary>Pixel art, portraits and flight poses</summary>

![Original v1.0.0 title screen](docs/media/title.png)
![Portrait sheet](docs/media/portraits.png)
![Overhead flight directions](docs/media/flight-poses.png)
![Sunset over the mountains](docs/media/course-0.png)

</details>

## How it's built

The game, artwork routines, project manifests and tests are **100% Blood 0.0.19**. The simulation advances at 60 ticks per second. The renderer paints a 768 × 432 pixel buffer and scales it to the window. The operating system supplies display, input, audio and TCP sockets. The separate instrumental soundtrack was created with Sound.

In a network room, the host handles movement, hits, pickups, NPCs and standings. Each guest sends controls and equipment choices for one seat. The host sends a snapshot every third tick and whenever the screen changes. Between snapshots, guests run up to two ticks of the same physics to keep motion smooth. The next snapshot corrects each guest’s view.

| Area | Source |
| --- | --- |
| Screens, player seats and championship | [game.blood](Source/rally/game.blood) |
| Steering, combat, NPCs and scoring | [race.blood](Source/rally/race.blood) |
| Closed curves and road surfaces | [routes.blood](Source/rally/routes.blood) · [course_art.blood](Source/rally/course_art.blood) |
| Portraits, wing animation and backgrounds | [birds.blood](Source/rally/birds.blood) · [scenery.blood](Source/rally/scenery.blood) |
| Room setup, controls and reconnection | [room.blood](Source/rally/room.blood) · [network.blood](Source/rally/network.blood) · [net_art.blood](Source/rally/net_art.blood) |
| TCP transport and state encoding | [sockets.blood](Source/rally/sockets.blood) · [stream.blood](Source/rally/stream.blood) · [wire.blood](Source/rally/wire.blood) |
| Multiplayer tests | [Six pilots](Source/rally/session_tests.blood) · [Sky Cup](Source/rally/cup_test.blood) |
| Native platform interfaces | [Win32](Source/rally/win.blood) · [X11](Source/rally/x11.blood) · [ALSA](Source/rally/music.blood) |

## Build from source

Install [Blood 0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19). From the repository root, enter the workspace and check the code.

```sh
cd Source
blood check
blood test --release --timeout 60
```

On Linux with Clang and the X11 and ALSA development libraries installed, run `blood build birdlinux.main --release -o ../BirdsRally-linux-x64`.

On Windows with the [Blood Windows toolchain](https://github.com/anomalyco/blood/blob/v0.0.19/docs/windows-bootstrap.md), run `blood build birdwin.main --release -o ../BirdsRally.exe`. For the same CPU baseline as the packaged binaries, set `BLOOD_CPU` to `generic` before building. Use release mode with this compiler version.

## Release checks

All 24 tests passed in release mode with guards enabled. Six separate Linux game processes joined one room over loopback TCP on virtual X displays. A guest left and reclaimed the same bird during a race. All six windows showed identical results after a rematch. A separate test completed a five-round Sky Cup with one host, one guest and four NPCs. Physical LAN and public internet play, Windows gameplay and physical controllers remain untested. The Windows x64 GUI binary was cross-compiled from Blood-generated LLVM IR and its imports were checked.

[Download v1.1.0](https://raw.githubusercontent.com/TimothyMeadows/birds-rally/main/downloads/BirdsRally-v1.1.0.zip) · [Previous shared-screen build v1.0.0](https://raw.githubusercontent.com/TimothyMeadows/birds-rally/main/downloads/BirdsRally-v1.0.0.zip) · [SHA-256 checksums](downloads/SHA256SUMS.txt)

[MIT license](LICENSE) · [Compiler and runtime notices](Notices)
