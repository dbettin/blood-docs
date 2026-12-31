---
title: shader
description: WGSL fragment shaders that also run on the CPU. 167 public items.
---

```sh
blood pkg add shader
```

This page has the README from [pkg/shader](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/shader) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

WGSL fragment shaders as data, in pure Blood with no FFI. A shader is one WGSL file. Its
annotated `struct Params` is its control schema. The package reflects the schema into typed
controls and a packed uniform buffer, checks the body against a WGSL subset, and renders it
deterministically on the CPU with a reference interpreter. No GPU is needed for headless images,
golden tests or previews.

wgpu and WebGPU hosts compile `Shader.wgsl()`. They bind `pack_frame` at `@binding(0)` and
`pack_params` at `@binding(1)`, then draw the `shader_vs`/`shader_fs` fullscreen triangle.
Metal hosts can compile `Shader.msl()` directly (see `## Metal (MSL 3.x)` below) using the same
`pack_frame`/`pack_params` buffers. This package contains no GPU code.

```blood show
let sh = shader.load("mesh_gradient")?                 // or shader.load_source(id, wgsl)
let vals = shader.default_values(sh.schema())
let rgba: Vec<u8> = []
sh.render_cpu(vals.clone(), 320, 200, 1.5, mut rgba)?  // straight-alpha RGBA8 at t = 1.5 s
let uniforms = shader.pack_params(sh.schema(), vals)   // little-endian, WGSL uniform layout
let texts: Vec<str> = [p.default.clone() for p in sh.schema().params()]
let panel = shader.controls_json(sh, vals, texts)      // params, knobs descriptors, leva schema
```

## Writing a shader

```wgsl
// @shader name("Aurora") tags(animated, gradient)
// @about("Curtains of light drifting over a night sky.")
struct Params {
  // @folder("Sky")
  // @color default(#0b1026) label("Night") token(--color-bg)
  night: vec3f,
  // @range(0, 2) step(0.01) default(0.6)
  speed: f32,
  // @xy default(0.5, 0.3)
  center: vec2f,
  // @enum(soft, hard, ribbon) default(ribbon)
  style: u32,
  // @bool default(true)
  stars: u32,
  waves: f32,            // unannotated: inferred (see below)
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let p = aspect_uv(px);         // centred, aspect-correct, y up, |y| <= 0.5
  return vec4f(params.night, 1.0); // straight alpha, gamma-encoded sRGB, 0..1
}
```

- `shade` is required. `Params` is optional: without it the shader has no controls.
- `uv` is the pixel centre divided by the resolution (0..1, y down). `px` is the pixel centre in
  device pixels.
- Host uniforms are read as `frame.`: `resolution: vec2f`, `time: f32` (seconds), `dpr: f32`,
  `pointer: vec2f` (0..1), and `seed: f32`.
- Colours arrive as gamma-encoded sRGB 0..1 (`vec3f`, or `vec4f` with alpha).
- Limits: source up to 64 KiB, and `Params` up to 1,024 fields and 4,096 bytes including padding.
  Several fields may share a line; a trailing `//` annotation applies to the last of them.
- The GPU module guards every loop with one shared budget of 256 iterations per fragment, and
  reserves the name `shaderIterationBudget` for it. The interpreter shares the same
  256-iteration budget per pixel (breaking out of a loop when it runs out) and stops a pixel
  after 65,536 steps.

### Annotations (`//` lines directly above a field, or trailing on its line)

| annotation | meaning |
|---|---|
| `@range(min, max)` / `step(s)` / `unit("px")` | slider (`knob`) |
| `@color` | colour picker; `vec3f` = RGB, `vec4f` = RGBA |
| `@xy` (also `@point`, `xy-pad`) | 2D pad; `range(a, b)` sets both axes' bounds |
| `@vec` | vec2/vec3/vec4 number cells (`vec4` expands to `key.{x,y,z,w}` knobs) |
| `@enum(a, b, c)` | choice; `u32` or `f32` field, value = index; labels unique |
| `@bool` | toggle; `u32`/`f32` 0 or 1 |
| `@angle` | dial in radians (default range 0..TAU) |
| `@seed` | integer seed |
| `@monitor` | read-only readout written by the host (such as `time`) |
| `@int` | integer slider (step 1) |
| `@hidden` | no control |
| `default(v, ...)` | numbers, `#hex`, `oklch(L C H [/ A])`, an enum label, `true`/`false`, `var(--token)` |
| `label("..")`, `hint("..")` | row label and one-line description |
| `@folder("..")` | starts a folder for this field and the ones after it |
| `token(--x)` | without an explicit `default`, the default is `var(--x)` |

A malformed annotation (`@range(1, 1)`, `@step(0)`, `@enum(a, a)`, a `@color` on an `f32`, a
default that does not parse) refuses the shader with the field's line.

Unannotated fields are inferred from name and type:

- `*color*`, `*colour*`, `*tint*`, `*ink*`, `bg` and `fg` vec3/vec4 fields become colours.
- `*speed*` gets a 0..2 slider.
- vec2 `*center*`, `*origin*`, `*pos*`, `*focus*` and `*light*` become XY pads.
- `time` becomes a monitor.
- `*angle*`, `*rotation*` and `*twist*` become angles, and `*seed*` a seed.
- u32/i32 `*count*`, `*octaves*`, `*steps*` and `*layers*` get an integer slider 1..8.
- `show_*`, `use_*`, `enable*`, `is_*` and `has_*` integers become toggles.
- `*scale*`, `*zoom*` and `*freq*` get a 0.1..10 slider.
- Any other `f32` gets 0..1, and other vectors get number cells.

### Uniform layout

Fields follow WGSL uniform rules: `f32`/`i32`/`u32` take 4 bytes with 4-byte alignment, `vec2`
8/8, `vec3` 12/16 and `vec4` 16/16. The total is rounded up to 16 bytes and is never empty.
An `f32` after a `vec3` packs into the vec3's tail.

## WGSL subset (what the CPU interpreter runs)

- **Types:** `f32 i32 u32 bool` and `vecN{f,i,u}` for N = 2..4, also spelled `vec3<f32>`. No
  matrices, arrays, pointers, textures, or user structs besides `Params`.
- **Module scope:** `const NAME [: T] = expr;`, `fn`, and `struct Params`.
- **Statements:** `let`, `var` and `const`; `=` and the compound assignments `+= -= *= /= %= &=
  |= ^= <<= >>=`; `++` and `--`; `if`/`else if`/`else`; `for (init; cond; update)`, `while`,
  `loop`, `break`, `continue` and `return`. Assign to a `var` or a swizzle of it (`c.rgb = ..`);
  `let`, `const` and parameters are immutable, as in WGSL.
- **Expressions:**
  - literals: `1.0`, `2.`, `1e-3`, `3`, `3u`, `3i`, `0x9e37u`, `true`
  - `+ - * / %` with vector/scalar broadcast, comparisons, `&& || !`, and `& | ^ ~ << >>`
  - swizzles and constructors, such as `vec4f(v.xy, 0.0, 1.0)`
  - conversions such as `f32(i)`, `bitcast<u32>(x)` and `select(f, t, c)`
- **Builtins:** `abs sign floor ceil round trunc fract sqrt inverseSqrt exp exp2 log log2 pow sin
  cos tan asin acos atan atan2 sinh cosh tanh min max clamp saturate mix step smoothstep length
  distance dot cross normalize reflect faceForward fma degrees radians any all countOneBits
  reverseBits firstLeadingBit`.

A body outside the subset fails `load_source` with its line. `load_module` falls back to a
GPU-only `Shader` (`runs()` is `.GpuOnly`). It keeps the schema and the bounded module for a host,
and `render_cpu` refuses it.

