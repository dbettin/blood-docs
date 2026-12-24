# blood-icons

**Vector icons for Blood apps.** 43 icons for terminals, file browsers and editors, in two styles. You get the shapes to paint at any size and colour, or an SVG. It draws nothing itself. No dependencies, no I/O.

![Every icon in both styles](icons.svg)

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "icons", source: .Git { url: "https://github.com/msalexms/blood-icons", tag: "v0.1.1" } }
]
```

Then run `blood pkg lock`.

## Use

As SVG:

```blood
let file: str = icons.Icon.Folder.svg(.Soft, 24, "currentColor")
```

In your own painter, with lines and triangles only:

```blood
let size: f32 = 20.0
let width: f32 = icons.Style.Signal.stroke(size)
for part in icons.Icon.Server.parts(.Signal) {
    let edge: Vec<icons.Point> = part.outline()
    // Scale each point by size / icons.GRID. Join them with lines of that width, or fill a fan
    // of triangles from their middle when part.filled().
}
```

## API

| API | What it does |
| --- | --- |
| `Icon`, `ALL` | the icons |
| `Icon.name`, `Icon.parse` | their names, such as `remote_folder` |
| `Style`: `Signal`, `Soft` | one weight with a dot as signature, or rounder with some colours |
| `Style.name`, `Style.parse` | for settings files |
| `Icon.parts(style)` | the shapes, in the order to paint them |
| `Part.ink` | `0xRRGGBB` when the part has a colour of its own; otherwise use yours |
| `Part.filled`, `Part.outline` | any shape as points |
| `Style.stroke(size)` | how wide to draw the lines |
| `Icon.svg(style, size, tint)` | an SVG file |

## Notes

- Coordinates are in a square of 24 by 24, from its top left corner.
- `parts` reads the drawing each time: keep the result if you paint on every frame.
- `svg` writes `tint` as it is. Don't pass text from others.
- `examples/sheet` writes the picture above.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
