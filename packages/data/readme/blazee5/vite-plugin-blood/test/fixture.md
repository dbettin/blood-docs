# vite-plugin-blood

Import a `.blood` file from TypeScript. Vite compiles it to WebAssembly, and the import has real types.

```ts
import { mix } from "./mix.blood";

mix(day, night, out, 128);
```

## Use it

You need [Blood](https://github.com/anomalyco/blood) 0.0.23, Vite 7 or 8, and `wasm-ld`. Get the linker with `brew install lld`. If you have Rust, the plugin uses the linker that comes with it.

The plugin is not on npm yet. Install it from GitHub:

```sh
npm install -D github:blazee5/vite-plugin-blood
```

Then add it to `vite.config.ts`:

```ts
import blood from "vite-plugin-blood";

export default { plugins: [blood()] };
```

Put a `package.blood` in the same folder as your Blood files, or in a folder above them:

```blood
Package {
    name: "demo",
    ffi: Ffi { symbols: ["*"] },
}
```

Then export functions from a file such as `mix.blood`:

```blood
namespace demo.mix

@export("add_one")
pub fn add_one(x: u32) -> u32 { x + 1 }
```

The plugin writes `mix.blood.d.ts` next to the source each time Vite loads the file. Commit it, so `tsc` works before the first build.

## Types

| Blood | TypeScript |
|---|---|
| `u8` to `u32`, `i8` to `i32`, `f32`, `f64` | `number` |
| `u64`, `i64` | `bigint` |
| `bool` | `boolean` |
| `[u8]`, `[f32]`, `[u64]` and other number slices | the matching typed array |
| `mut [T]` | the same array, and writes come back to it |

- An integer that does not fit throws a `RangeError`.
- If Blood stops on an error such as a bad index, the call throws. The module then restarts with fresh memory, so Blood globals are reset.
- Strings and structs are not supported. Encode text with `TextEncoder` and pass the bytes.
- Slices are copied into WebAssembly on each call, and `mut` slices are copied back. Do not pass overlapping arrays as two `mut` slices: the last copy wins.
- The WebAssembly is stored inside the JavaScript as base64, which makes it about a third larger before gzip.

## Try the demo

```sh
npm install
npm run demo
```

Run the tests with `npm test`.

## License

[MIT](LICENSE)
