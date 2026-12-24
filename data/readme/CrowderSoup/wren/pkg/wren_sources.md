<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/wren-logo-night.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/wren-logo-day.svg">
    <img alt="Wren logo" src="assets/wren-logo-day.svg" width="84" height="84">
  </picture>
</p>

# Wren

Software for Wren, a family of self-hosted smart speakers ("Hey wren"), written in 100% pure
[Blood](https://blood-lang.org) — zero `unsafe`, zero C/FFI, and zero GPU/compositor dependencies.
Until real hardware exists, this runs on **Gerald**, a Raspberry Pi 4 with an Adafruit PiTFT 2.8″
(320×240, resistive touch).

The first app is **wren-glance**: the time, the date, the weather, your next vTodo task, and
Music Assistant Now Playing controls.

## Layout

| Package | What it does |
|---|---|
| `pkg/wren_core` | State (`Glance`, `Feed<T>`, `Task`, `Weather`, `NowPlaying`), TOML config, time rules. |
| `pkg/wren_sources` | Providers: Open-Meteo weather, vTodo tasks, and Music Assistant WebSocket + album art. |
| `pkg/wren_display` | Hardware: `/dev/fb0` framebuffer (RGB565/XRGB8888, row-diffed `pwrite`), raw Linux evdev touch, sysfs backlight, PNG snapshots. |
| `pkg/wren_glance` | The app: pure-Blood TrueType (`glyf`) font parser, `svg.Canvas` 2D headless renderer, views, and event loop. |

The PiTFT is a plain SPI framebuffer and isn't a DRM display, so no compositor or window can draw
on it. `wren-glance` renders each frame directly on the CPU using Blood's `svg` vector rasterizer
and a pure-Blood TrueType outline parser (~0.2 ms per 320×240 frame), and writes only the rows
that changed to `/dev/fb0`. Touches from `/dev/input/event0` are decoded directly from 24-byte
Linux `input_event` records and hit-tested against the layout targets.

## Develop

```sh
blood check                                                            # typecheck & ownership
blood test                                                             # unit, UI, and 26 snapshot tests
WREN_BLESS=1 blood test 'wren_glance.snapshots'                        # accept intended UI changes
BLOOD_CPU=generic blood build wren_glance.main --release -o target/wren-glance
target/wren-glance --snap day.png --scene day                          # scenes: day night peek up-next stale empty loading now-playing paused-night volume glance-music glance-music-offline no-art
target/wren-glance --snap big.png --size 1280x720                      # the 7″ Wren screen (renders at 3×)
target/wren-glance --bench 100                                         # benchmark render latency
target/wren-glance --config my.toml --check                            # fetch weather and tasks once
```

Reference images for every scene, at 320×240 and 1280×720, are in `snapshots/`.

## How it behaves

- **Day:** the clock, the date, the weather and your next task. Tap the task card for **Up next**
  (your next four tasks). Tap again, or wait 15 s, to go back.
- **Night** (sunset to sunrise): a dim clock with the temperature and a count of tasks due by
  tomorrow. Tap to **peek** at the full screen in night colours for 15 s; from there the task
  card still opens Up next.
- **Offline:** the last good weather and tasks stay up, dimmed, with an "Offline · data from …"
  pill. Weather is hidden after 3 h and tasks after 1 h.
- **Task polling:** tasks are checked once at startup, then every five minutes
  (`poll_minutes` under `[vtodo]`). Weather is checked every 15 minutes.
- **Backlight (opt-in):** set `night_screen_off_minutes` under `[display]` to switch the PiTFT's
  backlight off at night after that many minutes without a tap. A tap only wakes the screen; it
  doesn't press anything.
- **Bigger screens:** the layout is designed in points for 320×240 and scaled. A 1280×720 panel
  gets 3× and lays out as 427×240 points, so it's wider but not enlarged.

## Deploy to Gerald

```sh
deploy/deploy.sh          # builds in a Debian trixie container with BLOOD_CPU=generic, installs, restarts
```

It installs `/usr/local/bin/wren-glance`, `fonts-noto-core`, and the `wren-glance` systemd service.
Unless they already exist, it also creates `/etc/wren/wren.toml` (from `deploy/wren.example.toml`)
and empty `/etc/wren/vtodo.token` and `/etc/wren/music.token` (mode 0600). Logs:
`journalctl -u wren-glance -f`.

To calibrate touch, run `sudo systemctl stop wren-glance && wren-glance --calibrate`, press the
four corners, and put the edge readings in `[display] touch_calibration` as
`[left, right, top, bottom]`.

## Music

Gerald plays music from Music Assistant (Tidal) on the home server: `music.home`, set up in
the `Server` repo under `MusicAssistant/`. Gerald's `squeezelite` is the player "Gerald" on the
3.5 mm jack. `wren-glance` reads the player over Music Assistant's WebSocket API, using a
long-lived token in `/etc/wren/music.token`. It shows Now Playing (back, play/pause, next, and
volume on an art tap) and a music button on Glance. `wren-glance --check-music` prints what the
player is doing.
