# @lukeed/image

> A prototype. It isn't on npm.

Decodes, resizes and encodes images in WebAssembly. It works in Node, Bun, Deno, browsers and edge runtimes.

```ts
import { Image } from "@lukeed/image";

let image = await Image.init();
let output = image.convert(bytes, { to: "webp", width: 320 });
```

`convert` works on a few rows at a time, from the input file to the output file, so it needs much less memory than the separate steps. Some jobs still need the whole picture: GIF, lossless WebP and interlaced PNG input, lossless WebP output, and a photo that has to be turned upright.

Use the separate steps when you want the pixels:

```ts
let photo = image.decode(bytes);
let thumb = image.resize(photo, { width: 320 });
let output = image.jpeg(thumb, { quality: 80 });
```

- **Reads** PNG, JPEG, WebP, GIF (first frame), BMP, QOI and PPM.
- **Writes** JPEG, PNG and WebP. WebP is lossy unless you pass `lossless: true`.
- **Turns** photos upright from their EXIF orientation. Pass `orient: false` to skip it.
- **Doesn't do** AVIF, animation or color profiles.

## Smaller builds

The full build is one Wasm file. If you only need part of it, import that part:

```ts
import { Jpeg } from "@lukeed/image/jpeg";
import { Png } from "@lukeed/image/png";
import { Webp } from "@lukeed/image/webp";
import { Resizer } from "@lukeed/image/resize";

let jpeg = await Jpeg.init();
let output = jpeg.encode(pixels, { quality: 80 });
```

| Import                 | Has                           |   Gzip |
| ---------------------- | ----------------------------- | -----: |
| `@lukeed/image`        | everything                    | 377 kB |
| `@lukeed/image/jpeg`   | `inspect`, `decode`, `encode` |  66 kB |
| `@lukeed/image/png`    | `inspect`, `decode`, `encode` | 156 kB |
| `@lukeed/image/webp`   | `inspect`, `decode`, `encode` | 131 kB |
| `@lukeed/image/resize` | `resize`                      |  16 kB |

Each one has its own copy of the shared code. If you need three or more, the full build is about the same size.

See the [benchmark](bench/results.md).