For CPU/GPU agreement, hash with integers (the prelude's `pcg3d`), never
`fract(sin(x) * 43758.5)`. GPU and CPU `sin` differ at large arguments.

## Metal (MSL 3.x)

`Shader.msl()` emits a standalone MSL 3.x module for parsed shaders (no `.GpuOnly` fallback; it fails
with `Error` on `.GpuOnly` shaders and on emitter-only rejections such as non-finite constants or
constant bitcasts, abstract integers outside the target 32-bit range, excessive nesting depth, or unsequenced calls sharing
the loop budget).

- **Bindings:** bind `pack_frame` to `[[buffer(0)]]` (`Frame`, 32 bytes) and `pack_params` to
  `[[buffer(1)]]` (`Params`, matching `Schema.size()` and field offsets, verified with `static_assert`).
- **Entry points:** `shader_vs` (fullscreen triangle via `[[vertex_id]]`), `shader_fs`
  (straight-alpha `float4`, clamped to `0..1`), and `shader_fs_pm` (premultiplied-alpha `float4`).
- **Required compile option:** compile emitted MSL with `MTLMathModeSafe` /
  `-fmetal-math-mode=safe` (MSL 3.2+, macOS 15.0 / iOS 18.0; with the `xcrun metal` CLI pair it
  with `-mmacosx-version-min=15.0`). On MSL 3.0–3.1 SDKs (prior to macOS 15.0 / iOS 18.0), fall
  back to `opts.fastMathEnabled = NO` / `-fno-fast-math`. `MTLMathModeSafe` retains the default
  fast math functions while `-fno-fast-math` also switches those functions. Either mode disables
  fast-math assumptions that break the `isnan`/infinity checks in `_s_i32`/`_s_u32` saturation
  and the IEEE-754 parity of `_s_mod`, `fma`, `_s_sign`, and `faceforward` (including signed
  zero).

## Prelude

The prelude provides:

- constants `PI` and `TAU`
- hashing: `pcg3d`, plus `hash11 hash12 hash13 hash22 hash32 hash33` (0..1)
- noise: `vnoise`, `gnoise`, `gnoise3` and `fbm(p, octaves)`
- coordinates: `rot2` and `aspect_uv`
- colour: `srgb_to_linear`, `linear_to_srgb`, `srgb_to_oklab`, `oklab_to_srgb`, `mix_oklab`,
  `palette` and `luma`
- dithering and grain: `ign`, `bayer4`, `bayer8` and `grain(px, amount)`
- shapes: `sd_round_box`

## Library

`library_ids()` lists 12 curated shaders: aurora, chromatic_glass, dithering, god_rays,
grain_gradient, halftone, liquid_metal, mesh_gradient, noise_warp, plasma, starfield and voronoi.
Each has 7–9 controls in folders.

## Design tokens

`bind_values(schema, given, tokens)` resolves each param's text: the `Setting` given for it, else
the schema default (for expanded 4-lane `@vec` params, `key.{x,y,z,w}` overrides the matching
lane). A `var(--name)` or `var(--name, fallback)` resolves through the `tokens`
settings. A colour token feeds a colour param; a number or `px` token feeds a numeric one.
`default_values` skips tokens and uses each control's inferred default for a `var()` default.

## JSON

- `controls_json(sh, vals, texts)` describes every param (type, offset, bounds, default, value,
  lanes, options). It also carries a `knobs` `ControlDescriptor[]` array (4-lane `@vec` params
  expand to `key.x`..`key.w` `"knob"` descriptors, since `knobs` supports `vec2`/`vec3` only)
  and a `leva` `useControls` schema (which keeps `{x, y, z, w}`); `knobs_json` and `leva_json`
  return those two alone.
- `runtime_config(sh, vals, time, play)` is what a WebGPU runtime needs to mount the shader.
- `plays(sh, vals, play)` says whether the shader should animate live.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="shader-Error"><a class="ref-name" href="#shader-Error">shader.Error</a><a class="ref-of" href="#of-shader-Error">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L11" target="_blank" rel="noopener" title="shader.Error on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub struct shader.Error { msg: str, line: u64 }
```

A refusal from the shader front end, schema or interpreter, with the 1-based source line
(0 = none).

<div class="ref-members" id="of-shader-Error">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="shader-Error-text" data-of="shader.Error"><a class="ref-name" href="#shader-Error-text">shader.Error.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L16" target="_blank" rel="noopener" title="shader.Error.text on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.Error.text(e: Error) -> str
```

`line N: msg`, or the bare message when the error has no line.

</div>

<div class="ref-item" id="shader-Ex"><a class="ref-name" href="#shader-Ex">shader.Ex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L303" target="_blank" rel="noopener" title="shader.Ex on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub struct shader.Ex { op: u8, ty: u8, n: u32, a: u32, b: u32, c: u32, lit: V, line: u32 }
```

One expression node. `a`/`b`/`c` are child indices or codes by op; calls keep their
arguments at `args[a .. a + n]`; `ty` is a constructor's or bitcast's target (kind*8+lanes).

<div class="ref-item" id="shader-Field"><a class="ref-name" href="#shader-Field">shader.Field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L336" target="_blank" rel="noopener" title="shader.Field on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub struct shader.Field { name: str, ty: u8, line: u64 }
```

A `Params` field: name, type (kind*8+lanes) and the source line it was declared on.

<div class="ref-item" id="shader-Func"><a class="ref-name" href="#shader-Func">shader.Func</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L330" target="_blank" rel="noopener" title="shader.Func on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub struct shader.Func { name: str, arity: u32, ptys: std.Vec<u8>, ret: u8, slots: u32, body: u32 }
```

A user function: parameter count (slots 0..arity), declared parameter and return types
(kind*8+lanes, 0 = none), frame size and body block (NONE for a skipped entry point).

<div class="ref-item" id="shader-GConst"><a class="ref-name" href="#shader-GConst">shader.GConst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L333" target="_blank" rel="noopener" title="shader.GConst on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub struct shader.GConst { name: str, ty: u8, expr: u32 }
```

A module-scope constant, evaluated once at load.

<div class="ref-item" id="shader-Meta"><a class="ref-name" href="#shader-Meta">shader.Meta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L49" target="_blank" rel="noopener" title="shader.Meta on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub struct shader.Meta { name: str, about: str, tags: std.Vec<str> }
```

The shader's own description: `// @shader name("..") tags(..)` and `// @about("..")`.

<div class="ref-item" id="shader-Param"><a class="ref-name" href="#shader-Param">shader.Param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L30" target="_blank" rel="noopener" title="shader.Param on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub struct shader.Param { name: str, control: Control, label: str, hint: str, folder: str, min: f64, max: f64, step: f64, unit: str, options: std.Vec<str>, default: str, inferred: bool, line: u64, .. }
```

One control: the uniform field it writes (`ty`, byte `offset`), how it is drawn, its
bounds, options and default (canonical text: `0.35`, `0.5, 0.3`, `#ff6b4a`, `ribbon`, `true`,
`var(--color-primary)`). `inferred` says the control kind came from the name, not an
annotation; `line` is the field's line in the shader source.

<div class="ref-item" id="shader-Parser"><a class="ref-name" href="#shader-Parser">shader.Parser</a><a class="ref-of" href="#of-shader-Parser">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L10" target="_blank" rel="noopener" title="shader.Parser on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub struct shader.Parser { depth: u64, src: str, toks: std.Vec<Tok>, pos: u64, prog: Prog, fn_names: std.Vec<str>, scope: std.Vec<Bind>, marks: std.Vec<u64>, slots: u32, .. }
```

Parser state over one module's tokens; `prog` collects the arenas as it goes.

<div class="ref-members" id="of-shader-Parser">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="shader-Parser-accept" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-accept">shader.Parser.accept</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L39" target="_blank" rel="noopener" title="shader.Parser.accept on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.accept(mut p: Parser, s: str) -> bool
```

<div class="ref-item" id="shader-Parser-clear_scope" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-clear_scope">shader.Parser.clear_scope</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L138" target="_blank" rel="noopener" title="shader.Parser.clear_scope on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.clear_scope(mut p: Parser)
```

<div class="ref-item" id="shader-Parser-declare" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-declare">shader.Parser.declare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L128" target="_blank" rel="noopener" title="shader.Parser.declare on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.declare(mut p: Parser, move name: str, mutable: bool) -> u32
```

<div class="ref-item" id="shader-Parser-expect" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-expect">shader.Parser.expect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L47" target="_blank" rel="noopener" title="shader.Parser.expect on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.expect(mut p: Parser, s: str) fails { Error }
```

<div class="ref-item" id="shader-Parser-ident" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-ident">shader.Parser.ident</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L71" target="_blank" rel="noopener" title="shader.Parser.ident on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.ident(mut p: Parser) -> str fails { Error }
```

<div class="ref-item" id="shader-Parser-is" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-is">shader.Parser.is</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L34" target="_blank" rel="noopener" title="shader.Parser.is on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.is(p: Parser, s: str) -> bool
```

<div class="ref-item" id="shader-Parser-line" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-line">shader.Parser.line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L32" target="_blank" rel="noopener" title="shader.Parser.line on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.line(p: Parser) -> u64
```

