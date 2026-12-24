# sennctl

Controls Sennheiser MOMENTUM 5 headphones from Linux: noise control, equalizer, settings and connected devices.
Written in [Blood](https://github.com/anomalyco/blood). There are two programs:

- `sennctl`, for the terminal, for scripts and for a line in Waybar
- `senn-popup`, a window under the bar with the same controls: see [popup/README.md](popup/README.md)

![The terminal interface: settings and devices on the left, the equalizer on the right](screenshots/terminal.png)

> **Only for the MOMENTUM 5 with firmware 6.21.5.** On other firmware it shows everything and changes nothing.
> Unofficial, and not connected to Sennheiser.

## Install

This is about `sennctl`; the popup needs it too, and has [its own steps](popup/README.md#install).

You need a 64-bit x86 Linux from about 2022 or later (glibc 2.34), BlueZ with `bluetoothctl` (`bluez-utils` on Arch,
`bluez` on Debian and Fedora), and the headphones paired.

Download `sennctl-VERSION-linux-x86_64.tar.gz` from the
[latest release](https://github.com/binoverfl0w/sennctl/releases/latest), then:

```sh
tar xzf sennctl-*-linux-x86_64.tar.gz
install -Dm755 sennctl-*-linux-x86_64/sennctl ~/.local/bin/sennctl
```

GitHub builds the release from this source. To check that yours is one of those:
`gh attestation verify sennctl-*.tar.gz --repo binoverfl0w/sennctl`

### From source

This needs [Blood](https://github.com/anomalyco/blood#install) 0.0.19 in `~/.blood/bin` or on the path, and Clang 16
or newer.

```sh
git clone https://github.com/binoverfl0w/sennctl
cd sennctl
./build.sh --install    # builds bin/sennctl and links ~/.local/bin/sennctl to it
```

## Use

```sh
sennctl                 # terminal interface
sennctl help            # commands
sennctl mode adaptive
sennctl eq warm
sennctl --demo          # simulated headphones; works with every command
```

## Other programs

They can control the headphones through `sennctl serve`, which speaks JSON: see
[protocol/PROTOCOL.md](protocol/PROTOCOL.md). The popup is one of them.

`sennctl bar` prints a line for a Waybar `custom` module whenever something changes; `examples/` has the settings
and styles for it. Its classes: `off`, `adaptive`,
`custom`, `low` (15% or less), `waiting` (connected, not read yet), `idle` (away, with empty text).

The headphones accept one control connection at a time. Whichever program holds it leaves its readings in
`$XDG_RUNTIME_DIR/sennctl-bar.json`, and the bar reads that. So two of them, such as the terminal interface and
`serve`, cannot be used at the same moment; the second one says so.

## Equalizer presets

The headphones store eight gains, not names; the presets belong to the phone app. Neutral and Audiophile are built
in with their recorded gains. The app's other curves are not published, so collect them once:

```sh
sennctl eq learn    # tap each preset in Smart Control Plus when its name appears
```

They are kept in `~/.config/sennctl/presets`, one `name = gains` a line, and then show up everywhere. `sennctl eq save
NAME` adds the current curve. Warm, bright, vocal and vshape are this project's own.

## Devices and Multipoint

The terminal interface and `sennctl devices` list the paired devices; connect or disconnect them there.
Limits: this computer is never disconnected, a playing device is not either, and a new one needs a free connection.

Turning Multipoint off makes the headphones drop one of two connected devices, and which one is their choice: it can
be this computer. The terminal interface therefore asks twice.

## Files

| Path | What it does |
|---|---|
| `protocol/` | What both programs share: the headphones' state, the changes that can be asked for, the JSON lines |
| `sennctl/device/` | The headphones: packets and the list of commands that are never sent (`gaia`), the Bluetooth socket (`rfcomm`), the connection as the rest sees it (`link`), reading and changing settings (`headset`), a simulated headset for tests and `--demo` (`fake`) |
| `sennctl/session/` | The task that keeps the connection for the terminal interface and `serve` |
| `sennctl/commands/` | The command line: parsing (`cli`), carrying out (`run`), printing (`text`), collecting curves from the phone app (`learn`) |
| `sennctl/ui/` | The terminal interface |
| `sennctl/waybar/` | The Waybar line, and the reading it shares with the other programs |
| `sennctl/serve.blood` | JSON for other programs |
| `sennctl/presets.blood` | Saved equalizer curves |
| `popup/` | The popup |
| `examples/` | Settings and styles for Waybar and Hyprland |

The popup's files are in [its README](popup/README.md#files). `pkg/` holds copies of Blood's packages;
`pkg/README.md` says why.

Run `blood check`, `./build.sh` and `blood test` after edits. One test runs `bin/sennctl` with simulated headphones, so
that the two programs cannot drift apart unnoticed.

## Safety

Settings are only changed on firmware 6.21.5; any other version is read-only. Commands that reset, power off,
reboot, update or unpair the headset are refused before they reach the socket. Of the chip maker's own commands
only the Multipoint switch can be sent.

## Thanks

What is known about the protocol comes from
[momentum-5-control](https://github.com/Asfax03L/momentum-5-control) and
[sennheiser-desktop-client](https://github.com/Oein/sennheiser-desktop-client/blob/main/PROTOCOL.md).

## License

[MIT](LICENSE)
