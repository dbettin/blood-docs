<p align="center">
  <img src="docs/icon.svg" width="58" alt="">
</p>

<h1 align="center">BloodMesh</h1>

<p align="center">
  <strong>Watch a photo take shape, one polygon at a time.</strong><br>
  A geometric image studio powered by Blood and WebAssembly.
</p>

<p align="center">
  <a href="https://bloodmesh.pages.dev/"><strong>Open the live studio ↗</strong></a> ·
  <a href="#how-the-search-works">How it works</a> ·
  <a href="#run-it-locally">Run locally</a> ·
  <a href="https://x.com/shakirbuilds">@shakirbuilds</a>
</p>

<p align="center">
  <a href="https://bloodmesh.pages.dev/"><img src="docs/layers.gif" width="448" alt="A tiger made of triangles separates into four rotating layers, then comes back together."></a>
</p>

<p align="center"><em>One tiger. 5,000 triangles. Four layers you can pull apart.</em></p>

## Generate

Switch to **Generate** or open the packaged studio with `#generate`. Horizon, Orbit and Bloom use deterministic fixed-point geometry from `generate.blood`. No input photo, model or network service is required. JavaScript paints the paths, colors and glow. Animate varies the phase. Pause to save a 4096 × 4096 PNG or an editable SVG.

To recreate a still, select the style and palette and enter the same seed, density, intensity and phase. Export filenames store the zero-based style and palette numbers followed by those four values (phase in 4096 units per turn).

Run `python showcase.py` after packaging to render the silent Generate reel with Chrome, Playwright and FFmpeg. Use `python showcase.py --stills` for the five PNG and SVG pairs. Files go in the parent directory.

## Try this first

1. [Open the polar bear](https://bloodmesh.pages.dev/). Drag the red timeline back to the first 50 shapes. See how early you can recognize the face.
2. Switch to **Layers** and drag to rotate the stack. Click a plane to isolate it. The earliest shapes block in the colors. The last few thousand pick out fur and stripes.
3. Switch to **Wire**, zoom into an eye, then press **4** for the error heatmap. The brightest pixels are where the painting still differs most from the photo.

Drop in a photo of your own, or try the five samples. The browser processes images locally. The studio uses a square center crop and accepts budgets from 500 to 15,000 shapes.

![BloodMesh studio with a layer inspector, geometry controls, and replay timeline](docs/studio.png)

| View | What to try |
| --- | --- |
| **1 · Artwork** | Switch between triangles, circles, rectangles and hexagons. Scroll or pinch to zoom. Double-click to reset. |
| **2 · Layers** | Drag to orbit. Change the gap between planes. Click a layer to isolate it. |
| **3 · Wire** | Trace the geometry that forms a feature and adjust outline opacity. |
| **4 · Heat** | Scrub backward to see where errors disappeared. |
| **5 · Compare** | Slide between the original and the reconstruction. |

Press **F** for fullscreen. Export the current composition as PNG or SVG, or record a timelapse of the full reconstruction. The recording format depends on the browser. Keep the tab visible until the download starts.

## How the search works

[The Blood engine](engine.blood) starts with a dark image. Each round, it tries 64 candidates, favors pixels with high residual error, and mutates promising shapes. It computes the best solid fill for each candidate by averaging the source colors under it. Only the candidate with the largest positive reduction in squared RGB error gets painted.

The search runs on a 384 × 384 grid in a Web Worker. The [browser interface](studio.html) draws the accepted vector paths, so you can rewind and replay a run without repeating the search. The four planes group shapes by arrival order, with boundaries at 1%, 6% and 28% of the shape budget.

**Grid match** measures the mean absolute RGB difference between the downsampled artwork and the target, normalized to a percentage. It can dip slightly because the search minimizes squared error and the browser antialiases the artwork.

## Run it locally

The compiled WebAssembly module is included. Python 3 is all you need to pack the studio.

```sh
git clone https://github.com/saahiyo/BloodMesh.git
cd BloodMesh
python pack.py
python -m http.server 8000 --directory dist
```

Visit [localhost:8000](http://localhost:8000). You can also open `dist/index.html` directly in Chrome or Edge.

### Rebuild the engine

Tested with [Blood](https://blood-lang.org/) 0.0.21, Clang 23 and wasm-ld. Run the Node check to independently verify 300 search iterations for each shape type.

```sh
blood check
blood test
blood build bloodmesh.step --cdylib --target wasm32-unknown-unknown -o engine.wasm
node verify.cjs
python pack.py
```

### Reproduce the demo

The [24-second demo script](reel.js) drives the actual studio with accelerated playback. Install Chrome, Python Playwright and FFmpeg, then run `python reel.py`. To preview a contact sheet, install Pillow and use `python reel.py --preview`.

### Deploy

Publish the contents of `dist` to a static host. For Cloudflare Pages, run `python pack.py` and then `wrangler pages deploy dist --project-name YOUR_PROJECT --branch main` with your own Pages project.

---

Built by [Shakir Ansari](https://github.com/saahiyo) · [Gallery sources](docs/photos.md)