<div class="ref-item" id="shader-Parser-parse_block" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-parse_block">shader.Parser.parse_block</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L429" target="_blank" rel="noopener" title="shader.Parser.parse_block on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.parse_block(mut p: Parser) -> u32 fails { Error }
```

`{ stmts }` as a BLOCK statement.

<div class="ref-item" id="shader-Parser-parse_expr" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-parse_expr">shader.Parser.parse_expr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L411" target="_blank" rel="noopener" title="shader.Parser.parse_expr on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.parse_expr(mut p: Parser) -> u32 fails { Error }
```

<div class="ref-item" id="shader-Parser-parse_struct" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-parse_struct">shader.Parser.parse_struct</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L517" target="_blank" rel="noopener" title="shader.Parser.parse_struct on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.Parser.parse_struct(mut p: Parser) fails { Error }
```

`struct Params { .. }` (the cursor is past `struct`); the host's `Frame` block is skipped.

<div class="ref-item" id="shader-Parser-parse_type" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-parse_type">shader.Parser.parse_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L97" target="_blank" rel="noopener" title="shader.Parser.parse_type on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.parse_type(mut p: Parser) -> u8 fails { Error }
```

A type: `f32`, `vec3f`, `vec3<f32>`.

<div class="ref-item" id="shader-Parser-peek" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-peek">shader.Parser.peek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L26" target="_blank" rel="noopener" title="shader.Parser.peek on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.peek(p: Parser) -> Tok
```

<div class="ref-item" id="shader-Parser-peek_at" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-peek_at">shader.Parser.peek_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L27" target="_blank" rel="noopener" title="shader.Parser.peek_at on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.peek_at(p: Parser, k: u64) -> Tok
```

<div class="ref-item" id="shader-Parser-text" data-of="shader.Parser"><a class="ref-name" href="#shader-Parser-text">shader.Parser.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood#L31" target="_blank" rel="noopener" title="shader.Parser.text on GitHub">pkg/shader/wgsl/parser.blood ↗</a></div>

```blood sig
pub fn shader.Parser.text(p: Parser, t: Tok) -> str
```

</div>

<div class="ref-item" id="shader-Prog"><a class="ref-name" href="#shader-Prog">shader.Prog</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L340" target="_blank" rel="noopener" title="shader.Prog on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub struct shader.Prog
```

A parsed shader: the arenas, the functions, constants and the Params layout. `entry` is
the `shade` function's index.

<div class="ref-item" id="shader-Schema"><a class="ref-name" href="#shader-Schema">shader.Schema</a><a class="ref-of" href="#of-shader-Schema">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L53" target="_blank" rel="noopener" title="shader.Schema on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub struct shader.Schema { meta: Meta, .. }
```

Every control of a shader and the uniform buffer size their layout needs (bytes, a multiple
of 16).

<div class="ref-members" id="of-shader-Schema">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="shader-Schema-animated" data-of="shader.Schema"><a class="ref-name" href="#shader-Schema-animated">shader.Schema.animated</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L72" target="_blank" rel="noopener" title="shader.Schema.animated on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.Schema.animated(s: Schema) -> bool
```

Whether the shader's tags say it moves with `frame.time`.

<div class="ref-item" id="shader-Schema-find" data-of="shader.Schema"><a class="ref-name" href="#shader-Schema-find">shader.Schema.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L64" target="_blank" rel="noopener" title="shader.Schema.find on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.Schema.find(s: Schema, name: str) -> Option<u64>
```

The index of the param named `name`.

<div class="ref-item" id="shader-Schema-params" data-of="shader.Schema"><a class="ref-name" href="#shader-Schema-params">shader.Schema.params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L57" target="_blank" rel="noopener" title="shader.Schema.params on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.Schema.params(s: Schema) -> [Param] from { s }
```

The controls in the order `Params` declares them. Every list of values follows the same order.

<div class="ref-item" id="shader-Schema-size" data-of="shader.Schema"><a class="ref-name" href="#shader-Schema-size">shader.Schema.size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L61" target="_blank" rel="noopener" title="shader.Schema.size on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.Schema.size(s: Schema) -> u64
```

The uniform buffer's size in bytes, which is the length `pack_params` returns.

</div>

<div class="ref-item" id="shader-Setting"><a class="ref-name" href="#shader-Setting">shader.Setting</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/controls.blood#L9" target="_blank" rel="noopener" title="shader.Setting on GitHub">pkg/shader/controls.blood ↗</a></div>

```blood sig
pub struct shader.Setting { name: str, value: str }
```

A named text value: a param's setting (`speed` = `0.5`) or a design token
(`--color-primary` = `#5b5bf0`).

<div class="ref-item" id="shader-Shader"><a class="ref-name" href="#shader-Shader">shader.Shader</a><a class="ref-of" href="#of-shader-Shader">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L12" target="_blank" rel="noopener" title="shader.Shader on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub struct shader.Shader
```

A loaded shader. A `GpuOnly` shader's `prog` holds only the Params fields.

<div class="ref-members" id="of-shader-Shader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="shader-Shader-key" data-of="shader.Shader"><a class="ref-name" href="#shader-Shader-key">shader.Shader.key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L29" target="_blank" rel="noopener" title="shader.Shader.key on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.Shader.key(sh: Shader) -> u64
```

The FNV-1a hash of `wgsl()`, a pipeline cache key.

<div class="ref-item" id="shader-Shader-msl" data-of="shader.Shader"><a class="ref-name" href="#shader-Shader-msl">shader.Shader.msl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/msl.blood#L141" target="_blank" rel="noopener" title="shader.Shader.msl on GitHub">pkg/shader/msl.blood ↗</a></div>

```blood sig
pub fn shader.Shader.msl(sh: Shader) -> str fails { Error }
```

Emits a standalone MSL 3.x module for `sh` matching the two-buffer `Frame` (`[[buffer(0)]]`) /
`Params` (`[[buffer(1)]]`) ABI, entry points `shader_vs` / `shader_fs` / `shader_fs_pm`, and
shared per-fragment loop budget. Callers must compile the emitted source with
`MTLMathModeSafe` / `-fmetal-math-mode=safe` (MSL 3.2+, macOS 15.0 / iOS 18.0; with `xcrun
metal` pair it with `-mmacosx-version-min=15.0`). On MSL 3.0–3.1 SDKs (prior to macOS 15.0 /
iOS 18.0), fall back to `opts.fastMathEnabled = NO` / `-fno-fast-math`; `MTLMathModeSafe`
retains the default fast math functions while `-fno-fast-math` also switches those functions.
Either mode disables fast-math assumptions that break `_s_i32`/`_s_u32` `isnan`/infinity
saturation and the IEEE-754 parity of `_s_mod`, `fma`, `_s_sign`, and `faceforward`
(including signed zero). Refuses `.GpuOnly` shaders (outside the parsed subset).

<div class="ref-item" id="shader-Shader-render_cpu" data-of="shader.Shader"><a class="ref-name" href="#shader-Shader-render_cpu">shader.Shader.render_cpu</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L188" target="_blank" rel="noopener" title="shader.Shader.render_cpu on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.Shader.render_cpu(sh: Shader, vals: Vec<V>, w: u64, h: u64, time: f32, mut out: Vec<u8>) fails { Error }
```

CPU render: `w` x `h` straight-alpha RGBA8 into `out` at `time` seconds (pointer centred,
dpr 1, seed 0).

<div class="ref-item" id="shader-Shader-render_frame" data-of="shader.Shader"><a class="ref-name" href="#shader-Shader-render_frame">shader.Shader.render_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L194" target="_blank" rel="noopener" title="shader.Shader.render_frame on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.Shader.render_frame(sh: Shader, vals: Vec<V>, frame: Vec<V>, mut out: Vec<u8>) fails { Error }
```

CPU render with explicit frame uniforms (`frame_values`); the frame's resolution sets the
image size.

<div class="ref-item" id="shader-Shader-runs" data-of="shader.Shader"><a class="ref-name" href="#shader-Shader-runs">shader.Shader.runs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L37" target="_blank" rel="noopener" title="shader.Shader.runs on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.Shader.runs(sh: Shader) -> Runs
```

Where the shader renders. `render_cpu` refuses a `GpuOnly` one.

<div class="ref-item" id="shader-Shader-schema" data-of="shader.Shader"><a class="ref-name" href="#shader-Shader-schema">shader.Shader.schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L33" target="_blank" rel="noopener" title="shader.Shader.schema on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.Shader.schema(sh: Shader) -> view Schema from { sh }
```

