<img src="assets/icon.svg" width="64" height="64" alt="">

# BayTremor

Explore simulated San Francisco Bay Area earthquakes on an interactive 3D terrain map. [Open the live demo](https://glowing-centaur-443154.netlify.app/).

The earthquakes, felt reports, and waveforms are fictional. The terrain exaggerates elevation and depth, and the rock layers and shaking are illustrative.

## Explore the map

- Drag to orbit and tilt. Scroll or pinch to zoom. Shift-drag or use two fingers to pan.
- Select a quake to see its magnitude and depth. Use **Shake** to replay its ground motion or **X-ray** to see its origin below the surface.
- Scrub the timeline, jump between events, or play the simulated week.

## Run locally

Use [Blood](https://github.com/anomalyco/blood) 0.0.21 and LLVM with WebAssembly support. On macOS, the build script looks for Homebrew LLVM unless you set `BLOOD_CC`.

```sh
./build.sh
python3 -m http.server 8000 --directory dist
```

Open [localhost on port 8000](http://localhost:8000). The build compiles the Blood UI dashboard to WebAssembly and copies the static assets into `dist/`. The map uses WebGL 2 and falls back to a flat view when unavailable.

## Checks

```sh
blood check
blood lint main.blood view.blood events.blood
blood test
```

## Credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via [OpenFreeMap](https://openfreemap.org/) and [OpenMapTiles](https://openmaptiles.org/). Elevation data from [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

See the bundled licenses for [Blood](web/Blood-LICENSE.txt), [Inter](web/Inter-LICENSE.txt), and [Lucide](web/Lucide-LICENSE.txt).

Created in [T3 Code](https://t3.codes).
