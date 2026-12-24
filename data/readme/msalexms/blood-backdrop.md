# blood-backdrop

**Soft coloured glows for Blood apps.** Backdrops over a dark base, still or drifting like a lava lamp. It draws nothing: you get colours and paint them your way. No dependencies, no I/O.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "backdrop", source: .Git { url: "https://github.com/msalexms/blood-backdrop", tag: "v0.2.0" } }
]
```

Then run `blood pkg lock`.

## Use

```blood
if backdrop.preset("lava") is .Some(b) {
    // The colours at the corners of 32 x 16 cells, 2.5 seconds into the movement.
    let corners = b.grid(1280.0, 720.0, 32, 16, 2.5)
}
```

Paint two triangles per cell with interpolated colours (in `ui`, a `View.canvas` and `Ctx.tri`).
Edges are smoothed, so let each triangle go a few points under the next one.

## API

| API | What it does |
| --- | --- |
| `preset(name)`, `PRESETS` | midnight, nebula, ember, aurora, sunset, ocean, lava, forest |
| `random(seed)` | three or four related hues |
| `parse(text)`, `Backdrop.text` | for settings files: `#0a0b0c #28d2a0@22,30,55 motion=35` |
| `Backdrop.grid` | the colours to paint at a given time |
| `Rgb.turned(degrees)` | the same colour in another hue, for an editor |
| `Backdrop.glow_at` | the centre and radius of one glow |

## Notes

- Pure functions, no clock: pass the seconds yourself, and keep them small (f32 inside).
- A glow is `#rrggbb@x,y,size`, in hundredths of the area; five at most.
- Only redraw when `motion` is above 0.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