The controls and the uniform layout.

<div class="ref-item" id="shader-Shader-wgsl" data-of="shader.Shader"><a class="ref-name" href="#shader-Shader-wgsl">shader.Shader.wgsl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L25" target="_blank" rel="noopener" title="shader.Shader.wgsl on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.Shader.wgsl(sh: Shader) -> view str from { sh }
```

The bounded WGSL module a GPU host compiles.

</div>

<div class="ref-item" id="shader-St"><a class="ref-name" href="#shader-St">shader.St</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L323" target="_blank" rel="noopener" title="shader.St on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub struct shader.St { op: u8, ty: u8, n: u32, a: u32, b: u32, c: u32, line: u32 }
```

One statement. STORE: slot `a` = expr `b` (coerced to `ty` when set; `c` = 1 for `const`).
ASSIGN: slot `a`, lane
mask/swizzle `c` (lanes `n`, 0 = whole), compound op `ty` (255 = plain), expr `b`.
IF: cond `a`, then-block `b`, else-block `c` (NONE = none). LOOP: cond `a` (NONE = forever),
body block `b`, continuing statement `c` (NONE = none). RETURN: expr `a` (NONE = none).
BLOCK: statements `list[a .. a + n]`.

<div class="ref-item" id="shader-Tok"><a class="ref-name" href="#shader-Tok">shader.Tok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L31" target="_blank" rel="noopener" title="shader.Tok on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub struct shader.Tok { kind: u8, a: u64, b: u64, line: u64, fv: f64, iv: u64, ik: u8 }
```

A token: kind, source span, line; numbers carry their value (`ik` = the int literal's kind).

<div class="ref-item" id="shader-V"><a class="ref-name" href="#shader-V">shader.V</a><a class="ref-of" href="#of-shader-V">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L21" target="_blank" rel="noopener" title="shader.V on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub struct shader.V { k: u8, n: u8, f0: f32, f1: f32, f2: f32, f3: f32, u0: u32, u1: u32, u2: u32, u3: u32, ai: i64, af: f64 }
```

One value: kind, lane count (1 = scalar), float lanes and integer lanes.

<div class="ref-members" id="of-shader-V">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="shader-V-as_f" data-of="shader.V"><a class="ref-name" href="#shader-V-as_f">shader.V.as_f</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L68" target="_blank" rel="noopener" title="shader.V.as_f on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.V.as_f(v: V, i: u8) -> f32
```

Lane `i` as an f32, whatever the kind (abstract and concrete both keep their exact value
until the final conversion to f32).

<div class="ref-item" id="shader-V-as_f64" data-of="shader.V"><a class="ref-name" href="#shader-V-as_f64">shader.V.as_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L72" target="_blank" rel="noopener" title="shader.V.as_f64 on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.V.as_f64(v: V, i: u8) -> f64
```

Lane `i` as an AbstractFloat-compatible f64.

<div class="ref-item" id="shader-V-f" data-of="shader.V"><a class="ref-name" href="#shader-V-f">shader.V.f</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L38" target="_blank" rel="noopener" title="shader.V.f on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.V.f(v: V, i: u8) -> f32
```

<div class="ref-item" id="shader-V-is_int" data-of="shader.V"><a class="ref-name" href="#shader-V-is_int">shader.V.is_int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L63" target="_blank" rel="noopener" title="shader.V.is_int on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.V.is_int(v: V) -> bool
```

<div class="ref-item" id="shader-V-set_f" data-of="shader.V"><a class="ref-name" href="#shader-V-set_f">shader.V.set_f</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L50" target="_blank" rel="noopener" title="shader.V.set_f on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.V.set_f(mut v: V, i: u8, x: f32)
```

<div class="ref-item" id="shader-V-set_u" data-of="shader.V"><a class="ref-name" href="#shader-V-set_u">shader.V.set_u</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L55" target="_blank" rel="noopener" title="shader.V.set_u on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.V.set_u(mut v: V, i: u8, x: u32)
```

<div class="ref-item" id="shader-V-to_kind" data-of="shader.V"><a class="ref-name" href="#shader-V-to_kind">shader.V.to_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L94" target="_blank" rel="noopener" title="shader.V.to_kind on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.V.to_kind(v: V, k: u8) -> V
```

`v` converted lane by lane to concrete kind `k` (WGSL value conversion: float to int truncates
and saturates, int to int keeps the bits, bool is 0/1 and any non-zero is true).

<div class="ref-item" id="shader-V-u" data-of="shader.V"><a class="ref-name" href="#shader-V-u">shader.V.u</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L44" target="_blank" rel="noopener" title="shader.V.u on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.V.u(v: V, i: u8) -> u32
```

<div class="ref-item" id="shader-V-widen" data-of="shader.V"><a class="ref-name" href="#shader-V-widen">shader.V.widen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L101" target="_blank" rel="noopener" title="shader.V.widen on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.V.widen(v: V, n: u8) -> V
```

`v` with `n` lanes: a scalar splats, a vector keeps its first `n`.

</div>


## Enums

<div class="ref-item" id="shader-Control"><a class="ref-name" href="#shader-Control">shader.Control</a><a class="ref-of" href="#of-shader-Control">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L8" target="_blank" rel="noopener" title="shader.Control on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub enum shader.Control { Knob, Int, Color, Point, Vec, Choice, Toggle, Angle, Seed, Monitor, Hidden }
```

What a param is drawn as (knobs/leva vocabulary).

<div class="ref-members" id="of-shader-Control">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="shader-Control-name" data-of="shader.Control"><a class="ref-name" href="#shader-Control-name">shader.Control.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L10" target="_blank" rel="noopener" title="shader.Control.name on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.Control.name(c: Control) -> str
```

</div>

<div class="ref-item" id="shader-Runs"><a class="ref-name" href="#shader-Runs">shader.Runs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L9" target="_blank" rel="noopener" title="shader.Runs on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub enum shader.Runs { Anywhere, GpuOnly }
```

Where a shader renders: anywhere (the CPU reference runs it too), or only on a GPU because its
body is outside the interpreter's subset.


## Functions

<div class="ref-item" id="shader-assemble"><a class="ref-name" href="#shader-assemble">shader.assemble</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L119" target="_blank" rel="noopener" title="shader.assemble on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.assemble(source: str) -> str
```

The full WGSL module for `source`: the host block, the prelude, the shader, the entry points.

<div class="ref-item" id="shader-bind_value"><a class="ref-name" href="#shader-bind_value">shader.bind_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/controls.blood#L59" target="_blank" rel="noopener" title="shader.bind_value on GitHub">pkg/shader/controls.blood ↗</a></div>

```blood sig
pub fn shader.bind_value(p: Param, text: str, tokens: [Setting]) -> V fails { Error }
```

`text` for param `p`, resolving a `var(--token)` through `tokens`: a colour token feeds a
colour param, a number or `px` dimension token a numeric one. An unknown token uses the
`var()` fallback when it has one.

<div class="ref-item" id="shader-bind_values"><a class="ref-name" href="#shader-bind_values">shader.bind_values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/controls.blood#L122" target="_blank" rel="noopener" title="shader.bind_values on GitHub">pkg/shader/controls.blood ↗</a></div>

```blood sig
pub fn shader.bind_values(s: Schema, given: [Setting], tokens: [Setting]) -> Vec<V> fails { Error }
```

Uniform values for every param of `s` from `given` settings and design `tokens`. Expanded
4-lane `@vec` knob keys (`key.{x,y,z,w}`) override the matching lane. A setting naming no
param is refused.

<div class="ref-item" id="shader-bounded_module"><a class="ref-name" href="#shader-bounded_module">shader.bounded_module</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L87" target="_blank" rel="noopener" title="shader.bounded_module on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.bounded_module(source: str, has_params: bool) -> str fails { Error }
```

<div class="ref-item" id="shader-color_bits"><a class="ref-name" href="#shader-color_bits">shader.color_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/color.blood#L7" target="_blank" rel="noopener" title="shader.color_bits on GitHub">pkg/shader/color.blood ↗</a></div>

```blood sig
pub fn shader.color_bits(s: str) -> Option<u32>
```

A colour's 0xRRGGBBAA from text, or `.None` when it is not one.

