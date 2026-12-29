# <img src="brand/logo.png" alt="blood-wayland" width="620">

[![CI](https://github.com/Levi1Queda/blood-wayland/actions/workflows/ci.yml/badge.svg)](https://github.com/Levi1Queda/blood-wayland/actions/workflows/ci.yml)

**blood-wayland 0.1.7 · Headless Checks** is a Wayland SDK for [Blood](https://github.com/anomalyco/blood) on Linux x86-64.
Open windows, handle input, build a nested compositor or generate just the
bindings for a custom protocol. libwayland remains the default transport.
The runtime distributes Blood source, with C confined to test peers.

[Release notes](CHANGELOG.md) · [Migration guide](docs/MIGRATION.md)

Try the [official Blood UI](docs/UI-ADAPTER.md) with two independent windows.
The [headless demo](examples/desktop-bridge.sh) edits a title, changes focus,
resizes the counter 100 times and brings it back when its second output
powers off. It verifies the rendered pixels on private Wayland sockets.

![Blood Desktop moves Notes and Paint, draws a heart and shows Wpet walking](docs/showcase/desktop.gif)

The desktop replays Super-drag and brush strokes in a private compositor.
Panel, Paint, Notes and [Wpet](https://github.com/Levi1Queda/Wpet) render the four surfaces.
[Full-size capture](docs/showcase/desktop.png) · [Reproduce](docs/APPS.md#capture-a-private-desktop) · [Scope and limits](docs/PROTOCOLS.md)

## Quick start

Use [Blood 0.0.26](https://github.com/anomalyco/blood/releases/tag/v0.0.26),
Clang 16+, Git, Bash, pkg-config, the Wayland client and server development
files and wayland-protocols. The workspace pins Blood 0.0.26. The
optional bwl front end uses Python 3's standard library. Run these commands
inside this checkout.

Try fractional scaling without a running desktop or GPU. A native client
sends five frames at 125%, 150% and 100%. A private compositor checks the
pixels before and after composition.

```sh
./examples/headless-scale.sh
```

For Desktop Bridge, put the Blood 0.0.26 compiler on PATH. The first
command below fetches the pinned upstream sources for this run. For offline
use, set `BLOOD_UI_SOURCE` to an absolute path to a local Blood Git checkout
containing v0.0.26. See the [adapter prerequisites](docs/UI-ADAPTER.md).

```sh
./examples/desktop-bridge.sh --headless --verify
```

To create a windowed app, choose a new project directory.

```sh
./bwl doctor
./bwl init hello --template app
./bwl -C hello build
./hello/build/app
```

The last command needs a running Wayland session. The [complete application](examples/hello/main.blood)
below waits for configure, tracks redraws across resizes and lets the SDK
pace frames and release resources.

```blood
namespace hello
pub fn main() fails { wlgen.Error, wlrender.Error } {
    provide { wlgen.Native } {
        let app = wlwindow.App.open()?
        defer app.close()
        let id = app.window(wlwindow.Options { title: "Hello, Blood" })?
        let dirty = true
        while !app.closed(id) {
            for e in app.poll(1000)? { if e is .Resize { .. } { dirty = true } }
            if !dirty || !app.ready(id) { continue }
            let s = app.size(id)?
            let image = wlrender.Canvas.new(s.width,s.height)?
            image.clear(0xff140f14)
            image.circle(s.width/2,s.height/2,s.height/4,0xffff3045)
            dirty = !app.present(id,image.bytes())?
        }
    }
}
```

To run the same program directly from Blood, use
`scripts/sdk.sh --client-only ./work hello` then
`(cd work && blood run hello.main)`. For an offline test without a display
or GPU, run `./examples/window.sh --blood`. The private server checks real
SHM pixels and the window prints `frame 640x360 XRGB8888` followed by
`buffers released, window closed`.

## Choose a layer

- [wlwindow and wlinput](docs/APPS.md) manage xdg-shell, frame callbacks, multiple windows, a first seat, timers, external descriptors and opt-in text transfers. Use [wlrender](render/) for software pixels and [wlxkb](input/xkb/) for optional layout and compose handling.
- [wlcompositor](docs/COMPOSITOR.md) layers surface transactions, a scene, focus, clipboard and configurable policy over wlserver. [Blood Desktop](examples/desktop/) runs headless or nested in Blood. The demo uses one software output. Embedded desktops can add virtual outputs. There is no DRM/KMS session control.
- [wlegl](docs/EGL.md) supports offscreen GLES and GPU buffer experiments. The visible Cube uses SHM readback. [wldmabuf](render/dmabuf/) and explicit fences have a separate device test.
- [wlgen and wlserver](docs/BINDINGS.md) expose generated calls, typed decoders, bounded queues and reusable event batches. [wlnative](docs/NATIVE.md) is an experimental independent transport with a separate API.
- [bwl](docs/DEVTOOLS.md) creates six template types, builds, inspects and traces its own connection. [wl-scan](docs/SCANNER.md) checks XML, generates documentation, selects interfaces and compares protocol revisions.

[API reference](docs/API.md) · [Security contexts](docs/EXTENSIONS.md) · [Peer comparisons](docs/INTEROP.md) · [Applications and screenshots](docs/APPS.md) · [Migration](docs/MIGRATION.md) · [Performance data](docs/PERFORMANCE.md) · [Verification](docs/TESTING.md) · [0.1.7 status](docs/RELEASE.md) · [Changelog](CHANGELOG.md)

## Integration experiments

Desktop Bridge includes an optional [official UI adapter](docs/UI-ADAPTER.md),
[a C client compatibility test](docs/CLIENT-ABI.md) and
[virtual output checks](docs/VIRTUAL-OUTPUTS.md). The client experiment
covers 40 of 86 exports on Linux x86-64, including default queue dispatch,
frame callbacks and SHM reuse. See the [paired measurements](docs/PERFORMANCE.md#desktop-bridge-client-abi). The default SDK still uses
libwayland. [Reproduce the experiments](docs/EXPERIMENTS.md).

## Test a native client without a display

```sh
./examples/headless-scale.sh --release
```

The [native client](examples/scale_client/main.blood) runs without
libwayland linkage. The [software compositor](examples/scale_host/main.blood)
uses libwayland-server. It checks the submitted and composed pixels across
five frames, three scales and a window resize. For direct protocol work,
[drive reads and writes separately](docs/NATIVE.md#drive-reads-and-writes-separately)
with byte budgets and owned messages.

## Build the Wayland scanner

The [workspace.blood](workspace.blood) builds the standalone `wl-scan` program. Its [package manifest](scan/package.blood) selects [scan.main](scan/main.blood). The [parser](scan/xml.blood) reads protocol XML and the [emitter](scan/emit.blood) writes Blood source. From the repository root, run these commands with Blood 0.0.26 and Clang 16+.

```sh
blood check
blood test
blood build scan.main --release -o ./wl-scan
./wl-scan --client tests/echo.xml
```

The last command prints client bindings including `demo_echo_v1_request_echo_send`. Use `--server` to inspect the other side. On the v0.1.3 tag, run the first three commands inside `scan/` and use `../tests/echo.xml` as input.

The root workspace includes only the scanner. Use [scripts/sdk.sh](scripts/sdk.sh) for optional application and compositor packages. The [client](client/) and [server](server/) templates become buildable packages after assembly with [shared code](shared/) and the selected protocol XML. See the [window client](examples/window/main.blood) and [headless server](examples/headless-server/main.blood) for working consumers. Run `tests/verify.sh` to test them together.

## Start a project

Generate an editable app with two pinned Git dependencies. Replace `tests/echo.xml` with your protocol or omit it for core Wayland. Choose a new directory.

```sh
./scripts/export-local-git.sh --example ./my-wayland tests/echo.xml
./my-wayland/app/run.sh
```

The starter creates and destroys a surface on a private display. Edit `app/main.blood` to use your bindings. [Integration guide](docs/DISTRIBUTION.md)

## Generate bindings

Pass the same XML to each side of your protocol. The assembler includes the system core protocol automatically and writes each package to a new directory.

```sh
./assemble.sh ./wlgen tests/echo.xml
./assemble.sh --server ./wlserver tests/echo.xml
```

For example, the [echo protocol](tests/echo.xml) defines a request with a serial number and a string. After registry discovery, the generated helper selects the highest version in the requested range, here 1 through 2.

```blood
let echo = wlgen.demo_echo_v1_bind(mut conn, 1, 2)?
wlgen.demo_echo_v1_request_echo_send(mut conn, echo, 1, "hello")?
let replies = conn.dispatch(1500)?
```

The timeout is in milliseconds. An idle timeout returns an empty batch. The [complete client and server](docs/ECHO.md) show how to check the reply and release resources.

## Built with blood-wayland

[![Wpet walking across the Maré desktop](docs/wpet-mare.gif)](https://levi1queda.github.io/Wpet/)

[Wpet](https://github.com/Levi1Queda/Wpet) is an animated desktop cat for Wayland built with blood-wayland. It uses a generated wlr-layer-shell client, reusable SHM buffers and an xdg-shell fallback, and walks across the Ondas profile on [Maré](https://github.com/Levi1Queda/mare). [Project page](https://levi1queda.github.io/Wpet/)

## For coding agents

Point your agent at [skills/blood-wayland/SKILL.md](skills/blood-wayland/SKILL.md)
in the same checkout as your SDK. An `app` project generated by `bwl init`
includes an `AGENTS.md` with the locked build and a private compositor
check for its first window. The check reports pixels, keyboard focus,
buffer release and closing in JSON. [Run the window check](docs/DEVTOOLS.md#verify-your-first-window).

The [documentation index](llms.txt) links to each task. Run `python3 scripts/build-site.py /tmp/blood-site` to build the site and llms-full.txt from this checkout. The [published reference](https://levi1queda.github.io/blood-wayland/llms-full.txt) may lag local development.

For searchable examples from `main`, use the [Context7 library](https://context7.com/levi1queda/blood-wayland) with ID `/levi1queda/blood-wayland`. For a short walkthrough pinned to v0.1.3, see [Made with Blood](https://madewithblood.com/p/levi1queda/blood-wayland).

## Developer guides

- [Architecture](docs/ARCHITECTURE.md), [protocol coverage](docs/PROTOCOLS.md) and [troubleshooting](docs/TROUBLESHOOTING.md).
- [Bindings](docs/BINDINGS.md) — typed calls and decoders, enums, constructors and low-level ABI helpers.
- [Cookbook](docs/COOKBOOK.md) — short programs for the common recipes.
- [Client event loops](docs/LOOP.md) — polling, queue-specific deadlines and double or triple buffering.
- [Server integration](docs/SERVER.md) — credentials, private globals, event sources and SHM pool tracking.
- [Message tracing](docs/BINDINGS.md#message-tracing) — a bounded history of requests and events with payloads omitted.
- [DMA-BUF format tables](docs/DMABUF.md) — announce and read linux-dmabuf feedback formats.
- [Versioning](docs/VERSIONING.md) — 0.x policy, pinning and compatibility.
- [Wayland libraries for Blood](https://levi1queda.github.io/blood-wayland/wayland-libraries/) — compare blood-wayland, Bloodland and bwl, including a two-way window test and 36 echo pairs.
- [Compatibility and testing](docs/TESTING.md) — supported configurations, interoperability and benchmarks.
- [Historical 0.1.3 performance](docs/perf/2026-12-27.md) — typed echo with libwayland-blood and C, plus 1080p and 4K SHM delivery. [Earlier Bloodland and stress results](docs/perf/2026-12-26-v0.1.2.md)
- [Changelog](CHANGELOG.md) — release history.

## License

[MIT](LICENSE). Generated bindings retain the original protocol notices.
