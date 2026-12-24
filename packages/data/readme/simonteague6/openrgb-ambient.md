# OpenRGB Ambient

Match PC lighting to the colors on your screen. Toggle back to the current
Omarchy theme with a command or a bulb in the top bar.

**Status: hardware-specific working baseline.** This [Blood](https://blood-lang.org/)
package targets Omarchy on Hyprland. You can build and test the color algorithm
without RGB hardware. Running it on another PC requires matching or adapting
the device configuration below.

## How it works

- **Screen mode** captures the monitor focused at activation with `grim` at
  up to 20 Hz. A 192 × 108 grid covers the whole image. Twelve hue groups
  compete on colorfulness and screen coverage. A small preference for the
  previous hue reduces flicker. Dark scenes dim the lights.
- **Theme mode** stops capture, applies the current accent (background as
  fallback), and watches for theme changes. The keyboard and mouse stay
  steady during screen mode.
- **OpenRGB** runs as a separate user service on `127.0.0.1:6742`. Switching
  modes reuses the server and avoids repeating hardware detection.

Frames stay in memory. The application saves no screenshots or video.
See [benchmarks](docs/benchmarks.md) for timing and CPU measurements and
the [roadmap](docs/roadmap.md) for planned hardware support.

## Build and test

Install [Blood 0.0.21](https://github.com/anomalyco/blood/releases/tag/v0.0.21)
and Clang 16 or newer. Run these commands from the checkout:

```sh
blood test --release
blood check
blood lint
blood build -o lighting
```

On Omarchy, `./lighting --dry-run` prints the theme color without changing any
LEDs. The tests cover color selection, dark scenes, hue stability, invalid frames
and the theme fallback.

## Check detected controllers

With a local OpenRGB SDK server already running on `127.0.0.1:6742`, list every
controller it reports:

```sh
omarchy-openrgb devices
# or from the checkout after building:
./lighting devices
```

The command is read-only. It only negotiates SDK protocol v3 and queries the
controller inventory over loopback. It does not start OpenRGB or services,
change modes, colors or service state, capture the screen, or write files. It
needs no Hyprland session, Omarchy shell or user service manager.

Example output from a simulated SDK inventory (not a live capture):

```text
ID: 0  Name: ENE DRAM  Type: DRAM (1)  LEDs: 8  Modes: ["Direct", "Static", "Breathing"]  Direct: yes
ID: 1  Name: ENE DRAM  Type: DRAM (1)  LEDs: 8  Modes: ["Direct", "Static", "Breathing"]  Direct: yes
ID: 2  Name: Gigabyte GeForce RTX 3060 EAGLE OC V2  Type: GPU (2)  LEDs: 6  Modes: ["Direct", "Static"]  Direct: yes
ID: 3  Name: B660M AORUS PRO AX DDR4  Type: Motherboard (0)  LEDs: 12  Modes: ["Direct", "Static"]  Direct: yes
ID: 4  Name: Keychron Gaming Keyboard 1  Type: Keyboard (5)  LEDs: 4  Modes: ["Static", "Breathing"]  Direct: no
ID: 5  Name: G502 HERO Gaming Mouse  Type: Mouse (6)  LEDs: 2  Modes: ["Static", "Spectrum Cycle"]  Direct: no
ID: 6  Name: G502 HERO Gaming Mouse  Type: Mouse (6)  LEDs: 2  Modes: ["Static", "Spectrum Cycle"]  Direct: no
Total: 7
```

Each line is one controller in SDK ID order. `Type` includes the numeric
OpenRGB type, and unknown values appear as `Unknown (N)`. `Modes` lists the
advertised mode names, with `[]` when a controller advertises none. `Direct:
yes` only means the controller advertises Direct mode. Ambient screen and theme
mode still use the existing hardware selection checks under
[Tested hardware](#tested-hardware), so Direct support alone does not make a
controller eligible for ambient lighting. Control characters in names and modes
are escaped; serial numbers and hardware locations are omitted. `Total` counts
controllers. A complete snapshot, including an empty one, exits 0. An empty
inventory prints only `Total: 0`.

SDK IDs are session-local. They can change between invocations or after a
server restart or device reconnect, so rerun the command instead of reusing
old IDs.

Common recovery:

- **Connection refused:** start the local SDK server on `127.0.0.1:6742`, for
  example with `systemctl --user start omarchy-openrgb-server.service`, then
  rerun `omarchy-openrgb devices`.
- **Timed out:** check that the server is responsive and retry.
- **Changed inventory:** the snapshot was discarded after a device-list change;
  rerun the command.
- **Protocol version error:** upgrade the server to one supporting SDK protocol
  v3 (OpenRGB 1.1 in the tested setup).
- **Malformed data:** retry, then check the server version and logs. Failures
  print a diagnostic to stderr, exit nonzero and print no partial inventory.
- **`Total: 0`:** the server was reachable and reported no controllers. Check
  OpenRGB device detection and connections.

## Before installing

Check that OpenRGB can control the devices as your normal user. The service
starts its own OpenRGB process and refuses to compete with another instance.
Close the GUI and stop any existing OpenRGB server before enabling it.

The current setup uses OpenRGB 1.1 with SDK protocol v3, `grim`, `hyprctl`,
`omarchy-theme-color`, `systemd --user`, `systemd-notify`, `pgrep` and `flock`.
Executable paths follow Omarchy's layout. Wayland alone is insufficient.

### Tested hardware

This is the reference PC for the published benchmarks. The current version
still checks for these internal devices at startup.

| Role | Tested OpenRGB names | Mode |
| --- | --- | --- |
| RAM | 2 × `ENE DRAM` | Direct |
| GPU | `Gigabyte GeForce RTX 3060 EAGLE OC V2` | Direct |
| Motherboard | `B660M AORUS PRO AX DDR4` | Direct |
| Keyboard | `Keychron Gaming Keyboard 1` | Static |
| Mouse | `G502 HERO Gaming Mouse` | Static |

**Different hardware?** Compare `openrgb --list-devices` with this table.
Review `ready()` and `theme()` in [control.blood](control.blood), then
`discover()` in [openrgb.blood](openrgb.blood). Startup checks names and
streaming checks controller types and counts. A different inventory can
prevent startup. Rebuild after editing.

## Install on a matching system

For a fresh installation, the following copies the executable and user units,
then starts OpenRGB and applies the theme. Check for existing files with the
same names before installing.

```sh
install -Dm755 lighting "$HOME/.local/bin/omarchy-openrgb"
install -Dm644 -t "$HOME/.config/systemd/user" systemd/*.service systemd/*.path
systemctl --user daemon-reload
systemctl --user enable --now omarchy-openrgb-server.service omarchy-openrgb.path
```

With `~/.local/bin` on `PATH`:

```sh
omarchy-openrgb           # Toggle screen and theme modes
omarchy-openrgb on        # Follow the focused monitor
omarchy-openrgb off       # Restore the current theme
omarchy-openrgb status    # Show server and capture service state
omarchy-openrgb devices   # List controllers from a running local SDK server
```

### Optional Omarchy bulb

`openrgb.ambient` is the Omarchy widget ID. The widget invokes the same command
and watches service state. Omarchy requires a regular plugin directory.

```sh
mkdir -p ~/.config/omarchy/plugins
cp -a integrations/omarchy/openrgb.ambient ~/.config/omarchy/plugins/
omarchy plugin validate ~/.config/omarchy/plugins/openrgb.ambient
omarchy bar put openrgb.ambient --section right
```

## Source map

| Path | Purpose |
| --- | --- |
| [main.blood](main.blood) | Frame capture, PPM validation and timing |
| [color.blood](color.blood) | Grid sampling and hue scoring |
| [openrgb.blood](openrgb.blood) | SDK connection, protocol and LED updates |
| [discovery.blood](discovery.blood) | Bounded read-only SDK discovery |
| [inventory.blood](inventory.blood) | Read-only controller listing and text escaping |
| [control.blood](control.blood) | Commands, monitor choice, readiness and theme sync |
| [systemd/](systemd/) | User services and theme watcher |
| [integrations/omarchy/](integrations/omarchy/) | Optional top-bar widget |

## Verification

Verified on 2026-12-24 with Blood 0.0.21. The sample output above is checked
against a simulated SDK inventory by `tests/devices.py`; no live hardware was
accessed.

- `blood test --release`: 4 tests passed.
- `blood check`: ok.
- `blood lint`: 0 findings.
- `blood build -o lighting`: built.
- `./tests/devices`: 14 tests passed in isolated network namespaces. The
  simulator rejects any request beyond protocol negotiation and inventory
  queries, and blocked OpenRGB, systemctl, grim and Hyprctl stubs were never
  called. Failures produced actionable stderr, nonzero status and empty stdout.
- `.agents/skills/verify-omarchy-openrgb/verify-dry-run`: PASS.
- Optional read-only comparison with OpenRGB's own detailed device listing:
  **unperformed** (live server and hardware access were not authorized).

## License

[MIT](LICENSE)
