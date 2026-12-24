# Mitosis

Live: **https://dachacho.github.io/mitosis/**

Open **index.html** in a WebGL 2 browser. The page runs offline with the local files in
`web/`. On macOS, `./mitosis`, `Play.command` and `blood run` from the project folder
also open the browser. Use `./mitosis --demo` to start the film directly.

## Playground

Start on the liquid knot. Hold and drag to gather the surface into a twisting strand,
then flick and release. The spray inherits your motion. A short tap creates a shockwave.

| Control | Action |
| --- | --- |
| 1 through 5 | Knot, Divide, Vortex, Burst, Blood |
| Right-drag or Shift + drag | Orbit with inertia |
| Scroll or pinch | Zoom |
| B | Burst at the center |
| Space | Pause the animation while keeping the camera and forces active |
| R | Reset the view or restart the film |
| D | Toggle the 32-second Totality film |
| Esc | Leave the film or show the controls |
| M | Toggle sound. Watch film starts with sound unless muted explicitly |
| F | Toggle fullscreen where supported |
| H | Hide or show controls |
| ? | Open the control guide |

Play **Mitosis-Totality-60.mp4** for the 1080p60 cut. A low rumble fades to silence
for 680 ms before the single impact at 19 seconds. In the browser, move the pointer
to reveal the seek bar. Earlier cuts, including Mitosis-Black-Sun-60.mp4, remain unchanged.

The tab draws on each animation callback and targets 120 Hz when the display and browser
provide it. Blood advances the animation between audio timestamps and corrects drift.
The web loop fades through black. The MP4 holds the complete wordmark to the last frame.

## Build and test

Blood 0.0.19 and wasm-ld are required to rebuild the browser module. The build also
looks in `~/.blood/bin` and `~/emsdk/upstream/bin`. There is no npm install or server.

```sh
./build
(cd liquid && blood test --release && blood check && blood lint)
./export-video                  # requires FFmpeg with libx264
```

Reload the tab after rebuilding. To serve via HTTP, serve index.html and web/ together.
The WebAssembly binary is base64-encoded in web/blood.js so local tabs do not need
permission to fetch a separate module. The local OpenMono review copies and source credits are in web/fonts/.

## Implementation

- `liquid/main.blood` builds each sculpture in 3D from variable-radius drops.
- `liquid/director.blood` handles film timing, camera projection, morphs, and the pointer forces.
- `liquid/studio.blood` creates the shared lighting texture. `liquid/web.blood` exports the browser interface.
- `web/host.js` connects browser events, sound playback, animation frames, and the DOM to WebAssembly.
- `web/gpu.js` implements the WebGL 2 passes for depth, weighted surface normals, and lighting.
  Blood adjusts the pixel budget to the observed refresh rate.
- `liquid/render.blood` draws the offline film with the same shapes, lighting and camera.
  The export renders at 2304×1296 and downsamples to 1920×1080. FFmpeg encodes the frames
  and muxes the edited effects track.
- `liquid/cinema.blood` directs the knot winding into the eclipse, the shockwave and the division into the two O’s.
- `liquid/umbra.blood` builds the shared turbulence texture and renders the sky, ridges
  and reflected corona offline. The WebGL lighting pass samples the same field in the tab.

The earlier native renderer and its tests remain available via `./build --native`,
`blood run -- --native` and `blood test --release`. See QA.md for test coverage.

## Local review

The film uses the 32-second audio edit in web/score.m4a. The FFmpeg edit list in
edit/black-sun.ffscript reads the original Mitosis.mp4 and .build/sound.wav in that order.
It trims and layers existing effects. The browser has separate grab, change and spray clips.

The original 48-second browser cut remains in Mitosis-Web.mp4. Checkpoints live under
checkpoints/ as Git bundles. Restore into a separate directory to compare versions.

```sh
git clone -b mitosis-web-v1 checkpoints/mitosis-web-v1.bundle ../Mitosis-v1
git clone -b cinema checkpoints/mitosis-eclipse.bundle ../Mitosis-Eclipse
git clone -b black-sun checkpoints/mitosis-black-sun.bundle ../Mitosis-Black-Sun
git clone -b totality checkpoints/mitosis-totality.bundle ../Mitosis-Totality
```

Each bundle contains code and web assets. Keep the exported MP4s alongside the project.
The OpenMono files are local review copies. Check redistribution terms before public hosting.
