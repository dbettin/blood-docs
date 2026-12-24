# Pocket voice recorder, in Blood

A port of [pocket-voice-recorder](https://github.com/jimmystridh/pocket-rs) (Rust, commit `1e5e3b4`) to
[Blood](https://github.com/anomalyco/blood): the library, the `pocket` command and the Pocket Tray menu bar app, for macOS.
It reads the same configuration, writes the same files, and speaks the same protocol on the agent's
socket, so commands of either version work with an agent of the other.

| Folder | What it is |
|---|---|
| `pocket/` | The library: protocol, sessions, downloads, store, repair, WiFi transfer, agent, and a simulated device |
| `bluetooth/` | CoreBluetooth, behind the library's `Radio` and `Gatt` services |
| `cli/` | The `pocket` command |
| `tray/` | The menu bar app |
| `tray-bundle/` | Makes `Pocket Tray.app` |
| `bench/` | Workloads for comparing with the Rust version, and an agent for a simulated device |
| `vendor/` | Blood's `objc` and `toml` packages |

## Build

Needs Blood 0.0.19 and the Xcode command line tools.

```sh
mkdir -p build
blood build pocket_cli.main -o build/pocket
blood run pocket_tray_bundle.main -- build     # build/Pocket Tray.app
```

The bundler refuses to write into an Applications folder: copy the app there yourself. The app has its
own bundle identifier (`io.github.jimmystridh.pocket-tray.blood`), so macOS asks for Bluetooth access
for it separately.

Only one agent can hold the device. Quit the Rust Pocket Tray before starting this one.

### In place of the Rust app

To run this one at login instead of the Rust app, copy it to `~/Applications/Pocket Tray Blood.app` and give
it a launch agent of its own, here `com.jimmystridh.pocket-tray-blood`. The Rust app can stay installed with
its agent disabled. To go back to it:

```sh
launchctl bootout gui/$(id -u)/com.jimmystridh.pocket-tray-blood
launchctl disable gui/$(id -u)/com.jimmystridh.pocket-tray-blood
launchctl enable gui/$(id -u)/com.jimmystridh.pocket-tray
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.jimmystridh.pocket-tray.plist
```

After the Mac has slept, macOS can keep the connection to the Pocket while telling the app that Bluetooth
went off. The Pocket then does not advertise, and looks out of range. The app starts a new Bluetooth
session when the adapter is back, which ends that connection.

`pocket-tray demo` shows a made-up Pocket, without Bluetooth; `pocket-tray demo rehearse` also clicks
through the menu and quits.

## Test

```sh
blood test pocket        # or bluetooth, cli, tray, tray-bundle
```

Nothing in these tests needs a device, Bluetooth, WiFi or the user's files. Four more run against a real
Pocket, and pass without doing anything unless `POCKET_HW=1`. They only read from the device. Quit
Pocket Tray first, and run them one at a time, which is what `BLOOD_JOBS=1` is for:

```sh
export POCKET_ADDRESS=… POCKET_SESSION_KEY=…
POCKET_HW=1 BLOOD_JOBS=1 BLOOD_NO_VERDICT_CACHE=1 blood test --show-output bluetooth/hardware_tests.blood
```

To try commands without a device, serve a simulated one and point `pocket` at it:

```sh
blood build pocket_bench.main -o build/bench
mkdir -p /tmp/sim && build/bench agent /tmp/sim &
POCKET_AGENT_SOCKET=/tmp/sim/agent.sock POCKET_ADDRESS=SIM-POCKET-0001 \
  POCKET_SESSION_KEY=SIMKEY0123456789 build/pocket list
```

Results against the Rust version are in [BENCHMARKS.md](BENCHMARKS.md).

## Not proven yet

- WiFi transfer against a real Pocket, and joining its network with `networksetup`.
- Deleting after download, from a real Pocket. It relies on verified copies, and Blood's SHA-256 is
  unaudited; its results match the Rust version's on everything compared. Deleting one recording from the
  menu has worked.
- The app's notifications and its "Open at login" menu item.

## License

[MIT](LICENSE), as the Rust version, which is itself a port of pocket-libre. `vendor/` has Blood's
[MIT license](vendor/LICENSE).