<div class="ref-item" id="shader-controls_json"><a class="ref-name" href="#shader-controls_json">shader.controls_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/controls.blood#L258" target="_blank" rel="noopener" title="shader.controls_json on GitHub">pkg/shader/controls.blood ↗</a></div>

```blood sig
pub fn shader.controls_json(sh: Shader, vals: [V], texts: [str]) -> str
```

The control schema of `sh` with current values `vals` and their texts as written `texts`
(one each per param): `{v, shader, name, about, tags, animated, size, params[], knobs[], leva{}}`.

<div class="ref-item" id="shader-default_values"><a class="ref-name" href="#shader-default_values">shader.default_values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L177" target="_blank" rel="noopener" title="shader.default_values on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.default_values(s: Schema) -> Vec<V>
```

Default values of every param. A token-bound default (`var(--x)`) takes the control's
inferred default; `bind_values` resolves real tokens.

<div class="ref-item" id="shader-derive_schema"><a class="ref-name" href="#shader-derive_schema">shader.derive_schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L293" target="_blank" rel="noopener" title="shader.derive_schema on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.derive_schema(src: str, prog: Prog, head: u64) -> Schema fails { Error }
```

The schema of `src` (the shader's own source, without host/prelude/entry), checked against the
fields `prog` parsed. `head` is how many assembled lines precede `src` in `prog`. A malformed
annotation is refused with its line.

<div class="ref-item" id="shader-eval_consts"><a class="ref-name" href="#shader-eval_consts">shader.eval_consts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/interp.blood#L944" target="_blank" rel="noopener" title="shader.eval_consts on GitHub">pkg/shader/interp.blood ↗</a></div>

```blood sig
pub fn shader.eval_consts(mut p: Prog) fails { Error }
```

Evaluates the module constants in order (each may use the ones before it).

<div class="ref-item" id="shader-field_index"><a class="ref-name" href="#shader-field_index">shader.field_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L509" target="_blank" rel="noopener" title="shader.field_index on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.field_index(p: Prog, name: str) -> Option<u64>
```

The index of the Params field named `name`.

<div class="ref-item" id="shader-fnum"><a class="ref-name" href="#shader-fnum">shader.fnum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L154" target="_blank" rel="noopener" title="shader.fnum on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.fnum(x: f64) -> str
```

`0.35`, `-1`, `6.2831` with no trailing zeros (JSON-safe; six fractional digits at most).

<div class="ref-item" id="shader-frame_values"><a class="ref-name" href="#shader-frame_values">shader.frame_values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L559" target="_blank" rel="noopener" title="shader.frame_values on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.frame_values(w: u64, h: u64, time: f32, dpr: f32, pointer_x: f32, pointer_y: f32, seed: f32) -> Vec<V>
```

The six frame uniforms in FRAME_FIELDS order.

<div class="ref-item" id="shader-gpu_source"><a class="ref-name" href="#shader-gpu_source">shader.gpu_source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L97" target="_blank" rel="noopener" title="shader.gpu_source on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.gpu_source(id: str, source: str) -> Shader fails { Error }
```

Loads `source` for a GPU host only: the schema comes from `Params` and the annotations, but
the body is not checked against the interpreter's subset (a GPU compiler judges it). It
never synthesizes a body or reads declarations inside comments.

<div class="ref-item" id="shader-hex_of"><a class="ref-name" href="#shader-hex_of">shader.hex_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/color.blood#L15" target="_blank" rel="noopener" title="shader.hex_of on GitHub">pkg/shader/color.blood ↗</a></div>

```blood sig
pub fn shader.hex_of(bits: u32) -> str
```

`#rrggbb` (opaque) or `#rrggbbaa`.

<div class="ref-item" id="shader-index_module"><a class="ref-name" href="#shader-index_module">shader.index_module</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L590" target="_blank" rel="noopener" title="shader.index_module on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.index_module(src: str) -> Parser fails { Error }
```

Lexes `src`, checks delimiter balance and nesting, and collects module-scope function names
(pass 1: functions may be used before they are declared).

<div class="ref-item" id="shader-infer"><a class="ref-name" href="#shader-infer">shader.infer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L195" target="_blank" rel="noopener" title="shader.infer on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.infer(name: str, ty: u8) -> Control
```

The control a field gets when no annotation names one.

<div class="ref-item" id="shader-infer_default"><a class="ref-name" href="#shader-infer_default">shader.infer_default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L244" target="_blank" rel="noopener" title="shader.infer_default on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.infer_default(p: Param) -> str
```

The default text a control gets when the annotation gives none.

<div class="ref-item" id="shader-is_alpha"><a class="ref-name" href="#shader-is_alpha">shader.is_alpha</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L33" target="_blank" rel="noopener" title="shader.is_alpha on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.is_alpha(c: u8) -> bool
```

<div class="ref-item" id="shader-is_digit"><a class="ref-name" href="#shader-is_digit">shader.is_digit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L34" target="_blank" rel="noopener" title="shader.is_digit on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.is_digit(c: u8) -> bool
```

<div class="ref-item" id="shader-knobs_json"><a class="ref-name" href="#shader-knobs_json">shader.knobs_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/controls.blood#L330" target="_blank" rel="noopener" title="shader.knobs_json on GitHub">pkg/shader/controls.blood ↗</a></div>

```blood sig
pub fn shader.knobs_json(s: Schema, vals: [V]) -> str
```

knobs `ControlDescriptor[]` (`createRemoteControls`): one per visible param (4-lane `@vec`
expands to four `key.{x,y,z,w}` `"knob"` descriptors, since `knobs` supports `vec2`/`vec3`
only), folders as groups.

<div class="ref-item" id="shader-leva_json"><a class="ref-name" href="#shader-leva_json">shader.leva_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/controls.blood#L378" target="_blank" rel="noopener" title="shader.leva_json on GitHub">pkg/shader/controls.blood ↗</a></div>

```blood sig
pub fn shader.leva_json(s: Schema, vals: [V]) -> str
```

A leva `useControls` schema: `{folder: {key: {value, label, min, max, step, options}}}`
(folderless params at the top level).

<div class="ref-item" id="shader-lex"><a class="ref-name" href="#shader-lex">shader.lex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L121" target="_blank" rel="noopener" title="shader.lex on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.lex(s: str) -> Vec<Tok> fails { Error }
```

The tokens of `s`, ending in one `T_EOF`. Nested block comments are skipped.

<div class="ref-item" id="shader-library_ids"><a class="ref-name" href="#shader-library_ids">shader.library_ids</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/library.blood#L905" target="_blank" rel="noopener" title="shader.library_ids on GitHub">pkg/shader/library.blood ↗</a></div>

```blood sig
pub fn shader.library_ids() -> Vec<str>
```

The curated library's ids, sorted.

<div class="ref-item" id="shader-library_source"><a class="ref-name" href="#shader-library_source">shader.library_source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/library.blood#L908" target="_blank" rel="noopener" title="shader.library_source on GitHub">pkg/shader/library.blood ↗</a></div>

```blood sig
pub fn shader.library_source(id: str) -> Option<str>
```

A library shader's source, or `.None` for an unknown id.

<div class="ref-item" id="shader-line_count"><a class="ref-name" href="#shader-line_count">shader.line_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L156" target="_blank" rel="noopener" title="shader.line_count on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.line_count(s: str) -> u64
```

How many newlines `s` holds.

<div class="ref-item" id="shader-load"><a class="ref-name" href="#shader-load">shader.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L168" target="_blank" rel="noopener" title="shader.load on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.load(id: str) -> Shader fails { Error }
```

A library shader by id.

<div class="ref-item" id="shader-load_module"><a class="ref-name" href="#shader-load_module">shader.load_module</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L114" target="_blank" rel="noopener" title="shader.load_module on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.load_module(id: str, source: str) -> Shader fails { Error }
```

Loads `source` for the CPU reference when its body is in the subset, else for a GPU host only.

<div class="ref-item" id="shader-load_source"><a class="ref-name" href="#shader-load_source">shader.load_source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L130" target="_blank" rel="noopener" title="shader.load_source on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub fn shader.load_source(id: str, source: str) -> Shader fails { Error }
```

Loads shader source `source` under `id`: assembles, parses, evaluates constants, derives the
schema. Lines in errors are relative to `source` itself.

<div class="ref-item" id="shader-pack_frame"><a class="ref-name" href="#shader-pack_frame">shader.pack_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L564" target="_blank" rel="noopener" title="shader.pack_frame on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.pack_frame(fr: [V]) -> Vec<u8> requires fr.len() == FRAME_FIELDS.len()
```

The 32-byte `Frame` uniform (binding 0) of `frame_values`.

<div class="ref-item" id="shader-pack_params"><a class="ref-name" href="#shader-pack_params">shader.pack_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L545" target="_blank" rel="noopener" title="shader.pack_params on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.pack_params(s: Schema, vals: [V]) -> Vec<u8> requires vals.len() == s.params.len() && schema_layout_ok(s)
```

Little-endian uniform bytes of `vals` (one per param) in the schema's layout (binding 1).

<div class="ref-item" id="shader-param_text"><a class="ref-name" href="#shader-param_text">shader.param_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/controls.blood#L19" target="_blank" rel="noopener" title="shader.param_text on GitHub">pkg/shader/controls.blood ↗</a></div>

```blood sig
pub fn shader.param_text(p: Param, given: [Setting]) -> str
```

The text param `p` has among `given` (else the schema default).

<div class="ref-item" id="shader-parse"><a class="ref-name" href="#shader-parse">shader.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L669" target="_blank" rel="noopener" title="shader.parse on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.parse(src: str) -> Prog fails { Error }
```

Parses a whole module: host block, prelude, shader, entry points (entry points with
`@builtin` parameters are skipped: the interpreter calls `shade` itself).

<div class="ref-item" id="shader-plays"><a class="ref-name" href="#shader-plays">shader.plays</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/controls.blood#L466" target="_blank" rel="noopener" title="shader.plays on GitHub">pkg/shader/controls.blood ↗</a></div>

```blood sig
pub fn shader.plays(sh: Shader, vals: [V], play: bool) -> bool
```

Whether a shader plays live: tagged `animated`, `play` on, and a non-zero `speed` param when
it has one. Otherwise a host renders it once.

<div class="ref-item" id="shader-q8"><a class="ref-name" href="#shader-q8">shader.q8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/interp.blood#L970" target="_blank" rel="noopener" title="shader.q8 on GitHub">pkg/shader/interp.blood ↗</a></div>

```blood sig
pub fn shader.q8(x: f32) -> u8
```

<div class="ref-item" id="shader-render_prog"><a class="ref-name" href="#shader-render_prog">shader.render_prog</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/interp.blood#L991" target="_blank" rel="noopener" title="shader.render_prog on GitHub">pkg/shader/interp.blood ↗</a></div>

```blood sig
pub fn shader.render_prog(p: Prog, frame: Vec<V>, params: Vec<V>, w: u64, h: u64, mut out: Vec<u8>) fails { Error }
```

Renders a w x h straight-alpha RGBA8 image on the CPU. `frame` is the 6 frame uniforms in
FRAME_FIELDS order (resolution must equal w, h), `params` one value per Params field.

<div class="ref-item" id="shader-runtime_config"><a class="ref-name" href="#shader-runtime_config">shader.runtime_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/controls.blood#L438" target="_blank" rel="noopener" title="shader.runtime_config on GitHub">pkg/shader/controls.blood ↗</a></div>

```blood sig
pub fn shader.runtime_config(sh: Shader, vals: [V], time: f32, play: bool) -> str
```

The config a WebGPU runtime mounts: the assembled WGSL, the uniform layout, values (lanes),
time and whether it plays.

<div class="ref-item" id="shader-serr"><a class="ref-name" href="#shader-serr">shader.serr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L13" target="_blank" rel="noopener" title="shader.serr on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.serr(move msg: str, line: u64) -> Error
```

<div class="ref-item" id="shader-ty_k"><a class="ref-name" href="#shader-ty_k">shader.ty_k</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L365" target="_blank" rel="noopener" title="shader.ty_k on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.ty_k(t: u8) -> u8
```

<div class="ref-item" id="shader-ty_n"><a class="ref-name" href="#shader-ty_n">shader.ty_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L366" target="_blank" rel="noopener" title="shader.ty_n on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.ty_n(t: u8) -> u8
```

<div class="ref-item" id="shader-ty_of"><a class="ref-name" href="#shader-ty_of">shader.ty_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L364" target="_blank" rel="noopener" title="shader.ty_of on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.ty_of(k: u8, n: u8) -> u8
```

<div class="ref-item" id="shader-ty_show"><a class="ref-name" href="#shader-ty_show">shader.ty_show</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L448" target="_blank" rel="noopener" title="shader.ty_show on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub fn shader.ty_show(t: u8) -> str
```

The WGSL spelling of a type code (`f32`, `vec3f`, `vec2u`).

<div class="ref-item" id="shader-vabs_f"><a class="ref-name" href="#shader-vabs_f">shader.vabs_f</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L33" target="_blank" rel="noopener" title="shader.vabs_f on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.vabs_f(x: f64) -> V
```

<div class="ref-item" id="shader-vabs_i"><a class="ref-name" href="#shader-vabs_i">shader.vabs_i</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L31" target="_blank" rel="noopener" title="shader.vabs_i on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.vabs_i(x: i64) -> V
```

<div class="ref-item" id="shader-value_of"><a class="ref-name" href="#shader-value_of">shader.value_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L472" target="_blank" rel="noopener" title="shader.value_of on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub fn shader.value_of(p: Param, s: str) -> V fails { Error }
```

The uniform value text `s` gives param `p`. A `var(--token)` is refused here; `bind_value`
resolves tokens first.

<div class="ref-item" id="shader-vb1"><a class="ref-name" href="#shader-vb1">shader.vb1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L35" target="_blank" rel="noopener" title="shader.vb1 on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.vb1(b: bool) -> V
```

<div class="ref-item" id="shader-vf"><a class="ref-name" href="#shader-vf">shader.vf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L27" target="_blank" rel="noopener" title="shader.vf on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.vf(n: u8, x: f32, y: f32, z: f32, w: f32) -> V
```

<div class="ref-item" id="shader-vf1"><a class="ref-name" href="#shader-vf1">shader.vf1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L25" target="_blank" rel="noopener" title="shader.vf1 on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.vf1(x: f32) -> V
```

<div class="ref-item" id="shader-vint"><a class="ref-name" href="#shader-vint">shader.vint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L29" target="_blank" rel="noopener" title="shader.vint on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.vint(k: u8, n: u8, a: u32, b: u32, c: u32, d: u32) -> V
```

<div class="ref-item" id="shader-vzero"><a class="ref-name" href="#shader-vzero">shader.vzero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L23" target="_blank" rel="noopener" title="shader.vzero on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub fn shader.vzero() -> V
```


## Constants

<div class="ref-item" id="shader-B_ADD"><a class="ref-name" href="#shader-B_ADD">shader.B_ADD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L283" target="_blank" rel="noopener" title="shader.B_ADD on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_ADD: u32
```

<div class="ref-item" id="shader-B_AND"><a class="ref-name" href="#shader-B_AND">shader.B_AND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L294" target="_blank" rel="noopener" title="shader.B_AND on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_AND: u32
```

<div class="ref-item" id="shader-B_DIV"><a class="ref-name" href="#shader-B_DIV">shader.B_DIV</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L286" target="_blank" rel="noopener" title="shader.B_DIV on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_DIV: u32
```

<div class="ref-item" id="shader-B_EQ"><a class="ref-name" href="#shader-B_EQ">shader.B_EQ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L292" target="_blank" rel="noopener" title="shader.B_EQ on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_EQ: u32
```

<div class="ref-item" id="shader-B_GE"><a class="ref-name" href="#shader-B_GE">shader.B_GE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L291" target="_blank" rel="noopener" title="shader.B_GE on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_GE: u32
```

<div class="ref-item" id="shader-B_GT"><a class="ref-name" href="#shader-B_GT">shader.B_GT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L290" target="_blank" rel="noopener" title="shader.B_GT on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_GT: u32
```

<div class="ref-item" id="shader-B_LE"><a class="ref-name" href="#shader-B_LE">shader.B_LE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L289" target="_blank" rel="noopener" title="shader.B_LE on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_LE: u32
```

<div class="ref-item" id="shader-B_LT"><a class="ref-name" href="#shader-B_LT">shader.B_LT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L288" target="_blank" rel="noopener" title="shader.B_LT on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_LT: u32
```

<div class="ref-item" id="shader-B_MOD"><a class="ref-name" href="#shader-B_MOD">shader.B_MOD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L287" target="_blank" rel="noopener" title="shader.B_MOD on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_MOD: u32
```

<div class="ref-item" id="shader-B_MUL"><a class="ref-name" href="#shader-B_MUL">shader.B_MUL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L285" target="_blank" rel="noopener" title="shader.B_MUL on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_MUL: u32
```

<div class="ref-item" id="shader-B_NE"><a class="ref-name" href="#shader-B_NE">shader.B_NE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L293" target="_blank" rel="noopener" title="shader.B_NE on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_NE: u32
```

<div class="ref-item" id="shader-B_OR"><a class="ref-name" href="#shader-B_OR">shader.B_OR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L295" target="_blank" rel="noopener" title="shader.B_OR on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_OR: u32
```

<div class="ref-item" id="shader-B_SHL"><a class="ref-name" href="#shader-B_SHL">shader.B_SHL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L297" target="_blank" rel="noopener" title="shader.B_SHL on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_SHL: u32
```

<div class="ref-item" id="shader-B_SHR"><a class="ref-name" href="#shader-B_SHR">shader.B_SHR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L298" target="_blank" rel="noopener" title="shader.B_SHR on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_SHR: u32
```

<div class="ref-item" id="shader-B_SUB"><a class="ref-name" href="#shader-B_SUB">shader.B_SUB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L284" target="_blank" rel="noopener" title="shader.B_SUB on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_SUB: u32
```

<div class="ref-item" id="shader-B_XOR"><a class="ref-name" href="#shader-B_XOR">shader.B_XOR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L296" target="_blank" rel="noopener" title="shader.B_XOR on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.B_XOR: u32
```

<div class="ref-item" id="shader-BUDGET_VAR"><a class="ref-name" href="#shader-BUDGET_VAR">shader.BUDGET_VAR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L43" target="_blank" rel="noopener" title="shader.BUDGET_VAR on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub const shader.BUDGET_VAR: str
```

The identifier the loop guard reserves in the bounded module.

<div class="ref-item" id="shader-BUILTIN_NAMES"><a class="ref-name" href="#shader-BUILTIN_NAMES">shader.BUILTIN_NAMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L461" target="_blank" rel="noopener" title="shader.BUILTIN_NAMES on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.BUILTIN_NAMES: [str; 47]
```

Builtin functions by code (an `E_BUILTIN` node's `b`).

<div class="ref-item" id="shader-E_AND"><a class="ref-name" href="#shader-E_AND">shader.E_AND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L275" target="_blank" rel="noopener" title="shader.E_AND on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_AND: u8
```

<div class="ref-item" id="shader-E_BIN"><a class="ref-name" href="#shader-E_BIN">shader.E_BIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L271" target="_blank" rel="noopener" title="shader.E_BIN on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_BIN: u8
```

<div class="ref-item" id="shader-E_BITCAST"><a class="ref-name" href="#shader-E_BITCAST">shader.E_BITCAST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L280" target="_blank" rel="noopener" title="shader.E_BITCAST on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_BITCAST: u8
```

<div class="ref-item" id="shader-E_BNOT"><a class="ref-name" href="#shader-E_BNOT">shader.E_BNOT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L274" target="_blank" rel="noopener" title="shader.E_BNOT on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_BNOT: u8
```

<div class="ref-item" id="shader-E_BUILTIN"><a class="ref-name" href="#shader-E_BUILTIN">shader.E_BUILTIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L278" target="_blank" rel="noopener" title="shader.E_BUILTIN on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_BUILTIN: u8
```

<div class="ref-item" id="shader-E_CALL"><a class="ref-name" href="#shader-E_CALL">shader.E_CALL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L277" target="_blank" rel="noopener" title="shader.E_CALL on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_CALL: u8
```

<div class="ref-item" id="shader-E_CONST"><a class="ref-name" href="#shader-E_CONST">shader.E_CONST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L267" target="_blank" rel="noopener" title="shader.E_CONST on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_CONST: u8
```

<div class="ref-item" id="shader-E_CTOR"><a class="ref-name" href="#shader-E_CTOR">shader.E_CTOR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L279" target="_blank" rel="noopener" title="shader.E_CTOR on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_CTOR: u8
```

<div class="ref-item" id="shader-E_FRAME"><a class="ref-name" href="#shader-E_FRAME">shader.E_FRAME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L268" target="_blank" rel="noopener" title="shader.E_FRAME on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_FRAME: u8
```

<div class="ref-item" id="shader-E_LIT"><a class="ref-name" href="#shader-E_LIT">shader.E_LIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L265" target="_blank" rel="noopener" title="shader.E_LIT on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_LIT: u8
```

<div class="ref-item" id="shader-E_LOCAL"><a class="ref-name" href="#shader-E_LOCAL">shader.E_LOCAL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L266" target="_blank" rel="noopener" title="shader.E_LOCAL on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_LOCAL: u8
```

<div class="ref-item" id="shader-E_NEG"><a class="ref-name" href="#shader-E_NEG">shader.E_NEG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L272" target="_blank" rel="noopener" title="shader.E_NEG on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_NEG: u8
```

<div class="ref-item" id="shader-E_NOT"><a class="ref-name" href="#shader-E_NOT">shader.E_NOT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L273" target="_blank" rel="noopener" title="shader.E_NOT on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_NOT: u8
```

<div class="ref-item" id="shader-E_OR"><a class="ref-name" href="#shader-E_OR">shader.E_OR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L276" target="_blank" rel="noopener" title="shader.E_OR on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_OR: u8
```

<div class="ref-item" id="shader-E_PARAM"><a class="ref-name" href="#shader-E_PARAM">shader.E_PARAM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L269" target="_blank" rel="noopener" title="shader.E_PARAM on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_PARAM: u8
```

<div class="ref-item" id="shader-E_SWZ"><a class="ref-name" href="#shader-E_SWZ">shader.E_SWZ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L270" target="_blank" rel="noopener" title="shader.E_SWZ on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.E_SWZ: u8
```

<div class="ref-item" id="shader-FRAME_FIELDS"><a class="ref-name" href="#shader-FRAME_FIELDS">shader.FRAME_FIELDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L355" target="_blank" rel="noopener" title="shader.FRAME_FIELDS on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.FRAME_FIELDS: [str; 6]
```

The host's `Frame` uniform fields, in binding order (`frame.<name>`).

<div class="ref-item" id="shader-GPU_LOOP_BUDGET"><a class="ref-name" href="#shader-GPU_LOOP_BUDGET">shader.GPU_LOOP_BUDGET</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L46" target="_blank" rel="noopener" title="shader.GPU_LOOP_BUDGET on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub const shader.GPU_LOOP_BUDGET: u64
```

Loop iterations one fragment or CPU pixel may run, shared by every loop.

<div class="ref-item" id="shader-K_A"><a class="ref-name" href="#shader-K_A">shader.K_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L13" target="_blank" rel="noopener" title="shader.K_A on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub const shader.K_A: u8
```

<div class="ref-item" id="shader-K_AF"><a class="ref-name" href="#shader-K_AF">shader.K_AF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L14" target="_blank" rel="noopener" title="shader.K_AF on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub const shader.K_AF: u8
```

<div class="ref-item" id="shader-K_B"><a class="ref-name" href="#shader-K_B">shader.K_B</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L12" target="_blank" rel="noopener" title="shader.K_B on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub const shader.K_B: u8
```

<div class="ref-item" id="shader-K_F"><a class="ref-name" href="#shader-K_F">shader.K_F</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L9" target="_blank" rel="noopener" title="shader.K_F on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub const shader.K_F: u8
```

<div class="ref-item" id="shader-K_I"><a class="ref-name" href="#shader-K_I">shader.K_I</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L10" target="_blank" rel="noopener" title="shader.K_I on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub const shader.K_I: u8
```

<div class="ref-item" id="shader-K_U"><a class="ref-name" href="#shader-K_U">shader.K_U</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L11" target="_blank" rel="noopener" title="shader.K_U on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub const shader.K_U: u8
```

<div class="ref-item" id="shader-MAX_CPU_SIDE"><a class="ref-name" href="#shader-MAX_CPU_SIDE">shader.MAX_CPU_SIDE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/interp.blood#L976" target="_blank" rel="noopener" title="shader.MAX_CPU_SIDE on GitHub">pkg/shader/interp.blood ↗</a></div>

```blood sig
pub const shader.MAX_CPU_SIDE: u64
```

Largest CPU render width or height (pixels), so `w * h * 4` stays bounded.

<div class="ref-item" id="shader-MAX_FIELDS"><a class="ref-name" href="#shader-MAX_FIELDS">shader.MAX_FIELDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L553" target="_blank" rel="noopener" title="shader.MAX_FIELDS on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.MAX_FIELDS: u64
```

Most fields a `Params` struct may declare.

<div class="ref-item" id="shader-MAX_PARAMS_BYTES"><a class="ref-name" href="#shader-MAX_PARAMS_BYTES">shader.MAX_PARAMS_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood#L75" target="_blank" rel="noopener" title="shader.MAX_PARAMS_BYTES on GitHub">pkg/shader/schema.blood ↗</a></div>

```blood sig
pub const shader.MAX_PARAMS_BYTES: u64
```

Largest `Params` uniform buffer, padding included.

<div class="ref-item" id="shader-MAX_SOURCE"><a class="ref-name" href="#shader-MAX_SOURCE">shader.MAX_SOURCE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood#L40" target="_blank" rel="noopener" title="shader.MAX_SOURCE on GitHub">pkg/shader/shader.blood ↗</a></div>

```blood sig
pub const shader.MAX_SOURCE: u64
```

Largest shader source accepted (bytes).

<div class="ref-item" id="shader-NONE"><a class="ref-name" href="#shader-NONE">shader.NONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L326" target="_blank" rel="noopener" title="shader.NONE on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.NONE: u32
```

<div class="ref-item" id="shader-S_ASSIGN"><a class="ref-name" href="#shader-S_ASSIGN">shader.S_ASSIGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L307" target="_blank" rel="noopener" title="shader.S_ASSIGN on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.S_ASSIGN: u8
```

<div class="ref-item" id="shader-S_BLOCK"><a class="ref-name" href="#shader-S_BLOCK">shader.S_BLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L314" target="_blank" rel="noopener" title="shader.S_BLOCK on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.S_BLOCK: u8
```

<div class="ref-item" id="shader-S_BREAK"><a class="ref-name" href="#shader-S_BREAK">shader.S_BREAK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L310" target="_blank" rel="noopener" title="shader.S_BREAK on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.S_BREAK: u8
```

<div class="ref-item" id="shader-S_CONTINUE"><a class="ref-name" href="#shader-S_CONTINUE">shader.S_CONTINUE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L311" target="_blank" rel="noopener" title="shader.S_CONTINUE on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.S_CONTINUE: u8
```

<div class="ref-item" id="shader-S_EXPR"><a class="ref-name" href="#shader-S_EXPR">shader.S_EXPR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L313" target="_blank" rel="noopener" title="shader.S_EXPR on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.S_EXPR: u8
```

<div class="ref-item" id="shader-S_IF"><a class="ref-name" href="#shader-S_IF">shader.S_IF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L308" target="_blank" rel="noopener" title="shader.S_IF on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.S_IF: u8
```

<div class="ref-item" id="shader-S_LOOP"><a class="ref-name" href="#shader-S_LOOP">shader.S_LOOP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L309" target="_blank" rel="noopener" title="shader.S_LOOP on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.S_LOOP: u8
```

<div class="ref-item" id="shader-S_RETURN"><a class="ref-name" href="#shader-S_RETURN">shader.S_RETURN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L312" target="_blank" rel="noopener" title="shader.S_RETURN on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.S_RETURN: u8
```

<div class="ref-item" id="shader-S_STORE"><a class="ref-name" href="#shader-S_STORE">shader.S_STORE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L306" target="_blank" rel="noopener" title="shader.S_STORE on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.S_STORE: u8
```

<div class="ref-item" id="shader-T_EOF"><a class="ref-name" href="#shader-T_EOF">shader.T_EOF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L26" target="_blank" rel="noopener" title="shader.T_EOF on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.T_EOF: u8
```

<div class="ref-item" id="shader-T_FLOAT"><a class="ref-name" href="#shader-T_FLOAT">shader.T_FLOAT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L23" target="_blank" rel="noopener" title="shader.T_FLOAT on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.T_FLOAT: u8
```

<div class="ref-item" id="shader-T_IDENT"><a class="ref-name" href="#shader-T_IDENT">shader.T_IDENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L22" target="_blank" rel="noopener" title="shader.T_IDENT on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.T_IDENT: u8
```

<div class="ref-item" id="shader-T_INT"><a class="ref-name" href="#shader-T_INT">shader.T_INT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L24" target="_blank" rel="noopener" title="shader.T_INT on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.T_INT: u8
```

<div class="ref-item" id="shader-T_PUNCT"><a class="ref-name" href="#shader-T_PUNCT">shader.T_PUNCT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood#L25" target="_blank" rel="noopener" title="shader.T_PUNCT on GitHub">pkg/shader/wgsl.blood ↗</a></div>

```blood sig
pub const shader.T_PUNCT: u8
```

<div class="ref-item" id="shader-TY_ABSTRACT"><a class="ref-name" href="#shader-TY_ABSTRACT">shader.TY_ABSTRACT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood#L17" target="_blank" rel="noopener" title="shader.TY_ABSTRACT on GitHub">pkg/shader/value.blood ↗</a></div>

```blood sig
pub const shader.TY_ABSTRACT: u8
```

STORE target that keeps an untyped `const` initializer in its abstract numeric kind.

<div class="ref-item" id="shader-WGSL_ENTRY"><a class="ref-name" href="#shader-WGSL_ENTRY">shader.WGSL_ENTRY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/library.blood#L256" target="_blank" rel="noopener" title="shader.WGSL_ENTRY on GitHub">pkg/shader/library.blood ↗</a></div>

```blood sig
pub const shader.WGSL_ENTRY: str
```

The entry points: the `params` binding, a fullscreen triangle and the fragment outputs.

<div class="ref-item" id="shader-WGSL_HOST"><a class="ref-name" href="#shader-WGSL_HOST">shader.WGSL_HOST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/library.blood#L7" target="_blank" rel="noopener" title="shader.WGSL_HOST on GitHub">pkg/shader/library.blood ↗</a></div>

```blood sig
pub const shader.WGSL_HOST: str
```

The host block: the frame uniform every shader reads as `frame.` (binding 0).

<div class="ref-item" id="shader-WGSL_PRELUDE"><a class="ref-name" href="#shader-WGSL_PRELUDE">shader.WGSL_PRELUDE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/library.blood#L20" target="_blank" rel="noopener" title="shader.WGSL_PRELUDE on GitHub">pkg/shader/library.blood ↗</a></div>

```blood sig
pub const shader.WGSL_PRELUDE: str
```

Helpers every shader may call (hashing, noise, colour spaces, dithering).


## Trait implementations

<p class="ref-impls"><code id="shader-Eq_for_ByteSpan">Eq for shader.ByteSpan</code> <code id="shader-Eq_for_Control">Eq for shader.Control</code> <code id="shader-Eq_for_CtorShadow">Eq for shader.CtorShadow</code> <code id="shader-Eq_for_Error">Eq for shader.Error</code> <code id="shader-Eq_for_Flow">Eq for shader.Flow</code> <code id="shader-Eq_for_ForInit">Eq for shader.ForInit</code> <code id="shader-Eq_for_ForScope">Eq for shader.ForScope</code> <code id="shader-Eq_for_LineMode">Eq for shader.LineMode</code> <code id="shader-Eq_for_LoopLimit">Eq for shader.LoopLimit</code> <code id="shader-Eq_for_Runs">Eq for shader.Runs</code> <code id="shader-Eq_for_SwizzleOp">Eq for shader.SwizzleOp</code> <code id="shader-Show_for_Control">Show for shader.Control</code> <code id="shader-Show_for_Error">Show for shader.Error</code> <code id="shader-Show_for_Runs">Show for shader.Runs</code></p>


## Files

| File | Items |
|---|---|
| [pkg/shader/color.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/color.blood) | 2 |
| [pkg/shader/controls.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/controls.blood) | 9 |
| [pkg/shader/interp.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/interp.blood) | 4 |
| [pkg/shader/library.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/library.blood) | 5 |
| [pkg/shader/msl.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/msl.blood) | 1 |
| [pkg/shader/schema.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/schema.blood) | 18 |
| [pkg/shader/shader.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/shader.blood) | 19 |
| [pkg/shader/value.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/value.blood) | 24 |
| [pkg/shader/wgsl.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl.blood) | 71 |
| [pkg/shader/wgsl/parser.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/parser.blood) | 14 |
| [pkg/shader/wgsl/swizzle.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/shader/wgsl/swizzle.blood) | 0 |
