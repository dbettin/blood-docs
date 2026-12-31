---
title: math
description: 2D and 3D vectors, matrices and quaternions. 544 public items.
---

```sh
blood pkg add math
```

This page has the README from [pkg/math](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/math) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `math` | 2D and 3D vectors, matrices and quaternions. |
| `math.tex` | Parses and lays out LaTeX math. |

Pure-Blood 2D/3D vectors, column-major matrices, Hamilton quaternions, affine transforms, and 3D geometry primitives, with parallel `f32` and `f64` linear algebra.
`caps: []`, zero dependencies beyond `std`, zero FFI, zero `unsafe`, and allocation-free
(verified with `@budget(max_heap_allocs: 0)` test wrappers in `math_tests.blood`, `geom_tests.blood`, and `dmath_tests.blood`).

## Conventions

- **Coordinate system:** Right-handed (`+X` right, `+Y` up, `-Z` forward). `Vec3.X.cross(Vec3.Y) == Vec3.Z`.
- **Matrices:** Column-major storage (`x_axis`, `y_axis`, `z_axis`, `w_axis`). Matrices act on
  column vectors on the right, so `a.mul(b)` applies `b` first and then `a`.
- **Angles:** Radians everywhere, following the right-hand rule (`+X` rotates `+Y -> +Z`,
  `+Y` rotates `+Z -> +X`, `+Z` rotates `+X -> +Y`).
- **Quaternions:** Hamilton `(x, y, z, w)` with identity `(0, 0, 0, 1)`. `Quat.integrate` uses the
  exponential map with world-space angular velocity (radians/sec); `Quat.canon` picks a single
  double-cover sign without normalizing.
- **Bounding boxes & rays:** `Aabb` stores closed `[min, max]` bounds, defaulting to `Aabb.EMPTY`
  (`+inf` / `-inf`), with `extents()` returning the full side lengths `max - min` (`Vec3.ZERO` when
  empty or non-finite). `Ray` evaluates `origin + dir * t` (`t >= 0`, `dir` need not be unit length),
  and `Ray.intersect_aabb` / `closest_seg_seg` run intermediate math in `f64` (53-bit significand) to
  avoid overflow/underflow and reduce cancellation (not exact arithmetic; `Ray.intersect_aabb` returns
  `t` rounded to the nearest `f32`).
- **Arithmetic:** Method-based (no operator overloading): `scale(s)` for scalar multiply and
  `mul(rhs)` for component-wise vector, matrix, quaternion or transform multiply.
- **Layout:** Every struct is tightly packed `@repr(C)` (`Vec3` is 12 bytes); value types
  up to 64 bytes `@derive(Eq, Copy)`, while `DMat3`/`DMat4` derive `Eq`.
- **Normalization stability:** `try_normalize` and `normalize_or_zero` (plus `Quat.normalize_or_identity`
  and quaternion matrix conversions) use max-component scaling and full-component finiteness
  checks so extreme finite magnitudes (down to subnormals and up to float max) normalize without
  overflow or underflow, while zero and non-finite inputs (including mixed NaN and finite lanes)
  return `.None` / zero / identity cleanly (`Quat.mul_vec3` uses `sqrt`-free `f64` intermediates).
- **Clip-space projections:** Always named explicitly:
  - `perspective_rh_zo`, `orthographic_rh_zo`: depth `[0, 1]` (Metal, Vulkan, WebGPU, DX12).
  - `perspective_rh_no`, `orthographic_rh_no`: depth `[-1, 1]` (OpenGL).
  - `perspective_infinite_reverse_rh`: depth `[1, 0]` (reverse-Z, infinite far plane).
- **Double precision:** `DVec2`/`DVec3`/`DVec4`, `DMat3`/`DMat4`, and `DQuat` use
  `f64` with the same column-major layout, right-handed basis, and clip-space projection
  conventions. `DVec*` lengths and normalization use max-component scaling;
  `DMat3.try_inverse` / `DMat4.try_inverse` and `DMat3.solve` / `DMat4.solve` share one
  partial-pivoted Gaussian elimination kernel with power-of-two row/column equilibration and
  a cancellation-based singularity bound. `DQuat` mirrors `Quat` conversion and
  interpolation behavior, adding `from_mat3`, `to_axis_angle`, and direct-quaternion
  `to_euler` (no `neg`, `canon`, `integrate`, `normalize_or_zero`, or `to_mat4`). All six types convert with
  `from_f32` and `to_f32`.

## Files & Types

| File | Types | Precision | Sizes (bytes) |
| --- | --- | --- | --- |
| `vec.blood` | `Vec2`, `Vec3`, `Vec4` | `f32` | 8, 12, 16 |
| `mat.blood` | `Mat3`, `Mat4` | `f32` | 36, 64 |
| `quat.blood` | `EulerRot`, `Quat` | `f32` | —, 16 |
| `transform.blood` | `Transform` | `f32` | 48 |
| `geom.blood` | `Aabb`, `Ray`, `ClosestPoints`, `closest_seg_seg` | `f32` | 24, 24, 32, — |
| `dvec.blood` | `DVec2`, `DVec3`, `DVec4` | `f64` | 16, 24, 32 |
| `dmat.blood` | `DMat3`, `DMat4` | `f64` | 72, 128 |
| `dquat.blood` | `DQuat` | `f64` | 32 |

## Example

```blood show
let view = math.Mat4.look_at_rh(math.Vec3.new(0.0, 2.0, 5.0), math.Vec3.ZERO, math.Vec3.Y)
let proj = math.Mat4.perspective_rh_zo(std.f32.PI * 0.25, 16.0 / 9.0, 0.1, 100.0)
let rot = math.Quat.from_rotation_y(std.f32.PI * 0.5)
let model = math.Transform.from_scale_rotation_translation(
    math.Vec3.splat(2.0),
    rot,
    math.Vec3.new(1.0, 0.0, -3.0),
)
let clip = proj.mul(view).mul_vec4(model.transform_point3(math.Vec3.X).extend(1.0))
```

## math.tex

Pure-Blood, zero-`unsafe` LaTeX/TeX math parser, OpenType `MATH` v1.0 metric reader, and TeXbook
Appendix G box-and-glue layout engine. Carries `caps: []`, depends only on `color` (pure-Blood,
`caps: []`, zero FFI), and has zero FFI and zero bundled font bytes.

| Module | Entry | Does |
|---|---|---|
| `math_tex.blood` | `typeset`, `typeset_with`, `typeset_font`, `layout_default` | parse-and-layout convenience entry points |
| `types.blood` | `MathDoc`, `Node`, `NodeId`, `MathBox`, `PlacedItem`, `Color`, `Tag`, `Limits`, `Macro`, `LayoutOptions`, `StyleState` | flat-arena AST, display primitives, colors, tags, tighten-only limits, macro definitions, style transitions, typed errors, hard caps |
| `metrics.blood` | `MathMetrics`, `MathMetrics.Axis`, `MathConstants`, `MathFont`, `FallbackMetrics`, `GlyphMetrics` | OpenType `MATH` metric trait (unified vertical/horizontal `MathVariants`), font storage, deterministic normalized fallback |
| `sfnt.blood` | `parse_font` | bounds-checked SFNT reader (`head`, `hhea`, `maxp`, `hmtx`, `cmap` 4/12, `MATH` v1.0 vertical and horizontal `MathVariants`) |
| `symbols.blood` | `lookup_symbol`, `lookup_operator`, `lookup_delimiter_*`, `map_math_alnum`, `tex_space_mu` | Greek, operators, delimiters, Unicode Math Alphanumerics, 8x8 TeX spacing |
| `macros.blood` | `expand_macros` | standalone bounded macro expander (`\newcommand`, `\renewcommand`, caller `Macro` slice) |
| `lexer.blood` | `lex_next`, `lex_text_group`, `decode_utf8_at` | bounded streaming LaTeX tokenizer, `%` comments, strict UTF-8 decoder |
| `parser.blood` | `parse`, `parse_bytes` | bounded recursive-descent parser into flat `MathDoc` |
| `layout.blood` | `layout` | Appendix G / OpenType `MATH` layouter emitting `MathBox` |

```blood show
let box = math.tex.typeset("x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}", math.tex.LayoutOptions.display(16.0))?
```

### Contract

- **Coordinates (baseline-relative, y-up, points).** `y = 0.0` is the main baseline, `height >= 0.0`
  is ascent upward (`+y`), and `depth >= 0.0` is descent downward (`-y`). For `PlacedItem.Glyph` and
  `PlacedItem.Text`, `(x, y)` is the pen baseline origin. For `PlacedItem.Rule`, `(x, y)` is the
  bottom-left corner spanning `[x, x + width] x [y, y + height]`. For `PlacedItem.Line`, a stroked
  segment runs from `(x0, y0)` to `(x1, y1)` with stroke width `thickness`.
- **Zero bundled font bytes.** `pkg/math/tex` embeds no `.otf` or `.ttf` data. Callers pass an
  external OpenType `MATH` font file (for example macOS's preinstalled `STIXTwoMath.otf` or a
  packaged sidecar) to `parse_font`, or implement `MathMetrics` directly to supply host-queried
  tight glyph bounding boxes for CFF fonts (which omit `glyf` `yMin`/`yMax` headers).
  `MathMetrics` exposes axis-parameterized `MathVariants` lookups via `MathMetrics.Axis`
  (`.Vertical`, `.Horizontal`): `variant_count`, `variant`, `assembly_info`, and `assembly_part`.
  `FallbackMetrics` provides deterministic normalized proportions matching STIX Two Math when no
  font file is loaded.
- **Unicode mapping.** ASCII math identifiers map to Unicode Mathematical Alphanumeric Symbols
  (for example `x` -> `U+1D465`, `h` -> `U+210E` Planck constant). `\mathbb` honors its seven BMP
  holes (`C`, `H`, `N`, `P`, `Q`, `R`, `Z`), `\mathcal` honors its uppercase and lowercase BMP
  holes (`B`, `E`, `F`, `H`, `I`, `L`, `M`, `R`, `e`, `g`, `o`), and `\mathfrak` honors its five
  BMP holes (`C`, `H`, `I`, `R`, `Z`). `\boldsymbol` maps Latin letters, digits, and Greek letters
  (including variants, `\nabla`, and `\partial`) to Mathematical Bold Italic (bold for digits).
  ASCII `-` maps to `U+2212` (minus sign) and `'` maps to `U+2032` (prime, parsed as a standalone
  `Ord` atom rather than `^{\prime}`). Greek commands emit standard Unicode Greek code points
  (`\alpha` -> `U+03B1`, `\pi` -> `U+03C0`).
- **Supported scope.** Grouping `{...}`, inline and display styles (`\displaystyle`,
  `\textstyle`, `\scriptstyle`, `\scriptscriptstyle`), superscripts and subscripts (`x_i^2`,
  `x^2_i`), fractions and binomials (`\frac`, `\dfrac`, `\tfrac`, `\cfrac` with optional
  `[l]`/`[c]`/`[r]`, `\binom`, `\dbinom`, `\tbinom`), `\sqrt`, `\sqrt[n]`, big operators (`\sum`,
  `\prod`, `\int`, `\oint`, `\bigcup`, `\bigcap`, ...) and named operators (including
  `\operatorname{...}` and `\operatorname*{...}`) with `\limits`/`\nolimits`, stacking (`\overset`,
  `\underset`, `\stackrel`), modulo (`\bmod`, `\mod{...}`, `\pmod{...}`; unbraced `\mod` remains
  a named operator), negation (`\not` mapping
  standard relations to precomposed Unicode code points and overlaying `U+0338` as a `Rel` atom
  otherwise), stretchy delimiters (`\left...\right` with zero or more `\middle` delimiters, and
  explicit sizing `\big`/`\Big`/`\bigg`/`\Bigg` plus `l`/`r`/`m` variants, supporting `()`, `[]`,
  `\{`, `\}`, `\lbrace`, `\rbrace`, `|`, `\|`, `\vert`, `\Vert`, `\lvert`, `\rvert`, `\lVert`,
  `\rVert`, `\langle`, `\rangle`, `\lfloor`, `\rfloor`, `\lceil`, `\rceil`, `/`, `\backslash`,
  `.`), spacing (`~`, `\,`, `\:`, `\>`, `\;`, `\!`, `\ `, `\thinspace`, `\medspace`,
  `\thickspace`, `\negthinspace`, `\negmedspace`, `\negthickspace`, `\enspace`, `\quad`, `\qquad`),
  `\text{...}` and `\textrm{...}` (with `~` preserved as a space), alphabets (`\mathrm`, `\mathbf`,
  `\mathit`, `\mathbb`, `\mathcal`, `\mathfrak`, `\mathsf`, `\mathtt`, `\boldsymbol`,
  `\mathnormal`), accents, bars, and horizontal braces (`\hat`, `\widehat`, `\bar`, `\vec`, `\tilde`,
  `\widetilde`, `\dot`, `\ddot`, `\acute`, `\grave`, `\breve`, `\check`, `\mathring`, `\overline`,
  `\underline`, `\overbrace`, `\underbrace`; narrow glyph accents emit spacing modifier code points
  matching `\hat`/`\tilde` except `\vec` which emits `U+2192`, wide `\widehat`/`\widetilde` query
  horizontal `MathVariants` on `U+0302`/`U+0303` and fall back to the widest available glyph at the
  current font size (or spacing `U+02C6`/`U+02DC` when present in the font, no assembly reaches the
  target, and either the combining glyph is missing from the font or neither the base nor any
  available variant has positive width),
  `\overbrace`/`\underbrace` query `U+23DE`/`U+23DF` as `AtomKind.Op` with
  `LimitMode.Limits` and fall back to a 4-rule brace when wider than the base glyph, `\underline`
  and braces reuse `overbar_*` constants, and barless fractions (`\binom`/`\dbinom`/`\tbinom`) reuse
  `fraction_*` shift constants because `MathConstants` has no `stack_*` shift fields yet),
  extensible arrows (`\xrightarrow[below]{above}` on `U+2192` and `\xleftarrow[below]{above}` on
  `U+2190` as `AtomKind.Rel`, stretching via horizontal `MathVariants` or a rule shaft plus arrow
  glyph fallback with `0.5 em` total label padding and `upper_limit_*`/`lower_limit_*` spacing;
  groups of zero-extent, itemless empty atoms such as `{}` or `\phantom{}` stay empty while
  item-emitting or non-zero-extent groups such as `\text{}` are still placed and spacing-only
  labels still widen the arrow),
  phantoms (`\phantom`, `\hphantom`, `\vphantom`), framed boxes (`\boxed`), diagonal cancellations
  (`\cancel`, `\bcancel`, `\xcancel`), colors (`\color{...}`, `\textcolor{...}{...}`), top-level
  equation tags (`\tag{...}`, `\tag*{...}`; `\label` remains unsupported and fails with
  `ParseErrorKind.UnknownCommand`), common Greek/relation/arrow/harpoon/binary/miscellaneous symbols,
  `\substack{...}`, and environments (`matrix`, `pmatrix`, `bmatrix`, `Bmatrix`, `vmatrix`,
  `Vmatrix`, their starred `matrix*`..`Vmatrix*` variants with optional `[l]`/`[c]`/`[r]` alignment,
  `smallmatrix`, `cases`, `aligned`, `align`, `align*`, `split`, `gather`, `gather*`, `gathered`,
  and `array{colspec}` with `l`/`c`/`r`, `|` vertical rules, and `\hline`), all supporting optional
  `\\[dim]` row-spacing brackets.
- **Delimiter and environment conventions.**
  - `\middle` is accepted only directly inside `\left...\right` (not inside nested `{...}`),
    stretches to the same symmetric target height as the enclosing `\left` and `\right`, and is
    spaced as `Ord` (write `\,\middle|\,` for extra space).
  - `\big`, `\Big`, `\bigg`, and `\Bigg` target total heights of `1.2`, `1.8`, `2.4`, and `3.0`
    times the current font size, centered on the math axis, with atom classes `Ord` (bare), `Open`
    (`l`), `Close` (`r`), and `Rel` (`m`).
  - `\begin{env}` and `\end{env}` must match strictly, including trailing `*`. `Vmatrix` emits
    `U+2225` to match `\|`, `\Vert`, `\lVert`, `\rVert`, and `FallbackMetrics` delimiter extents.
    `align`/`align*`/`split` share `aligned` alternating right/left display-style layout (without
    equation numbering); `gather`/`gather*`/`gathered` center single-column display-style rows and
    reject `&`. `\substack{...}` is single-column (rejects `&`) and keeps `Script`/`ScriptScript`
    when already in a script style, otherwise using `Script`.
  - `array` column formats cap both columns and `|` rules at `limits.max_matrix_cells` (default
    `MAX_MATRIX_CELLS`), require at least one column, reject extra `&` cells past the declared
    count, and allow `\hline` (including repeated and trailing `\hline` after `\\`) up to
    `limits.max_items` (default `MAX_ITEMS`).
  - `\\[dim]` parses signed finite decimal TeX dimensions with units `pt` (`1`), `bp`
    (`72.27 / 72`), `pc` (`12`), `in` (`72.27`), `cm` (`72.27 / 2.54`), `mm` (`72.27 / 25.4`),
    `px` (`0.75`), `em` (`sz`), `ex` (`accent_base_height * sz`, or `0.43 * sz` if non-positive),
    and `mu` (`sz / 18`). Gaps whose magnitude exceeds `MAX_LOGICAL_DIM` fail layout with
    `LayoutErrorKind.LimitExceeded`; negative gaps clamp the effective inter-row gap at `0.0`.
- **Phantoms, boxes, cancellations, colors, and tags.**
  - `\phantom`, `\hphantom`, and `\vphantom` lay out their body (enforcing depth, visit, and
    `limits.max_items` limits), discard all emitted primitives, and return an `Ord` box keeping
    `(width, height, depth)`, `(width, 0, 0)`, or `(0, height, depth)`.
  - `\boxed{body}` shifts `body` by `rule_thickness + 0.3 * font_size` (using
    `max(0.01, fraction_rule_thickness) * font_size`) and emits four `PlacedItem.Rule` edges forming
    a closed rectangle with non-overlapping corners. `\cancel`, `\bcancel`, and `\xcancel` keep the
    body's extents and emit one or two `PlacedItem.Line` diagonals with the same rule thickness.
  - `\color{c}` (scoped to the enclosing row, group, or cell, without disturbing `Bin`/`Rel`
    spacing) and `\textcolor{c}{body}` parse `c` via `pkg/color` after trimming ASCII whitespace:
    hex (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`), `rgb(...)`/`rgba(...)`, and the 148 standard
    CSS/SVG named colors (ASCII case-insensitive; invalid or empty values fail with
    `ParseErrorKind.InvalidColor`). `Color` stores 8-bit sRGB with straight alpha.
    `MathBox.item_colors` stays empty when no emitted item is colored and is otherwise parallel to
    `MathBox.items`; `MathBox.item_color(index)` returns `.None` when uncolored or out of bounds.
  - `\tag{...}` (`Tag.Style.Parenthesized`) and `\tag*{...}` (`Tag.Style.Bare`) are accepted only in
    the top-level row (nested or argument-position `\tag` fails with
    `ParseErrorKind.UnexpectedToken`; a second `\tag` fails with `ParseErrorKind.DuplicateTag`).
    The tag text is stored in `MathDoc.text` / `MathBox.text` via `Tag.span` without adding an atom
    or altering equation geometry; `layout` validates `MathDoc.tag` bounds and UTF-8 boundaries.
- **Macro expansion (`expand_macros`).** `expand_macros(src, macros, limits = Limits {})` is a
  standalone, UTF-8-safe preprocessor returning expanded LaTeX ready for `parse` (with `macros`
  passed explicitly as `[Macro]`). Each `Macro { name, arity = 0, body }` requires a non-empty
  ASCII-letter `name` without a leading `\` (excluding `newcommand` and `renewcommand`), `arity` in
  `0..=9`, and `body` placeholders `#1`..`#9` (at most `arity`) plus `##` for a literal `#`.
  Inside macro bodies, `\<scalar>` escapes and `%` comments through end-of-line are kept verbatim
  (so `\#` and `#` inside a comment are not treated as placeholders), braces must be balanced
  (nesting past `max_depth` fails with `ParseErrorKind.DepthExceeded`; caller-supplied `Macro.body`
  allows up to `max_depth` nested `{...}` pairs, while the enclosing `{...}` counts toward
  `max_depth` for inline definition bodies, braced macro arguments, and verbatim text groups,
  leaving `max_depth - 1` nested pairs inside), and trailing unpaired `\` or unterminated `%`
  comments fail with `ParseErrorKind.InvalidMacro`. Duplicate caller-supplied names
  use last-wins order within the 256-entry cap, and caller-definition errors report `offset: 0`.
  Inline `\newcommand{\foo}[n]{body}`, `\newcommand\foo[n]{body}`, `\renewcommand{\foo}[n]{body}`,
  and `\renewcommand\foo[n]{body}` (with optional single-digit `[n]`) are supported in math text and
  stay active globally from the point of definition for the rest of the call (not scoped to
  `{...}`); `\def` and optional default arguments (`[n][default]`) are not supported. Duplicate
  `\newcommand`, undefined `\renewcommand`, malformed or unclosed definitions, invalid
  names/arities/placeholders, and missing arguments fail with `ParseErrorKind.InvalidMacro`
  (unclosed braced arguments fail with `ParseErrorKind.UnclosedGroup`). `%` comments in math text,
  escaped bytes, and text-group commands (`\text`, `\textrm`, when not shadowed by a user macro) are
  copied verbatim, while `%` comments separating macro arguments or `\newcommand`/`\renewcommand`
  components are skipped as trivia (matching TeX). Across both substitution and expansion
  boundaries, when an appended non-empty chunk begins with an ASCII letter immediately after a
  control word, a single space is inserted (and charged against `max_expanded_bytes`) to prevent
  token pasting. At most 256 caller-supplied entries (including duplicates) and 256 stored macro
  definitions are permitted per call, with a 65,536-byte aggregate definition budget across `name`
  and `body` bytes of all caller-supplied entries (including duplicates) and inline definitions;
  exceeding either cap, `max_macro_expansions`, `max_macro_depth`, or `max_expanded_bytes` (checked
  against both emitted output and cumulative substituted bytes) fails with
  `ParseErrorKind.MacroLimitExceeded`. Nested errors report the outermost `\` offset in `src`.
- **Hard bounds, `Limits`, and zero traps.** All inputs are rejected with typed `ParseError`,
  `FontError`, `LayoutError`, or `Error` values carrying byte offsets where applicable:
  `MAX_INPUT_BYTES = 16_384`, `MAX_TOKENS = 8_192`, `MAX_NODES = 8_192`, `MAX_LIST_CHILDREN = 8_192`,
  `MAX_DEPTH = 64`, `LAYOUT_MAX_DEPTH = 264`, `MAX_ITEMS = 4_096`, `MAX_MATRIX_CELLS = 1_024`,
  `MAX_MACRO_EXPANSIONS = 256`, `MAX_MACRO_DEPTH = 16`, `MAX_EXPANDED_BYTES = MAX_INPUT_BYTES`
  (`16_384`; the default ceilings align, and callers who tighten `max_input_bytes` must also tighten
  `max_expanded_bytes` if they require `expand_macros` output to fit `parse(expanded, limits)`),
  `MAX_SFNT_TABLES = 256`, `MAX_LOGICAL_DIM = 4096.0`, `MAX_FONT_SIZE = 256.0`. `parse`,
  `parse_bytes`, `layout`, `layout_default`, `typeset`, `typeset_with`, `typeset_font`, and
  `expand_macros` all accept a trailing defaulted `limits: Limits = Limits {}` and apply
  `Limits.clamped()`, which is tighten-only: every field defaults to and is clamped to its `MAX_*`
  ceiling. `max_macro_expansions` and `max_macro_depth` clamp into `0..=MAX_*`, where `0` is the
  literal cap ("at most 0", not "unlimited"; `max_macro_expansions == 0` disables both invocations
  and inline definitions while passing macro-free input through, whereas positive
  `max_macro_expansions` counts invocations only so inline definitions check only for `== 0` and
  repeated `\renewcommand` does not consume it); the other eight fields clamp into `1..=MAX_*`.
  `LAYOUT_MAX_DEPTH` and the internal layout visit cap remain fixed safety ceilings. All SFNT reads
  and offsets are checked against overflow and table bounds. All emitted `f32` coordinates are
  verified finite; layout output is deterministic.

### Rendering in `pkg/ui`

`pkg/ui` currently declares native `ffi` bindings (alongside `caps: []`) and `ui.engine.TextRun` accepts
UTF-8 byte runs without a raw `u16` glyph-ID mode yet, while `ui.engine.GlyphInst` is indexed in
physical atlas pixels. To preserve `pkg/math/tex`'s strict `caps: []` and zero-FFI boundary (only
`pkg/color`), this package does not depend on `pkg/ui`.

Callers embedding a `MathBox` at top-left `(origin_x, origin_y)` in `pkg/ui`'s y-down point space
convert coordinates by placing the baseline at `baseline_y = origin_y + math_box.height` and emitting
each item.

**Important font-mode contract:** when a `MathBox` is laid out with `parse_font` / `MathFont`,
discrete size variants and `GlyphAssembly` parts share the base `codepoint` and differ only by
`glyph_id`. Drawing them by UTF-8 `codepoint` would draw the base glyph (or repeated base
parentheses). Therefore:
- A **codepoint-only** renderer (such as current UTF-8 `ui.engine.TextRun`) MUST lay out with
  `FallbackMetrics` (or a `MathMetrics` implementation that reports zero variants and assemblies).
- A **`MathFont`** renderer MUST draw `glyph_id` directly from the exact loaded font face once
  `pkg/ui` exposes a glyph-ID `TextRun` mode.

```blood show
// Codepoint-only callers lay out with FallbackMetrics (glyph_id == 0, scaled sizes).
// Glyph-ID callers lay out with MathFont and render glyph_id from that exact face.
let baseline_y = origin_y + math_box.height
for i in 0..math_box.items.len() {
    let item_ink = match math_box.item_color(i) {
        .Some(c) => to_ui_color(c)
        .None => ink
    }
    match math_box.items[i] {
        .Rule { x, y, width, height } => {
            // Convert bottom-left y-up corner to top-left y-down rect.
            let top_y = baseline_y - (y + height)
            emit_quad_rect(origin_x + x, top_y, width, height, item_ink)
        }
        .Line { x0, y0, x1, y1, thickness } => {
            emit_line(origin_x + x0, baseline_y - y0, origin_x + x1, baseline_y - y1, thickness, item_ink)
        }
        .Glyph { x, y, size, codepoint, glyph_id } => {
            let pen_y = baseline_y - y
            if glyph_id != 0 {
                emit_glyph_id(origin_x + x, pen_y, size, glyph_id, item_ink)
            } else {
                emit_utf8_scalar(origin_x + x, pen_y, size, codepoint, item_ink)
            }
        }
        .Text { x, y, size, byte_off, byte_len } => {
            if math_box.text_at(byte_off, byte_len) is .Some(run) {
                emit_utf8_text(origin_x + x, baseline_y - y, size, run, item_ink)
            }
        }
    }
}
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="math-tex-MathMetrics"><a class="ref-name" href="#math-tex-MathMetrics">math.tex.MathMetrics</a><a class="ref-of" href="#of-math-tex-MathMetrics">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L193" target="_blank" rel="noopener" title="math.tex.MathMetrics on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub trait math.tex.MathMetrics
```

Metrics interface consumed by `layout`. Implemented by `FallbackMetrics` and `MathFont`,
and open for host adapters supplying tight OS-queried glyph bounding boxes.

<div class="ref-members" id="of-math-tex-MathMetrics">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-tex-MathMetrics-assembly_info" data-of="math.tex.MathMetrics"><a class="ref-name" href="#math-tex-MathMetrics-assembly_info">math.tex.MathMetrics.assembly_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L201" target="_blank" rel="noopener" title="math.tex.MathMetrics.assembly_info on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
fn math.tex.MathMetrics.assembly_info(m: Self, axis: math.tex.MathMetrics.Axis, glyph_id: u16) -> std.Option<AssemblyInfo>
```

<div class="ref-item" id="math-tex-MathMetrics-assembly_part" data-of="math.tex.MathMetrics"><a class="ref-name" href="#math-tex-MathMetrics-assembly_part">math.tex.MathMetrics.assembly_part</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L202" target="_blank" rel="noopener" title="math.tex.MathMetrics.assembly_part on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
fn math.tex.MathMetrics.assembly_part(m: Self, axis: math.tex.MathMetrics.Axis, glyph_id: u16, index: u64) -> std.Option<GlyphPartRecord>
```

<div class="ref-item" id="math-tex-MathMetrics-constants" data-of="math.tex.MathMetrics"><a class="ref-name" href="#math-tex-MathMetrics-constants">math.tex.MathMetrics.constants</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L194" target="_blank" rel="noopener" title="math.tex.MathMetrics.constants on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
fn math.tex.MathMetrics.constants(m: Self) -> MathConstants
```

<div class="ref-item" id="math-tex-MathMetrics-glyph_metrics" data-of="math.tex.MathMetrics"><a class="ref-name" href="#math-tex-MathMetrics-glyph_metrics">math.tex.MathMetrics.glyph_metrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L195" target="_blank" rel="noopener" title="math.tex.MathMetrics.glyph_metrics on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
fn math.tex.MathMetrics.glyph_metrics(m: Self, codepoint: u32) -> GlyphMetrics
```

<div class="ref-item" id="math-tex-MathMetrics-glyph_metrics_by_id" data-of="math.tex.MathMetrics"><a class="ref-name" href="#math-tex-MathMetrics-glyph_metrics_by_id">math.tex.MathMetrics.glyph_metrics_by_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L196" target="_blank" rel="noopener" title="math.tex.MathMetrics.glyph_metrics_by_id on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
fn math.tex.MathMetrics.glyph_metrics_by_id(m: Self, glyph_id: u16, fallback_cp: u32) -> GlyphMetrics
```

<div class="ref-item" id="math-tex-MathMetrics-min_connector_overlap" data-of="math.tex.MathMetrics"><a class="ref-name" href="#math-tex-MathMetrics-min_connector_overlap">math.tex.MathMetrics.min_connector_overlap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L198" target="_blank" rel="noopener" title="math.tex.MathMetrics.min_connector_overlap on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
fn math.tex.MathMetrics.min_connector_overlap(m: Self) -> f32
```

<div class="ref-item" id="math-tex-MathMetrics-text_metrics" data-of="math.tex.MathMetrics"><a class="ref-name" href="#math-tex-MathMetrics-text_metrics">math.tex.MathMetrics.text_metrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L197" target="_blank" rel="noopener" title="math.tex.MathMetrics.text_metrics on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
fn math.tex.MathMetrics.text_metrics(m: Self, text: str) -> TextMetrics
```

<div class="ref-item" id="math-tex-MathMetrics-variant" data-of="math.tex.MathMetrics"><a class="ref-name" href="#math-tex-MathMetrics-variant">math.tex.MathMetrics.variant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L200" target="_blank" rel="noopener" title="math.tex.MathMetrics.variant on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
fn math.tex.MathMetrics.variant(m: Self, axis: math.tex.MathMetrics.Axis, glyph_id: u16, index: u64) -> std.Option<GlyphVariantRecord>
```

<div class="ref-item" id="math-tex-MathMetrics-variant_count" data-of="math.tex.MathMetrics"><a class="ref-name" href="#math-tex-MathMetrics-variant_count">math.tex.MathMetrics.variant_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L199" target="_blank" rel="noopener" title="math.tex.MathMetrics.variant_count on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
fn math.tex.MathMetrics.variant_count(m: Self, axis: math.tex.MathMetrics.Axis, glyph_id: u16) -> u64
```

</div>


## Structs

<div class="ref-item" id="math-Aabb"><a class="ref-name" href="#math-Aabb">math.Aabb</a><a class="ref-of" href="#of-math-Aabb">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L38" target="_blank" rel="noopener" title="math.Aabb on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub struct math.Aabb { min: Vec3, max: Vec3 }
```

A 32-bit axis-aligned 3D bounding box (24 bytes, `@repr(C)`).

Bounds are closed (`[min, max]`) on each axis. Defaults to `Aabb.EMPTY`
(`min = +inf`, `max = -inf`), so `Aabb {}.expand(p)` yields the single-point box `[p, p]`.

<div class="ref-members" id="of-math-Aabb">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-Aabb-center" data-of="math.Aabb"><a class="ref-name" href="#math-Aabb-center">math.Aabb.center</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L97" target="_blank" rel="noopener" title="math.Aabb.center on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.Aabb.center(b: Aabb) -> Vec3
```

Midpoint of `b`, computed in `f64` without overflow or subnormal underflow.
Returns `Vec3.ZERO` when `b` is empty or non-finite.

<div class="ref-item" id="math-Aabb-contains" data-of="math.Aabb"><a class="ref-name" href="#math-Aabb-contains">math.Aabb.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L78" target="_blank" rel="noopener" title="math.Aabb.contains on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.Aabb.contains(b: Aabb, p: Vec3) -> bool
```

Whether point `p` lies inside the closed box `[b.min, b.max]`.
Returns `false` when `b` is empty or any compared coordinate is `NaN`.

<div class="ref-item" id="math-Aabb-expand" data-of="math.Aabb"><a class="ref-name" href="#math-Aabb-expand">math.Aabb.expand</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L66" target="_blank" rel="noopener" title="math.Aabb.expand on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.Aabb.expand(b: Aabb, p: Vec3) -> Aabb
```

Returns the smallest `Aabb` containing `b` and point `p`.
Expanding any empty box (`Aabb.EMPTY`, inverted, or `NaN` bounds) by a finite `p`
yields the single-point box `[p, p]`. Non-finite points (including mixed NaNs) leave
`b` unchanged.

<div class="ref-item" id="math-Aabb-extents" data-of="math.Aabb"><a class="ref-name" href="#math-Aabb-extents">math.Aabb.extents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L110" target="_blank" rel="noopener" title="math.Aabb.extents on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.Aabb.extents(b: Aabb) -> Vec3
```

Full side lengths `b.max - b.min` (not half-extents) along each axis.
Axes whose span exceeds `f32` range overflow to `+inf` even for finite boxes.
Returns `Vec3.ZERO` when `b` is empty or non-finite.

<div class="ref-item" id="math-Aabb-intersects" data-of="math.Aabb"><a class="ref-name" href="#math-Aabb-intersects">math.Aabb.intersects</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L87" target="_blank" rel="noopener" title="math.Aabb.intersects on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.Aabb.intersects(a: Aabb, b: Aabb) -> bool
```

Whether closed boxes `a` and `b` share at least one point (touching faces/edges count).
Returns `false` when either box is empty, inverted, or contains `NaN`.

<div class="ref-item" id="math-Aabb-is_empty" data-of="math.Aabb"><a class="ref-name" href="#math-Aabb-is_empty">math.Aabb.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L57" target="_blank" rel="noopener" title="math.Aabb.is_empty on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.Aabb.is_empty(b: Aabb) -> bool
```

Whether `b` contains no points (empty, inverted on any axis, or containing `NaN`).
A finite single-point box `[p, p]` is closed and therefore non-empty.

<div class="ref-item" id="math-Aabb-is_finite" data-of="math.Aabb"><a class="ref-name" href="#math-Aabb-is_finite">math.Aabb.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L52" target="_blank" rel="noopener" title="math.Aabb.is_finite on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.Aabb.is_finite(b: Aabb) -> bool
```

<div class="ref-item" id="math-Aabb-new" data-of="math.Aabb"><a class="ref-name" href="#math-Aabb-new">math.Aabb.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L49" target="_blank" rel="noopener" title="math.Aabb.new on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.Aabb.new(min: Vec3, max: Vec3) -> Aabb
```

</div>

<div class="ref-item" id="math-ClosestPoints"><a class="ref-name" href="#math-ClosestPoints">math.ClosestPoints</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L248" target="_blank" rel="noopener" title="math.ClosestPoints on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub struct math.ClosestPoints { point_a: Vec3, point_b: Vec3, s: f32, t: f32 }
```

Closest points returned by `closest_seg_seg` (32 bytes, `@repr(C)`).

`point_a` lies on `[a0, a1]` at parameter `s` in `[0, 1]`, and `point_b` lies on
`[b0, b1]` at parameter `t` in `[0, 1]`.

<div class="ref-item" id="math-DMat3"><a class="ref-name" href="#math-DMat3">math.DMat3</a><a class="ref-of" href="#of-math-DMat3">17 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L481" target="_blank" rel="noopener" title="math.DMat3 on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub struct math.DMat3 { x_axis: DVec3, y_axis: DVec3, z_axis: DVec3 }
```

A 64-bit column-major 3x3 matrix (72 bytes, `@repr(C)`). Defaults to identity.

<div class="ref-members" id="of-math-DMat3">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-DMat3-determinant" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-determinant">math.DMat3.determinant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L599" target="_blank" rel="noopener" title="math.DMat3.determinant on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.determinant(m: DMat3) -> f64
```

<div class="ref-item" id="math-DMat3-from_axis_angle" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-from_axis_angle">math.DMat3.from_axis_angle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L542" target="_blank" rel="noopener" title="math.DMat3.from_axis_angle on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.from_axis_angle(axis: DVec3, angle: f64) -> DMat3
```

Right-handed rotation of `angle` radians about `axis`. Zero/non-finite axis or
non-finite angle gives `DMat3.IDENTITY`.

<div class="ref-item" id="math-DMat3-from_cols" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-from_cols">math.DMat3.from_cols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L500" target="_blank" rel="noopener" title="math.DMat3.from_cols on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.from_cols(x_axis: DVec3, y_axis: DVec3, z_axis: DVec3) -> DMat3
```

<div class="ref-item" id="math-DMat3-from_diagonal" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-from_diagonal">math.DMat3.from_diagonal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L505" target="_blank" rel="noopener" title="math.DMat3.from_diagonal on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.from_diagonal(diag: DVec3) -> DMat3
```

<div class="ref-item" id="math-DMat3-from_f32" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-from_f32">math.DMat3.from_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L519" target="_blank" rel="noopener" title="math.DMat3.from_f32 on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.from_f32(m: Mat3) -> DMat3
```

<div class="ref-item" id="math-DMat3-from_mat4" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-from_mat4">math.DMat3.from_mat4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L514" target="_blank" rel="noopener" title="math.DMat3.from_mat4 on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.from_mat4(m: DMat4) -> DMat3
```

<div class="ref-item" id="math-DMat3-from_quat" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-from_quat">math.DMat3.from_quat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L537" target="_blank" rel="noopener" title="math.DMat3.from_quat on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.from_quat(rotation: DQuat) -> DMat3
```

<div class="ref-item" id="math-DMat3-from_rotation_x" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-from_rotation_x">math.DMat3.from_rotation_x</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L549" target="_blank" rel="noopener" title="math.DMat3.from_rotation_x on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.from_rotation_x(angle: f64) -> DMat3
```

Rotation around the X axis by `angle` radians.
Returns `DMat3.IDENTITY` if `angle` is non-finite.

<div class="ref-item" id="math-DMat3-from_rotation_y" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-from_rotation_y">math.DMat3.from_rotation_y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L558" target="_blank" rel="noopener" title="math.DMat3.from_rotation_y on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.from_rotation_y(angle: f64) -> DMat3
```

Rotation around the Y axis by `angle` radians.
Returns `DMat3.IDENTITY` if `angle` is non-finite.

<div class="ref-item" id="math-DMat3-from_rotation_z" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-from_rotation_z">math.DMat3.from_rotation_z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L567" target="_blank" rel="noopener" title="math.DMat3.from_rotation_z on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.from_rotation_z(angle: f64) -> DMat3
```

Rotation around the Z axis by `angle` radians.
Returns `DMat3.IDENTITY` if `angle` is non-finite.

<div class="ref-item" id="math-DMat3-is_finite" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-is_finite">math.DMat3.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L574" target="_blank" rel="noopener" title="math.DMat3.is_finite on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.is_finite(m: DMat3) -> bool
```

<div class="ref-item" id="math-DMat3-mul" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-mul">math.DMat3.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L585" target="_blank" rel="noopener" title="math.DMat3.mul on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.mul(a: DMat3, b: DMat3) -> DMat3
```

Matrix product `a * b` (applies `b` first, then `a`).

<div class="ref-item" id="math-DMat3-mul_vec3" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-mul_vec3">math.DMat3.mul_vec3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L579" target="_blank" rel="noopener" title="math.DMat3.mul_vec3 on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.mul_vec3(m: DMat3, v: DVec3) -> DVec3
```

<div class="ref-item" id="math-DMat3-solve" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-solve">math.DMat3.solve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L641" target="_blank" rel="noopener" title="math.DMat3.solve on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.solve(m: DMat3, b: DVec3) -> Option<DVec3>
```

Solves `m * x = b` with row/column equilibration and partial-pivoted Gaussian elimination;
returns `.None` when `m` is numerically singular (pivot at or below the accumulated
cancellation bound `4 * n * f64.EPSILON * err`) or any input or result is non-finite.

<div class="ref-item" id="math-DMat3-to_f32" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-to_f32">math.DMat3.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L528" target="_blank" rel="noopener" title="math.DMat3.to_f32 on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.to_f32(m: DMat3) -> Mat3
```

<div class="ref-item" id="math-DMat3-transpose" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-transpose">math.DMat3.transpose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L590" target="_blank" rel="noopener" title="math.DMat3.transpose on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.transpose(m: DMat3) -> DMat3
```

<div class="ref-item" id="math-DMat3-try_inverse" data-of="math.DMat3"><a class="ref-name" href="#math-DMat3-try_inverse">math.DMat3.try_inverse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L622" target="_blank" rel="noopener" title="math.DMat3.try_inverse on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat3.try_inverse(m: DMat3) -> Option<DMat3>
```

Returns the inverse of `m`, or `.None` if `m` is singular, non-finite, or its inverse overflows.
Rows and columns are power-of-two equilibrated before elimination; pivots at or below the
accumulated cancellation bound `4 * n * f64.EPSILON * err` are treated as numerically singular.

</div>

<div class="ref-item" id="math-DMat4"><a class="ref-name" href="#math-DMat4">math.DMat4</a><a class="ref-of" href="#of-math-DMat4">31 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L651" target="_blank" rel="noopener" title="math.DMat4 on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub struct math.DMat4 { x_axis: DVec4, y_axis: DVec4, z_axis: DVec4, w_axis: DVec4 }
```

A 64-bit column-major 4x4 matrix (128 bytes, `@repr(C)`). Defaults to identity.

<div class="ref-members" id="of-math-DMat4">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-DMat4-determinant" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-determinant">math.DMat4.determinant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L859" target="_blank" rel="noopener" title="math.DMat4.determinant on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.determinant(m: DMat4) -> f64
```

<div class="ref-item" id="math-DMat4-from_axis_angle" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_axis_angle">math.DMat4.from_axis_angle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L751" target="_blank" rel="noopener" title="math.DMat4.from_axis_angle on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_axis_angle(axis: DVec3, angle: f64) -> DMat4
```

<div class="ref-item" id="math-DMat4-from_cols" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_cols">math.DMat4.from_cols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L673" target="_blank" rel="noopener" title="math.DMat4.from_cols on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_cols(x_axis: DVec4, y_axis: DVec4, z_axis: DVec4, w_axis: DVec4) -> DMat4
```

<div class="ref-item" id="math-DMat4-from_diagonal" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_diagonal">math.DMat4.from_diagonal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L678" target="_blank" rel="noopener" title="math.DMat4.from_diagonal on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_diagonal(diag: DVec4) -> DMat4
```

<div class="ref-item" id="math-DMat4-from_f32" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_f32">math.DMat4.from_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L708" target="_blank" rel="noopener" title="math.DMat4.from_f32 on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_f32(m: Mat4) -> DMat4
```

<div class="ref-item" id="math-DMat4-from_mat3" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_mat3">math.DMat4.from_mat3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L688" target="_blank" rel="noopener" title="math.DMat4.from_mat3 on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_mat3(m: DMat3) -> DMat4
```

<div class="ref-item" id="math-DMat4-from_mat3_translation" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_mat3_translation">math.DMat4.from_mat3_translation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L698" target="_blank" rel="noopener" title="math.DMat4.from_mat3_translation on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_mat3_translation(m: DMat3, translation: DVec3) -> DMat4
```

<div class="ref-item" id="math-DMat4-from_quat" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_quat">math.DMat4.from_quat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L748" target="_blank" rel="noopener" title="math.DMat4.from_quat on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_quat(rotation: DQuat) -> DMat4
```

<div class="ref-item" id="math-DMat4-from_rotation_translation" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_rotation_translation">math.DMat4.from_rotation_translation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L765" target="_blank" rel="noopener" title="math.DMat4.from_rotation_translation on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_rotation_translation(rotation: DQuat, translation: DVec3) -> DMat4
```

<div class="ref-item" id="math-DMat4-from_rotation_x" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_rotation_x">math.DMat4.from_rotation_x</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L756" target="_blank" rel="noopener" title="math.DMat4.from_rotation_x on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_rotation_x(angle: f64) -> DMat4
```

<div class="ref-item" id="math-DMat4-from_rotation_y" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_rotation_y">math.DMat4.from_rotation_y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L759" target="_blank" rel="noopener" title="math.DMat4.from_rotation_y on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_rotation_y(angle: f64) -> DMat4
```

<div class="ref-item" id="math-DMat4-from_rotation_z" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_rotation_z">math.DMat4.from_rotation_z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L762" target="_blank" rel="noopener" title="math.DMat4.from_rotation_z on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_rotation_z(angle: f64) -> DMat4
```

<div class="ref-item" id="math-DMat4-from_scale" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_scale">math.DMat4.from_scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L738" target="_blank" rel="noopener" title="math.DMat4.from_scale on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_scale(scale: DVec3) -> DMat4
```

<div class="ref-item" id="math-DMat4-from_scale_rotation_translation" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_scale_rotation_translation">math.DMat4.from_scale_rotation_translation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L771" target="_blank" rel="noopener" title="math.DMat4.from_scale_rotation_translation on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_scale_rotation_translation(scale: DVec3, rotation: DQuat, translation: DVec3) -> DMat4
```

Builds an affine TRS matrix applying `scale` first, then `rotation`, then `translation`.

<div class="ref-item" id="math-DMat4-from_translation" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-from_translation">math.DMat4.from_translation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L728" target="_blank" rel="noopener" title="math.DMat4.from_translation on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.from_translation(translation: DVec3) -> DMat4
```

<div class="ref-item" id="math-DMat4-is_finite" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-is_finite">math.DMat4.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L782" target="_blank" rel="noopener" title="math.DMat4.is_finite on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.is_finite(m: DMat4) -> bool
```

<div class="ref-item" id="math-DMat4-look_at_rh" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-look_at_rh">math.DMat4.look_at_rh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L961" target="_blank" rel="noopener" title="math.DMat4.look_at_rh on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.look_at_rh(eye: DVec3, center: DVec3, up: DVec3) -> DMat4
```

Right-handed view matrix looking from `eye` toward `center`.
Halves finite endpoints before subtracting when `center - eye` alone overflows;
degenerate, non-finite, or overflowing results return `DMat4.IDENTITY`.

<div class="ref-item" id="math-DMat4-look_to_rh" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-look_to_rh">math.DMat4.look_to_rh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L929" target="_blank" rel="noopener" title="math.DMat4.look_to_rh on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.look_to_rh(eye: DVec3, dir: DVec3, up: DVec3) -> DMat4
```

Right-handed view matrix looking from `eye` along `dir` (`dir` maps to `-Z`).
Degenerate, non-finite, or overflowing inputs return `DMat4.IDENTITY`; `up` zero or
parallel to `dir` falls back to an orthonormal right-handed basis without roll blow-up.

<div class="ref-item" id="math-DMat4-mul" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-mul">math.DMat4.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L839" target="_blank" rel="noopener" title="math.DMat4.mul on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.mul(a: DMat4, b: DMat4) -> DMat4
```

Matrix product `a * b` (applies `b` first, then `a`).

<div class="ref-item" id="math-DMat4-mul_vec4" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-mul_vec4">math.DMat4.mul_vec4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L787" target="_blank" rel="noopener" title="math.DMat4.mul_vec4 on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.mul_vec4(m: DMat4, v: DVec4) -> DVec4
```

<div class="ref-item" id="math-DMat4-orthographic_rh_no" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-orthographic_rh_no">math.DMat4.orthographic_rh_no</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L1068" target="_blank" rel="noopener" title="math.DMat4.orthographic_rh_no on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.orthographic_rh_no(left: f64, right: f64, bottom: f64, top: f64, z_near: f64, z_far: f64) -> DMat4
```

Right-handed orthographic projection mapping depth `[-z_near, -z_far]` to `[-1, 1]`.
Returns `DMat4.IDENTITY` for degenerate or non-finite bounds.

<div class="ref-item" id="math-DMat4-orthographic_rh_zo" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-orthographic_rh_zo">math.DMat4.orthographic_rh_zo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L1062" target="_blank" rel="noopener" title="math.DMat4.orthographic_rh_zo on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.orthographic_rh_zo(left: f64, right: f64, bottom: f64, top: f64, z_near: f64, z_far: f64) -> DMat4
```

Right-handed orthographic projection mapping depth `[-z_near, -z_far]` to `[0, 1]`.
Returns `DMat4.IDENTITY` for degenerate or non-finite bounds.

<div class="ref-item" id="math-DMat4-perspective_infinite_reverse_rh" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-perspective_infinite_reverse_rh">math.DMat4.perspective_infinite_reverse_rh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L1006" target="_blank" rel="noopener" title="math.DMat4.perspective_infinite_reverse_rh on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.perspective_infinite_reverse_rh(fov_y_rad: f64, aspect: f64, z_near: f64) -> DMat4
```

Right-handed infinite reverse-Z perspective projection mapping `-z_near` to `1`
and `-inf` to `0`. Returns `DMat4.IDENTITY` for degenerate or non-finite parameters.

<div class="ref-item" id="math-DMat4-perspective_rh_no" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-perspective_rh_no">math.DMat4.perspective_rh_no</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L987" target="_blank" rel="noopener" title="math.DMat4.perspective_rh_no on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.perspective_rh_no(fov_y_rad: f64, aspect: f64, z_near: f64, z_far: f64) -> DMat4
```

Right-handed perspective projection mapping depth `[-z_near, -z_far]` to `[-1, 1]` (OpenGL).
Returns `DMat4.IDENTITY` for degenerate or non-finite parameters.

<div class="ref-item" id="math-DMat4-perspective_rh_zo" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-perspective_rh_zo">math.DMat4.perspective_rh_zo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L974" target="_blank" rel="noopener" title="math.DMat4.perspective_rh_zo on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.perspective_rh_zo(fov_y_rad: f64, aspect: f64, z_near: f64, z_far: f64) -> DMat4
```

Right-handed perspective projection mapping depth `[-z_near, -z_far]` to `[0, 1]`
(Metal, Vulkan, WebGPU, DX12). Swap `z_near` and `z_far` for finite reverse-Z.
Returns `DMat4.IDENTITY` for degenerate or non-finite parameters.

<div class="ref-item" id="math-DMat4-solve" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-solve">math.DMat4.solve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L919" target="_blank" rel="noopener" title="math.DMat4.solve on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.solve(m: DMat4, b: DVec4) -> Option<DVec4>
```

Solves `m * x = b` with row/column equilibration and partial-pivoted Gaussian elimination;
returns `.None` when `m` is numerically singular (pivot at or below the accumulated
cancellation bound `4 * n * f64.EPSILON * err`) or any input or result is non-finite.

<div class="ref-item" id="math-DMat4-to_f32" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-to_f32">math.DMat4.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L718" target="_blank" rel="noopener" title="math.DMat4.to_f32 on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.to_f32(m: DMat4) -> Mat4
```

<div class="ref-item" id="math-DMat4-transform_point3" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-transform_point3">math.DMat4.transform_point3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L813" target="_blank" rel="noopener" title="math.DMat4.transform_point3 on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.transform_point3(m: DMat4, p: DVec3) -> DVec3
```

Transforms a 3D point assuming an affine matrix (no perspective divide; use `mul_vec4`
for projective matrices).

<div class="ref-item" id="math-DMat4-transform_vector3" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-transform_vector3">math.DMat4.transform_vector3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L829" target="_blank" rel="noopener" title="math.DMat4.transform_vector3 on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.transform_vector3(m: DMat4, v: DVec3) -> DVec3
```

Transforms a 3D direction vector using the upper-left 3x3 linear part (ignores translation).

<div class="ref-item" id="math-DMat4-transpose" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-transpose">math.DMat4.transpose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L849" target="_blank" rel="noopener" title="math.DMat4.transpose on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.transpose(m: DMat4) -> DMat4
```

<div class="ref-item" id="math-DMat4-try_inverse" data-of="math.DMat4"><a class="ref-name" href="#math-DMat4-try_inverse">math.DMat4.try_inverse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L898" target="_blank" rel="noopener" title="math.DMat4.try_inverse on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub fn math.DMat4.try_inverse(m: DMat4) -> Option<DMat4>
```

Returns the inverse of `m`, or `.None` if `m` is singular, non-finite, or its inverse overflows.
Rows and columns are power-of-two equilibrated before elimination; pivots at or below the
accumulated cancellation bound `4 * n * f64.EPSILON * err` are treated as numerically singular.

</div>

<div class="ref-item" id="math-DQuat"><a class="ref-name" href="#math-DQuat">math.DQuat</a><a class="ref-of" href="#of-math-DQuat">25 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L11" target="_blank" rel="noopener" title="math.DQuat on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub struct math.DQuat { x: f64, y: f64, z: f64, w: f64 }
```

A 64-bit Hamilton quaternion `(x, y, z, w)` (32 bytes, `@repr(C)`). Defaults to identity.

<div class="ref-members" id="of-math-DQuat">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-DQuat-conjugate" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-conjugate">math.DQuat.conjugate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L225" target="_blank" rel="noopener" title="math.DQuat.conjugate on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.conjugate(q: DQuat) -> DQuat
```

<div class="ref-item" id="math-DQuat-dot" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-dot">math.DQuat.dot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L209" target="_blank" rel="noopener" title="math.DQuat.dot on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.dot(a: DQuat, b: DQuat) -> f64
```

<div class="ref-item" id="math-DQuat-from_axis_angle" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-from_axis_angle">math.DQuat.from_axis_angle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L37" target="_blank" rel="noopener" title="math.DQuat.from_axis_angle on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.from_axis_angle(axis: DVec3, angle: f64) -> DQuat
```

Right-handed rotation of `angle` radians about `axis`. Zero/non-finite axis or
non-finite angle gives `DQuat.IDENTITY`.

<div class="ref-item" id="math-DQuat-from_euler" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-from_euler">math.DQuat.from_euler</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L75" target="_blank" rel="noopener" title="math.DQuat.from_euler on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.from_euler(order: EulerRot, a: f64, b: f64, c: f64) -> DQuat
```

Intrinsic Tait-Bryan rotation from angles in radians. Non-finite angles give `DQuat.IDENTITY`.

<div class="ref-item" id="math-DQuat-from_f32" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-from_f32">math.DQuat.from_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L25" target="_blank" rel="noopener" title="math.DQuat.from_f32 on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.from_f32(q: Quat) -> DQuat
```

<div class="ref-item" id="math-DQuat-from_mat3" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-from_mat3">math.DQuat.from_mat3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L154" target="_blank" rel="noopener" title="math.DQuat.from_mat3 on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.from_mat3(m: DMat3) -> DQuat
```

Rotation quaternion from a 3x3 rotation matrix via Shepperd's method.
Non-finite matrices give `DQuat.IDENTITY`.

<div class="ref-item" id="math-DQuat-from_rotation_arc" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-from_rotation_arc">math.DQuat.from_rotation_arc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L107" target="_blank" rel="noopener" title="math.DQuat.from_rotation_arc on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.from_rotation_arc(from: DVec3, to: DVec3) -> DQuat
```

Shortest rotation mapping direction `from` onto direction `to` (both are normalized safely).
Zero or non-finite inputs give `DQuat.IDENTITY`; opposite directions return a 180-degree turn
about an orthogonal axis.

<div class="ref-item" id="math-DQuat-from_rotation_x" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-from_rotation_x">math.DQuat.from_rotation_x</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L50" target="_blank" rel="noopener" title="math.DQuat.from_rotation_x on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.from_rotation_x(angle: f64) -> DQuat
```

Rotation around the X axis by `angle` radians.
Returns `DQuat.IDENTITY` if `angle` is non-finite.

<div class="ref-item" id="math-DQuat-from_rotation_y" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-from_rotation_y">math.DQuat.from_rotation_y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L59" target="_blank" rel="noopener" title="math.DQuat.from_rotation_y on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.from_rotation_y(angle: f64) -> DQuat
```

Rotation around the Y axis by `angle` radians.
Returns `DQuat.IDENTITY` if `angle` is non-finite.

<div class="ref-item" id="math-DQuat-from_rotation_z" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-from_rotation_z">math.DQuat.from_rotation_z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L68" target="_blank" rel="noopener" title="math.DQuat.from_rotation_z on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.from_rotation_z(angle: f64) -> DQuat
```

Rotation around the Z axis by `angle` radians.
Returns `DQuat.IDENTITY` if `angle` is non-finite.

<div class="ref-item" id="math-DQuat-from_xyzw" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-from_xyzw">math.DQuat.from_xyzw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L22" target="_blank" rel="noopener" title="math.DQuat.from_xyzw on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.from_xyzw(x: f64, y: f64, z: f64, w: f64) -> DQuat
```

<div class="ref-item" id="math-DQuat-inverse" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-inverse">math.DQuat.inverse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L248" target="_blank" rel="noopener" title="math.DQuat.inverse on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.inverse(q: DQuat) -> DQuat
```

Inverse rotation (conjugate of the normalized quaternion); zero or non-finite
gives `DQuat.IDENTITY`.

<div class="ref-item" id="math-DQuat-is_finite" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-is_finite">math.DQuat.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L203" target="_blank" rel="noopener" title="math.DQuat.is_finite on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.is_finite(q: DQuat) -> bool
```

<div class="ref-item" id="math-DQuat-length" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-length">math.DQuat.length</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L220" target="_blank" rel="noopener" title="math.DQuat.length on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.length(q: DQuat) -> f64
```

Euclidean norm, delegating to `DVec4.length` for overflow/underflow-safe scaling.

<div class="ref-item" id="math-DQuat-length_sq" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-length_sq">math.DQuat.length_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L214" target="_blank" rel="noopener" title="math.DQuat.length_sq on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.length_sq(q: DQuat) -> f64
```

<div class="ref-item" id="math-DQuat-mul" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-mul">math.DQuat.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L254" target="_blank" rel="noopener" title="math.DQuat.mul on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.mul(a: DQuat, b: DQuat) -> DQuat
```

Hamilton product `a * b` (applies `b` first, then `a`).

<div class="ref-item" id="math-DQuat-mul_vec3" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-mul_vec3">math.DQuat.mul_vec3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L265" target="_blank" rel="noopener" title="math.DQuat.mul_vec3 on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.mul_vec3(q: DQuat, v: DVec3) -> DVec3
```

Rotates `v` by `q` (implicitly normalized); zero or non-finite `q` leaves `v` unchanged.

<div class="ref-item" id="math-DQuat-nlerp" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-nlerp">math.DQuat.nlerp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L343" target="_blank" rel="noopener" title="math.DQuat.nlerp on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.nlerp(a: DQuat, b: DQuat, t: f64) -> DQuat
```

Shortest-path normalized linear interpolation between `a` and `b`.

<div class="ref-item" id="math-DQuat-normalize_or_identity" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-normalize_or_identity">math.DQuat.normalize_or_identity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L241" target="_blank" rel="noopener" title="math.DQuat.normalize_or_identity on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.normalize_or_identity(q: DQuat) -> DQuat
```

Normalizes `q`, returning `DQuat.IDENTITY` for zero or any non-finite component.

<div class="ref-item" id="math-DQuat-slerp" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-slerp">math.DQuat.slerp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L373" target="_blank" rel="noopener" title="math.DQuat.slerp on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.slerp(a: DQuat, b: DQuat, t: f64) -> DQuat
```

Shortest-path spherical linear interpolation between `a` and `b`.
Zero or non-finite `a` or `b` normalize to `DQuat.IDENTITY` first; non-finite `t`, `t * theta`,
or output returns normalized `a`. Uses the chord-based angle `2 * atan2(|b - a|, |b + a|)` so
tiny separations retain full `f64` precision, falling back to normalized linear interpolation
when `theta == 0.0`, `theta < 1e-6` with `|t| <= 1.0`, or the chord or orthogonalized tangent
is degenerate (`length_sq <= 0.25` or unnormalizable).

<div class="ref-item" id="math-DQuat-to_axis_angle" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-to_axis_angle">math.DQuat.to_axis_angle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L444" target="_blank" rel="noopener" title="math.DQuat.to_axis_angle on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.to_axis_angle(q: DQuat) -> (DVec3, f64)
```

Extracts a unit rotation axis and angle in `[0, pi]`; identity returns `(DVec3.X, 0.0)`.

<div class="ref-item" id="math-DQuat-to_euler" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-to_euler">math.DQuat.to_euler</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L469" target="_blank" rel="noopener" title="math.DQuat.to_euler on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.to_euler(q: DQuat, order: EulerRot) -> DVec3
```

Extracts intrinsic Tait-Bryan angles `(a, b, c)` in radians for `order`, matching
`from_euler`, via a direct quaternion decomposition that stays accurate near gimbal lock.
Gimbal-lock cases set the third angle to `0.0`; angles are normalized to `[-PI, PI]`.

<div class="ref-item" id="math-DQuat-to_f32" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-to_f32">math.DQuat.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L30" target="_blank" rel="noopener" title="math.DQuat.to_f32 on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.to_f32(q: DQuat) -> Quat
```

<div class="ref-item" id="math-DQuat-to_mat3" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-to_mat3">math.DQuat.to_mat3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L422" target="_blank" rel="noopener" title="math.DQuat.to_mat3 on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.to_mat3(q: DQuat) -> DMat3
```

Converts `q` to a 3x3 rotation matrix, normalizing first; zero or non-finite
gives `DMat3.IDENTITY`.

<div class="ref-item" id="math-DQuat-try_normalize" data-of="math.DQuat"><a class="ref-name" href="#math-DQuat-try_normalize">math.DQuat.try_normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L232" target="_blank" rel="noopener" title="math.DQuat.try_normalize on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub fn math.DQuat.try_normalize(q: DQuat) -> Option<DQuat>
```

Normalizes via max-component scaling so extreme finite magnitudes do not overflow
or underflow. Returns `.None` for zero or any non-finite component.

</div>

<div class="ref-item" id="math-DVec2"><a class="ref-name" href="#math-DVec2">math.DVec2</a><a class="ref-of" href="#of-math-DVec2">28 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L10" target="_blank" rel="noopener" title="math.DVec2 on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub struct math.DVec2 { x: f64, y: f64 }
```

A 64-bit 2D vector (16 bytes, `@repr(C)`).

<div class="ref-members" id="of-math-DVec2">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-DVec2-abs" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-abs">math.DVec2.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L109" target="_blank" rel="noopener" title="math.DVec2.abs on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.abs(a: DVec2) -> DVec2
```

<div class="ref-item" id="math-DVec2-add" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-add">math.DVec2.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L38" target="_blank" rel="noopener" title="math.DVec2.add on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.add(a: DVec2, b: DVec2) -> DVec2
```

<div class="ref-item" id="math-DVec2-ceil" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-ceil">math.DVec2.ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L133" target="_blank" rel="noopener" title="math.DVec2.ceil on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.ceil(a: DVec2) -> DVec2
```

<div class="ref-item" id="math-DVec2-clamp" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-clamp">math.DVec2.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L125" target="_blank" rel="noopener" title="math.DVec2.clamp on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.clamp(a: DVec2, lo: DVec2, hi: DVec2) -> DVec2
```

Component-wise clamp assuming `lo <= hi`. Evaluates `a.max(lo).min(hi)`.

<div class="ref-item" id="math-DVec2-distance" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-distance">math.DVec2.distance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L79" target="_blank" rel="noopener" title="math.DVec2.distance on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.distance(a: DVec2, b: DVec2) -> f64
```

<div class="ref-item" id="math-DVec2-distance_sq" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-distance_sq">math.DVec2.distance_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L76" target="_blank" rel="noopener" title="math.DVec2.distance_sq on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.distance_sq(a: DVec2, b: DVec2) -> f64
```

<div class="ref-item" id="math-DVec2-div" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-div">math.DVec2.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L49" target="_blank" rel="noopener" title="math.DVec2.div on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.div(a: DVec2, b: DVec2) -> DVec2
```

Component-wise divide.

<div class="ref-item" id="math-DVec2-dot" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-dot">math.DVec2.dot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L58" target="_blank" rel="noopener" title="math.DVec2.dot on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.dot(a: DVec2, b: DVec2) -> f64
```

<div class="ref-item" id="math-DVec2-extend" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-extend">math.DVec2.extend</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L35" target="_blank" rel="noopener" title="math.DVec2.extend on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.extend(a: DVec2, z: f64) -> DVec3
```

<div class="ref-item" id="math-DVec2-floor" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-floor">math.DVec2.floor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L128" target="_blank" rel="noopener" title="math.DVec2.floor on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.floor(a: DVec2) -> DVec2
```

<div class="ref-item" id="math-DVec2-fract" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-fract">math.DVec2.fract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L144" target="_blank" rel="noopener" title="math.DVec2.fract on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.fract(a: DVec2) -> DVec2
```

Component-wise fractional part `x - trunc(x)`, matching `std.f64.fract`.

<div class="ref-item" id="math-DVec2-from_f32" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-from_f32">math.DVec2.from_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L29" target="_blank" rel="noopener" title="math.DVec2.from_f32 on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.from_f32(a: Vec2) -> DVec2
```

<div class="ref-item" id="math-DVec2-is_finite" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-is_finite">math.DVec2.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L82" target="_blank" rel="noopener" title="math.DVec2.is_finite on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.is_finite(a: DVec2) -> bool
```

<div class="ref-item" id="math-DVec2-length" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-length">math.DVec2.length</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L66" target="_blank" rel="noopener" title="math.DVec2.length on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.length(a: DVec2) -> f64
```

Euclidean length computed with max-component scaling so intermediate squares never
overflow or underflow; `NaN` dominates infinity and all-zero yields `+0.0`.

<div class="ref-item" id="math-DVec2-length_sq" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-length_sq">math.DVec2.length_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L61" target="_blank" rel="noopener" title="math.DVec2.length_sq on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.length_sq(a: DVec2) -> f64
```

<div class="ref-item" id="math-DVec2-lerp" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-lerp">math.DVec2.lerp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L104" target="_blank" rel="noopener" title="math.DVec2.lerp on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.lerp(a: DVec2, b: DVec2, t: f64) -> DVec2
```

Component-wise linear interpolation between `a` (`t = 0`) and `b` (`t = 1`) via
`std.f64.lerp`, extrapolating outside `[0, 1]`.

<div class="ref-item" id="math-DVec2-max" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-max">math.DVec2.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L119" target="_blank" rel="noopener" title="math.DVec2.max on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.max(a: DVec2, b: DVec2) -> DVec2
```

Component-wise IEEE-754 `maximumNumber` (returns the non-NaN operand; prefers `+0.0`).

<div class="ref-item" id="math-DVec2-min" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-min">math.DVec2.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L113" target="_blank" rel="noopener" title="math.DVec2.min on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.min(a: DVec2, b: DVec2) -> DVec2
```

Component-wise IEEE-754 `minimumNumber` (returns the non-NaN operand; prefers `-0.0`).

<div class="ref-item" id="math-DVec2-mul" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-mul">math.DVec2.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L45" target="_blank" rel="noopener" title="math.DVec2.mul on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.mul(a: DVec2, b: DVec2) -> DVec2
```

Component-wise multiply. Use `scale` for scalar multiplication.

<div class="ref-item" id="math-DVec2-neg" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-neg">math.DVec2.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L55" target="_blank" rel="noopener" title="math.DVec2.neg on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.neg(a: DVec2) -> DVec2
```

<div class="ref-item" id="math-DVec2-new" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-new">math.DVec2.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L23" target="_blank" rel="noopener" title="math.DVec2.new on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.new(x: f64, y: f64) -> DVec2
```

<div class="ref-item" id="math-DVec2-normalize_or_zero" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-normalize_or_zero">math.DVec2.normalize_or_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L99" target="_blank" rel="noopener" title="math.DVec2.normalize_or_zero on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.normalize_or_zero(a: DVec2) -> DVec2
```

Normalizes `a`, returning `DVec2.ZERO` when `a` is zero or contains any non-finite component.

<div class="ref-item" id="math-DVec2-round" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-round">math.DVec2.round</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L138" target="_blank" rel="noopener" title="math.DVec2.round on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.round(a: DVec2) -> DVec2
```

<div class="ref-item" id="math-DVec2-scale" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-scale">math.DVec2.scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L52" target="_blank" rel="noopener" title="math.DVec2.scale on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.scale(a: DVec2, s: f64) -> DVec2
```

<div class="ref-item" id="math-DVec2-splat" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-splat">math.DVec2.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L26" target="_blank" rel="noopener" title="math.DVec2.splat on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.splat(v: f64) -> DVec2
```

<div class="ref-item" id="math-DVec2-sub" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-sub">math.DVec2.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L41" target="_blank" rel="noopener" title="math.DVec2.sub on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.sub(a: DVec2, b: DVec2) -> DVec2
```

<div class="ref-item" id="math-DVec2-to_f32" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-to_f32">math.DVec2.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L32" target="_blank" rel="noopener" title="math.DVec2.to_f32 on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.to_f32(a: DVec2) -> Vec2
```

<div class="ref-item" id="math-DVec2-try_normalize" data-of="math.DVec2"><a class="ref-name" href="#math-DVec2-try_normalize">math.DVec2.try_normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L87" target="_blank" rel="noopener" title="math.DVec2.try_normalize on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec2.try_normalize(a: DVec2) -> Option<DVec2>
```

Normalizes via max-component scaling so extreme finite magnitudes do not overflow
or underflow. Returns `.None` for zero or any non-finite component.

</div>

<div class="ref-item" id="math-DVec3"><a class="ref-name" href="#math-DVec3">math.DVec3</a><a class="ref-of" href="#of-math-DVec3">30 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L151" target="_blank" rel="noopener" title="math.DVec3 on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub struct math.DVec3 { x: f64, y: f64, z: f64 }
```

A 64-bit 3D vector (24 bytes, tightly packed `@repr(C)`).

<div class="ref-members" id="of-math-DVec3">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-DVec3-abs" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-abs">math.DVec3.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L288" target="_blank" rel="noopener" title="math.DVec3.abs on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.abs(a: DVec3) -> DVec3
```

<div class="ref-item" id="math-DVec3-add" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-add">math.DVec3.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L189" target="_blank" rel="noopener" title="math.DVec3.add on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.add(a: DVec3, b: DVec3) -> DVec3
```

<div class="ref-item" id="math-DVec3-ceil" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-ceil">math.DVec3.ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L322" target="_blank" rel="noopener" title="math.DVec3.ceil on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.ceil(a: DVec3) -> DVec3
```

<div class="ref-item" id="math-DVec3-clamp" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-clamp">math.DVec3.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L314" target="_blank" rel="noopener" title="math.DVec3.clamp on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.clamp(a: DVec3, lo: DVec3, hi: DVec3) -> DVec3
```

Component-wise clamp assuming `lo <= hi`. Evaluates `a.max(lo).min(hi)`.

<div class="ref-item" id="math-DVec3-cross" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-cross">math.DVec3.cross</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L223" target="_blank" rel="noopener" title="math.DVec3.cross on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.cross(a: DVec3, b: DVec3) -> DVec3
```

Right-handed cross product (`DVec3.X.cross(DVec3.Y) == DVec3.Z`).

<div class="ref-item" id="math-DVec3-distance" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-distance">math.DVec3.distance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L251" target="_blank" rel="noopener" title="math.DVec3.distance on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.distance(a: DVec3, b: DVec3) -> f64
```

<div class="ref-item" id="math-DVec3-distance_sq" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-distance_sq">math.DVec3.distance_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L248" target="_blank" rel="noopener" title="math.DVec3.distance_sq on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.distance_sq(a: DVec3, b: DVec3) -> f64
```

<div class="ref-item" id="math-DVec3-div" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-div">math.DVec3.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L206" target="_blank" rel="noopener" title="math.DVec3.div on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.div(a: DVec3, b: DVec3) -> DVec3
```

Component-wise divide.

<div class="ref-item" id="math-DVec3-dot" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-dot">math.DVec3.dot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L219" target="_blank" rel="noopener" title="math.DVec3.dot on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.dot(a: DVec3, b: DVec3) -> f64
```

<div class="ref-item" id="math-DVec3-extend" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-extend">math.DVec3.extend</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L183" target="_blank" rel="noopener" title="math.DVec3.extend on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.extend(a: DVec3, w: f64) -> DVec4
```

<div class="ref-item" id="math-DVec3-floor" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-floor">math.DVec3.floor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L317" target="_blank" rel="noopener" title="math.DVec3.floor on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.floor(a: DVec3) -> DVec3
```

<div class="ref-item" id="math-DVec3-fract" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-fract">math.DVec3.fract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L333" target="_blank" rel="noopener" title="math.DVec3.fract on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.fract(a: DVec3) -> DVec3
```

Component-wise fractional part `x - trunc(x)`, matching `std.f64.fract`.

<div class="ref-item" id="math-DVec3-from_f32" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-from_f32">math.DVec3.from_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L173" target="_blank" rel="noopener" title="math.DVec3.from_f32 on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.from_f32(a: Vec3) -> DVec3
```

<div class="ref-item" id="math-DVec3-is_finite" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-is_finite">math.DVec3.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L254" target="_blank" rel="noopener" title="math.DVec3.is_finite on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.is_finite(a: DVec3) -> bool
```

<div class="ref-item" id="math-DVec3-length" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-length">math.DVec3.length</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L237" target="_blank" rel="noopener" title="math.DVec3.length on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.length(a: DVec3) -> f64
```

Euclidean length computed with max-component scaling so intermediate squares never
overflow or underflow; `NaN` dominates infinity and all-zero yields `+0.0`.

<div class="ref-item" id="math-DVec3-length_sq" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-length_sq">math.DVec3.length_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L232" target="_blank" rel="noopener" title="math.DVec3.length_sq on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.length_sq(a: DVec3) -> f64
```

<div class="ref-item" id="math-DVec3-lerp" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-lerp">math.DVec3.lerp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L279" target="_blank" rel="noopener" title="math.DVec3.lerp on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.lerp(a: DVec3, b: DVec3, t: f64) -> DVec3
```

Component-wise linear interpolation between `a` (`t = 0`) and `b` (`t = 1`) via
`std.f64.lerp`, extrapolating outside `[0, 1]`.

<div class="ref-item" id="math-DVec3-max" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-max">math.DVec3.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L304" target="_blank" rel="noopener" title="math.DVec3.max on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.max(a: DVec3, b: DVec3) -> DVec3
```

Component-wise IEEE-754 `maximumNumber` (returns the non-NaN operand; prefers `+0.0`).

<div class="ref-item" id="math-DVec3-min" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-min">math.DVec3.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L294" target="_blank" rel="noopener" title="math.DVec3.min on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.min(a: DVec3, b: DVec3) -> DVec3
```

Component-wise IEEE-754 `minimumNumber` (returns the non-NaN operand; prefers `-0.0`).

<div class="ref-item" id="math-DVec3-mul" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-mul">math.DVec3.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L200" target="_blank" rel="noopener" title="math.DVec3.mul on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.mul(a: DVec3, b: DVec3) -> DVec3
```

Component-wise multiply. Use `scale` for scalar multiplication.

<div class="ref-item" id="math-DVec3-neg" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-neg">math.DVec3.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L216" target="_blank" rel="noopener" title="math.DVec3.neg on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.neg(a: DVec3) -> DVec3
```

<div class="ref-item" id="math-DVec3-new" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-new">math.DVec3.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L167" target="_blank" rel="noopener" title="math.DVec3.new on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.new(x: f64, y: f64, z: f64) -> DVec3
```

<div class="ref-item" id="math-DVec3-normalize_or_zero" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-normalize_or_zero">math.DVec3.normalize_or_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L274" target="_blank" rel="noopener" title="math.DVec3.normalize_or_zero on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.normalize_or_zero(a: DVec3) -> DVec3
```

Normalizes `a`, returning `DVec3.ZERO` when `a` is zero or contains any non-finite component.

<div class="ref-item" id="math-DVec3-round" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-round">math.DVec3.round</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L327" target="_blank" rel="noopener" title="math.DVec3.round on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.round(a: DVec3) -> DVec3
```

<div class="ref-item" id="math-DVec3-scale" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-scale">math.DVec3.scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L211" target="_blank" rel="noopener" title="math.DVec3.scale on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.scale(a: DVec3, s: f64) -> DVec3
```

<div class="ref-item" id="math-DVec3-splat" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-splat">math.DVec3.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L170" target="_blank" rel="noopener" title="math.DVec3.splat on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.splat(v: f64) -> DVec3
```

<div class="ref-item" id="math-DVec3-sub" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-sub">math.DVec3.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L194" target="_blank" rel="noopener" title="math.DVec3.sub on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.sub(a: DVec3, b: DVec3) -> DVec3
```

<div class="ref-item" id="math-DVec3-to_f32" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-to_f32">math.DVec3.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L178" target="_blank" rel="noopener" title="math.DVec3.to_f32 on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.to_f32(a: DVec3) -> Vec3
```

<div class="ref-item" id="math-DVec3-truncate" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-truncate">math.DVec3.truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L186" target="_blank" rel="noopener" title="math.DVec3.truncate on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.truncate(a: DVec3) -> DVec2
```

<div class="ref-item" id="math-DVec3-try_normalize" data-of="math.DVec3"><a class="ref-name" href="#math-DVec3-try_normalize">math.DVec3.try_normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L261" target="_blank" rel="noopener" title="math.DVec3.try_normalize on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec3.try_normalize(a: DVec3) -> Option<DVec3>
```

Normalizes via max-component scaling so extreme finite magnitudes do not overflow
or underflow. Returns `.None` for zero or any non-finite component.

</div>

<div class="ref-item" id="math-DVec4"><a class="ref-name" href="#math-DVec4">math.DVec4</a><a class="ref-of" href="#of-math-DVec4">28 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L340" target="_blank" rel="noopener" title="math.DVec4 on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub struct math.DVec4 { x: f64, y: f64, z: f64, w: f64 }
```

A 64-bit 4D vector (32 bytes, `@repr(C)`).

<div class="ref-members" id="of-math-DVec4">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-DVec4-abs" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-abs">math.DVec4.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L479" target="_blank" rel="noopener" title="math.DVec4.abs on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.abs(a: DVec4) -> DVec4
```

<div class="ref-item" id="math-DVec4-add" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-add">math.DVec4.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L378" target="_blank" rel="noopener" title="math.DVec4.add on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.add(a: DVec4, b: DVec4) -> DVec4
```

<div class="ref-item" id="math-DVec4-ceil" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-ceil">math.DVec4.ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L520" target="_blank" rel="noopener" title="math.DVec4.ceil on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.ceil(a: DVec4) -> DVec4
```

<div class="ref-item" id="math-DVec4-clamp" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-clamp">math.DVec4.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L507" target="_blank" rel="noopener" title="math.DVec4.clamp on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.clamp(a: DVec4, lo: DVec4, hi: DVec4) -> DVec4
```

Component-wise clamp assuming `lo <= hi`. Evaluates `a.max(lo).min(hi)`.

<div class="ref-item" id="math-DVec4-distance" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-distance">math.DVec4.distance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L436" target="_blank" rel="noopener" title="math.DVec4.distance on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.distance(a: DVec4, b: DVec4) -> f64
```

<div class="ref-item" id="math-DVec4-distance_sq" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-distance_sq">math.DVec4.distance_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L433" target="_blank" rel="noopener" title="math.DVec4.distance_sq on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.distance_sq(a: DVec4, b: DVec4) -> f64
```

<div class="ref-item" id="math-DVec4-div" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-div">math.DVec4.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L395" target="_blank" rel="noopener" title="math.DVec4.div on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.div(a: DVec4, b: DVec4) -> DVec4
```

Component-wise divide.

<div class="ref-item" id="math-DVec4-dot" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-dot">math.DVec4.dot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L408" target="_blank" rel="noopener" title="math.DVec4.dot on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.dot(a: DVec4, b: DVec4) -> f64
```

<div class="ref-item" id="math-DVec4-floor" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-floor">math.DVec4.floor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L510" target="_blank" rel="noopener" title="math.DVec4.floor on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.floor(a: DVec4) -> DVec4
```

<div class="ref-item" id="math-DVec4-fract" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-fract">math.DVec4.fract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L541" target="_blank" rel="noopener" title="math.DVec4.fract on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.fract(a: DVec4) -> DVec4
```

Component-wise fractional part `x - trunc(x)`, matching `std.f64.fract`.

<div class="ref-item" id="math-DVec4-from_f32" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-from_f32">math.DVec4.from_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L365" target="_blank" rel="noopener" title="math.DVec4.from_f32 on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.from_f32(a: Vec4) -> DVec4
```

<div class="ref-item" id="math-DVec4-is_finite" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-is_finite">math.DVec4.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L439" target="_blank" rel="noopener" title="math.DVec4.is_finite on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.is_finite(a: DVec4) -> bool
```

<div class="ref-item" id="math-DVec4-length" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-length">math.DVec4.length</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L418" target="_blank" rel="noopener" title="math.DVec4.length on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.length(a: DVec4) -> f64
```

Euclidean length computed with max-component scaling so intermediate squares never
overflow or underflow; `NaN` dominates infinity and all-zero yields `+0.0`.

<div class="ref-item" id="math-DVec4-length_sq" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-length_sq">math.DVec4.length_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L413" target="_blank" rel="noopener" title="math.DVec4.length_sq on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.length_sq(a: DVec4) -> f64
```

<div class="ref-item" id="math-DVec4-lerp" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-lerp">math.DVec4.lerp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L469" target="_blank" rel="noopener" title="math.DVec4.lerp on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.lerp(a: DVec4, b: DVec4, t: f64) -> DVec4
```

Component-wise linear interpolation between `a` (`t = 0`) and `b` (`t = 1`) via
`std.f64.lerp`, extrapolating outside `[0, 1]`.

<div class="ref-item" id="math-DVec4-max" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-max">math.DVec4.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L496" target="_blank" rel="noopener" title="math.DVec4.max on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.max(a: DVec4, b: DVec4) -> DVec4
```

Component-wise IEEE-754 `maximumNumber` (returns the non-NaN operand; prefers `+0.0`).

<div class="ref-item" id="math-DVec4-min" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-min">math.DVec4.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L485" target="_blank" rel="noopener" title="math.DVec4.min on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.min(a: DVec4, b: DVec4) -> DVec4
```

Component-wise IEEE-754 `minimumNumber` (returns the non-NaN operand; prefers `-0.0`).

<div class="ref-item" id="math-DVec4-mul" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-mul">math.DVec4.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L389" target="_blank" rel="noopener" title="math.DVec4.mul on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.mul(a: DVec4, b: DVec4) -> DVec4
```

Component-wise multiply. Use `scale` for scalar multiplication.

<div class="ref-item" id="math-DVec4-neg" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-neg">math.DVec4.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L405" target="_blank" rel="noopener" title="math.DVec4.neg on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.neg(a: DVec4) -> DVec4
```

<div class="ref-item" id="math-DVec4-new" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-new">math.DVec4.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L359" target="_blank" rel="noopener" title="math.DVec4.new on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.new(x: f64, y: f64, z: f64, w: f64) -> DVec4
```

<div class="ref-item" id="math-DVec4-normalize_or_zero" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-normalize_or_zero">math.DVec4.normalize_or_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L464" target="_blank" rel="noopener" title="math.DVec4.normalize_or_zero on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.normalize_or_zero(a: DVec4) -> DVec4
```

Normalizes `a`, returning `DVec4.ZERO` when `a` is zero or contains any non-finite component.

<div class="ref-item" id="math-DVec4-round" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-round">math.DVec4.round</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L530" target="_blank" rel="noopener" title="math.DVec4.round on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.round(a: DVec4) -> DVec4
```

<div class="ref-item" id="math-DVec4-scale" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-scale">math.DVec4.scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L400" target="_blank" rel="noopener" title="math.DVec4.scale on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.scale(a: DVec4, s: f64) -> DVec4
```

<div class="ref-item" id="math-DVec4-splat" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-splat">math.DVec4.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L362" target="_blank" rel="noopener" title="math.DVec4.splat on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.splat(v: f64) -> DVec4
```

<div class="ref-item" id="math-DVec4-sub" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-sub">math.DVec4.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L383" target="_blank" rel="noopener" title="math.DVec4.sub on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.sub(a: DVec4, b: DVec4) -> DVec4
```

<div class="ref-item" id="math-DVec4-to_f32" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-to_f32">math.DVec4.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L370" target="_blank" rel="noopener" title="math.DVec4.to_f32 on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.to_f32(a: DVec4) -> Vec4
```

<div class="ref-item" id="math-DVec4-truncate" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-truncate">math.DVec4.truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L375" target="_blank" rel="noopener" title="math.DVec4.truncate on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.truncate(a: DVec4) -> DVec3
```

<div class="ref-item" id="math-DVec4-try_normalize" data-of="math.DVec4"><a class="ref-name" href="#math-DVec4-try_normalize">math.DVec4.try_normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L447" target="_blank" rel="noopener" title="math.DVec4.try_normalize on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub fn math.DVec4.try_normalize(a: DVec4) -> Option<DVec4>
```

Normalizes via max-component scaling so extreme finite magnitudes do not overflow
or underflow. Returns `.None` for zero or any non-finite component.

</div>

<div class="ref-item" id="math-Mat3"><a class="ref-name" href="#math-Mat3">math.Mat3</a><a class="ref-of" href="#of-math-Mat3">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L135" target="_blank" rel="noopener" title="math.Mat3 on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub struct math.Mat3 { x_axis: Vec3, y_axis: Vec3, z_axis: Vec3 }
```

A 32-bit column-major 3x3 matrix (36 bytes, `@repr(C)`). Defaults to identity.

<div class="ref-members" id="of-math-Mat3">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-Mat3-determinant" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-determinant">math.Mat3.determinant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L234" target="_blank" rel="noopener" title="math.Mat3.determinant on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.determinant(m: Mat3) -> f32
```

Determinant computed in `f64` so intermediate products of finite `f32` entries do not overflow
(turning `inf - inf` into `NaN`) or underflow before rounding back to `f32`.

<div class="ref-item" id="math-Mat3-from_axis_angle" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-from_axis_angle">math.Mat3.from_axis_angle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L178" target="_blank" rel="noopener" title="math.Mat3.from_axis_angle on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.from_axis_angle(axis: Vec3, angle: f32) -> Mat3
```

Right-handed rotation of `angle` radians about `axis`. Zero/non-finite axis or
non-finite angle gives `Mat3.IDENTITY`.

<div class="ref-item" id="math-Mat3-from_cols" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-from_cols">math.Mat3.from_cols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L154" target="_blank" rel="noopener" title="math.Mat3.from_cols on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.from_cols(x_axis: Vec3, y_axis: Vec3, z_axis: Vec3) -> Mat3
```

<div class="ref-item" id="math-Mat3-from_diagonal" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-from_diagonal">math.Mat3.from_diagonal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L159" target="_blank" rel="noopener" title="math.Mat3.from_diagonal on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.from_diagonal(diag: Vec3) -> Mat3
```

<div class="ref-item" id="math-Mat3-from_mat4" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-from_mat4">math.Mat3.from_mat4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L168" target="_blank" rel="noopener" title="math.Mat3.from_mat4 on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.from_mat4(m: Mat4) -> Mat3
```

<div class="ref-item" id="math-Mat3-from_quat" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-from_quat">math.Mat3.from_quat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L173" target="_blank" rel="noopener" title="math.Mat3.from_quat on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.from_quat(rotation: Quat) -> Mat3
```

<div class="ref-item" id="math-Mat3-from_rotation_x" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-from_rotation_x">math.Mat3.from_rotation_x</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L184" target="_blank" rel="noopener" title="math.Mat3.from_rotation_x on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.from_rotation_x(angle: f32) -> Mat3
```

Rotation around the X axis by `angle` radians. Returns `Mat3.IDENTITY` if `angle` is non-finite.

<div class="ref-item" id="math-Mat3-from_rotation_y" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-from_rotation_y">math.Mat3.from_rotation_y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L192" target="_blank" rel="noopener" title="math.Mat3.from_rotation_y on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.from_rotation_y(angle: f32) -> Mat3
```

Rotation around the Y axis by `angle` radians. Returns `Mat3.IDENTITY` if `angle` is non-finite.

<div class="ref-item" id="math-Mat3-from_rotation_z" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-from_rotation_z">math.Mat3.from_rotation_z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L200" target="_blank" rel="noopener" title="math.Mat3.from_rotation_z on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.from_rotation_z(angle: f32) -> Mat3
```

Rotation around the Z axis by `angle` radians. Returns `Mat3.IDENTITY` if `angle` is non-finite.

<div class="ref-item" id="math-Mat3-is_finite" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-is_finite">math.Mat3.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L207" target="_blank" rel="noopener" title="math.Mat3.is_finite on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.is_finite(m: Mat3) -> bool
```

<div class="ref-item" id="math-Mat3-mul" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-mul">math.Mat3.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L218" target="_blank" rel="noopener" title="math.Mat3.mul on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.mul(a: Mat3, b: Mat3) -> Mat3
```

Matrix product `a * b` (applies `b` first, then `a`).

<div class="ref-item" id="math-Mat3-mul_vec3" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-mul_vec3">math.Mat3.mul_vec3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L212" target="_blank" rel="noopener" title="math.Mat3.mul_vec3 on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.mul_vec3(m: Mat3, v: Vec3) -> Vec3
```

<div class="ref-item" id="math-Mat3-transpose" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-transpose">math.Mat3.transpose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L223" target="_blank" rel="noopener" title="math.Mat3.transpose on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.transpose(m: Mat3) -> Mat3
```

<div class="ref-item" id="math-Mat3-try_inverse" data-of="math.Mat3"><a class="ref-name" href="#math-Mat3-try_inverse">math.Mat3.try_inverse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L483" target="_blank" rel="noopener" title="math.Mat3.try_inverse on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat3.try_inverse(m: Mat3) -> Option<Mat3>
```

Returns the inverse of `m`, or `.None` if `m` is singular, non-finite, or its inverse overflows.

</div>

<div class="ref-item" id="math-Mat4"><a class="ref-name" href="#math-Mat4">math.Mat4</a><a class="ref-of" href="#of-math-Mat4">27 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L512" target="_blank" rel="noopener" title="math.Mat4 on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub struct math.Mat4 { x_axis: Vec4, y_axis: Vec4, z_axis: Vec4, w_axis: Vec4 }
```

A 32-bit column-major 4x4 matrix (64 bytes, `@repr(C)`). Defaults to identity.

<div class="ref-members" id="of-math-Mat4">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-Mat4-determinant" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-determinant">math.Mat4.determinant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L704" target="_blank" rel="noopener" title="math.Mat4.determinant on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.determinant(m: Mat4) -> f32
```

Determinant computed in `f64` so intermediate products of finite `f32` entries do not overflow
(turning `inf - inf` into `NaN`) or underflow before rounding back to `f32`.

<div class="ref-item" id="math-Mat4-from_axis_angle" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-from_axis_angle">math.Mat4.from_axis_angle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L582" target="_blank" rel="noopener" title="math.Mat4.from_axis_angle on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.from_axis_angle(axis: Vec3, angle: f32) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_cols" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-from_cols">math.Mat4.from_cols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L534" target="_blank" rel="noopener" title="math.Mat4.from_cols on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.from_cols(x_axis: Vec4, y_axis: Vec4, z_axis: Vec4, w_axis: Vec4) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_mat3" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-from_mat3">math.Mat4.from_mat3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L539" target="_blank" rel="noopener" title="math.Mat4.from_mat3 on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.from_mat3(m: Mat3) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_mat3_translation" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-from_mat3_translation">math.Mat4.from_mat3_translation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L549" target="_blank" rel="noopener" title="math.Mat4.from_mat3_translation on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.from_mat3_translation(m: Mat3, translation: Vec3) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_quat" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-from_quat">math.Mat4.from_quat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L579" target="_blank" rel="noopener" title="math.Mat4.from_quat on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.from_quat(rotation: Quat) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_rotation_translation" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-from_rotation_translation">math.Mat4.from_rotation_translation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L596" target="_blank" rel="noopener" title="math.Mat4.from_rotation_translation on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.from_rotation_translation(rotation: Quat, translation: Vec3) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_rotation_x" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-from_rotation_x">math.Mat4.from_rotation_x</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L587" target="_blank" rel="noopener" title="math.Mat4.from_rotation_x on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.from_rotation_x(angle: f32) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_rotation_y" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-from_rotation_y">math.Mat4.from_rotation_y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L590" target="_blank" rel="noopener" title="math.Mat4.from_rotation_y on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.from_rotation_y(angle: f32) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_rotation_z" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-from_rotation_z">math.Mat4.from_rotation_z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L593" target="_blank" rel="noopener" title="math.Mat4.from_rotation_z on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.from_rotation_z(angle: f32) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_scale" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-from_scale">math.Mat4.from_scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L569" target="_blank" rel="noopener" title="math.Mat4.from_scale on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.from_scale(scale: Vec3) -> Mat4
```

<div class="ref-item" id="math-Mat4-from_scale_rotation_translation" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-from_scale_rotation_translation">math.Mat4.from_scale_rotation_translation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L602" target="_blank" rel="noopener" title="math.Mat4.from_scale_rotation_translation on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.from_scale_rotation_translation(scale: Vec3, rotation: Quat, translation: Vec3) -> Mat4
```

Builds an affine TRS matrix applying `scale` first, then `rotation`, then `translation`.

<div class="ref-item" id="math-Mat4-from_translation" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-from_translation">math.Mat4.from_translation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L559" target="_blank" rel="noopener" title="math.Mat4.from_translation on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.from_translation(translation: Vec3) -> Mat4
```

<div class="ref-item" id="math-Mat4-is_finite" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-is_finite">math.Mat4.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L613" target="_blank" rel="noopener" title="math.Mat4.is_finite on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.is_finite(m: Mat4) -> bool
```

<div class="ref-item" id="math-Mat4-look_at_rh" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-look_at_rh">math.Mat4.look_at_rh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L1078" target="_blank" rel="noopener" title="math.Mat4.look_at_rh on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.look_at_rh(eye: Vec3, center: Vec3, up: Vec3) -> Mat4
```

Right-handed view matrix looking from `eye` toward `center`.
Halves finite endpoints before subtracting when `center - eye` alone overflows;
degenerate, non-finite, or overflowing results return `Mat4.IDENTITY`.

<div class="ref-item" id="math-Mat4-look_to_rh" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-look_to_rh">math.Mat4.look_to_rh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L1046" target="_blank" rel="noopener" title="math.Mat4.look_to_rh on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.look_to_rh(eye: Vec3, dir: Vec3, up: Vec3) -> Mat4
```

Right-handed view matrix looking from `eye` along `dir` (`dir` maps to `-Z`).
Degenerate, non-finite, or overflowing inputs return `Mat4.IDENTITY`; `up` zero or
parallel to `dir` falls back to an orthonormal right-handed basis without roll blow-up.

<div class="ref-item" id="math-Mat4-mul" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-mul">math.Mat4.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L682" target="_blank" rel="noopener" title="math.Mat4.mul on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.mul(a: Mat4, b: Mat4) -> Mat4
```

Matrix product `a * b` (applies `b` first, then `a`).

<div class="ref-item" id="math-Mat4-mul_vec4" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-mul_vec4">math.Mat4.mul_vec4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L618" target="_blank" rel="noopener" title="math.Mat4.mul_vec4 on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.mul_vec4(m: Mat4, v: Vec4) -> Vec4
```

<div class="ref-item" id="math-Mat4-orthographic_rh_no" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-orthographic_rh_no">math.Mat4.orthographic_rh_no</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L1181" target="_blank" rel="noopener" title="math.Mat4.orthographic_rh_no on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.orthographic_rh_no(left: f32, right: f32, bottom: f32, top: f32, z_near: f32, z_far: f32) -> Mat4
```

Right-handed orthographic projection mapping depth `[-z_near, -z_far]` to `[-1, 1]`.
Returns `Mat4.IDENTITY` for degenerate or non-finite bounds.

<div class="ref-item" id="math-Mat4-orthographic_rh_zo" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-orthographic_rh_zo">math.Mat4.orthographic_rh_zo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L1175" target="_blank" rel="noopener" title="math.Mat4.orthographic_rh_zo on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.orthographic_rh_zo(left: f32, right: f32, bottom: f32, top: f32, z_near: f32, z_far: f32) -> Mat4
```

Right-handed orthographic projection mapping depth `[-z_near, -z_far]` to `[0, 1]`.
Returns `Mat4.IDENTITY` for degenerate or non-finite bounds.

<div class="ref-item" id="math-Mat4-perspective_infinite_reverse_rh" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-perspective_infinite_reverse_rh">math.Mat4.perspective_infinite_reverse_rh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L1141" target="_blank" rel="noopener" title="math.Mat4.perspective_infinite_reverse_rh on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.perspective_infinite_reverse_rh(fov_y_rad: f32, aspect: f32, z_near: f32) -> Mat4
```

Right-handed infinite reverse-Z perspective projection mapping `-z_near` to `1` and `-inf` to `0`.
Returns `Mat4.IDENTITY` for degenerate or non-finite parameters, or when any entry overflows
`f32` (e.g. `cot(fov_y_rad / 2) / aspect`). A negative `aspect` otherwise mirrors the X axis.

<div class="ref-item" id="math-Mat4-perspective_rh_no" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-perspective_rh_no">math.Mat4.perspective_rh_no</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L1119" target="_blank" rel="noopener" title="math.Mat4.perspective_rh_no on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.perspective_rh_no(fov_y_rad: f32, aspect: f32, z_near: f32, z_far: f32) -> Mat4
```

Right-handed perspective projection mapping depth `[-z_near, -z_far]` to `[-1, 1]` (OpenGL).
Returns `Mat4.IDENTITY` for degenerate or non-finite parameters, or when any entry overflows
`f32` (e.g. `cot(fov_y_rad / 2) / aspect`). A negative `aspect` otherwise mirrors the X axis.

<div class="ref-item" id="math-Mat4-perspective_rh_zo" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-perspective_rh_zo">math.Mat4.perspective_rh_zo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L1103" target="_blank" rel="noopener" title="math.Mat4.perspective_rh_zo on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.perspective_rh_zo(fov_y_rad: f32, aspect: f32, z_near: f32, z_far: f32) -> Mat4
```

Right-handed perspective projection mapping depth `[-z_near, -z_far]` to `[0, 1]`
(Metal, Vulkan, WebGPU, DX12). Swap `z_near` and `z_far` for finite reverse-Z.
Returns `Mat4.IDENTITY` for degenerate or non-finite parameters, or when any entry overflows
`f32` (e.g. `cot(fov_y_rad / 2) / aspect`). A negative `aspect` otherwise mirrors the X axis.

<div class="ref-item" id="math-Mat4-transform_point3" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-transform_point3">math.Mat4.transform_point3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L656" target="_blank" rel="noopener" title="math.Mat4.transform_point3 on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.transform_point3(m: Mat4, p: Vec3) -> Vec3
```

Transforms a 3D point assuming an affine matrix (no perspective divide; use `mul_vec4` for projective matrices).

<div class="ref-item" id="math-Mat4-transform_vector3" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-transform_vector3">math.Mat4.transform_vector3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L672" target="_blank" rel="noopener" title="math.Mat4.transform_vector3 on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.transform_vector3(m: Mat4, v: Vec3) -> Vec3
```

Transforms a 3D direction vector using the upper-left 3x3 linear part (ignores translation).

<div class="ref-item" id="math-Mat4-transpose" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-transpose">math.Mat4.transpose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L692" target="_blank" rel="noopener" title="math.Mat4.transpose on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.transpose(m: Mat4) -> Mat4
```

<div class="ref-item" id="math-Mat4-try_inverse" data-of="math.Mat4"><a class="ref-name" href="#math-Mat4-try_inverse">math.Mat4.try_inverse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L1011" target="_blank" rel="noopener" title="math.Mat4.try_inverse on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub fn math.Mat4.try_inverse(m: Mat4) -> Option<Mat4>
```

Returns the inverse of `m`, or `.None` if `m` is singular, non-finite, or its inverse overflows.

</div>

<div class="ref-item" id="math-Quat"><a class="ref-name" href="#math-Quat">math.Quat</a><a class="ref-of" href="#of-math-Quat">25 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L43" target="_blank" rel="noopener" title="math.Quat on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub struct math.Quat { x: f32, y: f32, z: f32, w: f32 }
```

A 32-bit Hamilton quaternion `(x, y, z, w)` (16 bytes, `@repr(C)`). Defaults to identity.

<div class="ref-members" id="of-math-Quat">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-Quat-canon" data-of="math.Quat"><a class="ref-name" href="#math-Quat-canon">math.Quat.canon</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L154" target="_blank" rel="noopener" title="math.Quat.canon on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.canon(q: Quat) -> Quat
```

Canonicalizes the double-cover sign so `q` and `-q` map to the same representative.

Negates `q` when `w < 0`, breaking `w == 0` ties on the first non-zero component in
`(x, y, z)` order. Preserves length (does not normalize) and leaves leading `NaN` intact.

<div class="ref-item" id="math-Quat-conjugate" data-of="math.Quat"><a class="ref-name" href="#math-Quat-conjugate">math.Quat.conjugate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L147" target="_blank" rel="noopener" title="math.Quat.conjugate on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.conjugate(q: Quat) -> Quat
```

<div class="ref-item" id="math-Quat-dot" data-of="math.Quat"><a class="ref-name" href="#math-Quat-dot">math.Quat.dot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L126" target="_blank" rel="noopener" title="math.Quat.dot on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.dot(a: Quat, b: Quat) -> f32
```

Dot product, delegating to `Vec4.dot` so finite `f32` products are summed in `f64`
without intermediate overflow (including `NaN` on cancellation) or underflow.

<div class="ref-item" id="math-Quat-from_axis_angle" data-of="math.Quat"><a class="ref-name" href="#math-Quat-from_axis_angle">math.Quat.from_axis_angle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L59" target="_blank" rel="noopener" title="math.Quat.from_axis_angle on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.from_axis_angle(axis: Vec3, angle: f32) -> Quat
```

Right-handed rotation of `angle` radians about `axis`. Zero/non-finite axis or
non-finite angle gives `Quat.IDENTITY`.

<div class="ref-item" id="math-Quat-from_euler" data-of="math.Quat"><a class="ref-name" href="#math-Quat-from_euler">math.Quat.from_euler</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L94" target="_blank" rel="noopener" title="math.Quat.from_euler on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.from_euler(order: EulerRot, a: f32, b: f32, c: f32) -> Quat
```

Intrinsic Tait-Bryan rotation from angles in radians. Non-finite angles give `Quat.IDENTITY`.

<div class="ref-item" id="math-Quat-from_rotation_arc" data-of="math.Quat"><a class="ref-name" href="#math-Quat-from_rotation_arc">math.Quat.from_rotation_arc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L114" target="_blank" rel="noopener" title="math.Quat.from_rotation_arc on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.from_rotation_arc(from: Vec3, to: Vec3) -> Quat
```

Shortest rotation mapping direction `from` onto direction `to` (both are normalized safely).
Zero or non-finite inputs give `Quat.IDENTITY`; opposite directions return a 180-degree turn
about an orthogonal axis.

<div class="ref-item" id="math-Quat-from_rotation_x" data-of="math.Quat"><a class="ref-name" href="#math-Quat-from_rotation_x">math.Quat.from_rotation_x</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L71" target="_blank" rel="noopener" title="math.Quat.from_rotation_x on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.from_rotation_x(angle: f32) -> Quat
```

Rotation around the X axis by `angle` radians. Returns `Quat.IDENTITY` if `angle` is non-finite.

<div class="ref-item" id="math-Quat-from_rotation_y" data-of="math.Quat"><a class="ref-name" href="#math-Quat-from_rotation_y">math.Quat.from_rotation_y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L79" target="_blank" rel="noopener" title="math.Quat.from_rotation_y on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.from_rotation_y(angle: f32) -> Quat
```

Rotation around the Y axis by `angle` radians. Returns `Quat.IDENTITY` if `angle` is non-finite.

<div class="ref-item" id="math-Quat-from_rotation_z" data-of="math.Quat"><a class="ref-name" href="#math-Quat-from_rotation_z">math.Quat.from_rotation_z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L87" target="_blank" rel="noopener" title="math.Quat.from_rotation_z on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.from_rotation_z(angle: f32) -> Quat
```

Rotation around the Z axis by `angle` radians. Returns `Quat.IDENTITY` if `angle` is non-finite.

<div class="ref-item" id="math-Quat-from_xyzw" data-of="math.Quat"><a class="ref-name" href="#math-Quat-from_xyzw">math.Quat.from_xyzw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L54" target="_blank" rel="noopener" title="math.Quat.from_xyzw on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.from_xyzw(x: f32, y: f32, z: f32, w: f32) -> Quat
```

<div class="ref-item" id="math-Quat-integrate" data-of="math.Quat"><a class="ref-name" href="#math-Quat-integrate">math.Quat.integrate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L234" target="_blank" rel="noopener" title="math.Quat.integrate on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.integrate(q: Quat, omega: Vec3, dt: f32) -> Quat
```

Advances `q` by world-space angular velocity `omega` (radians per second) over `dt`
seconds via the exponential map (`exp(0.5 * omega * dt) * q`), returning a unit quaternion.

Normalizes `q` first (zero or non-finite `q` becomes `Quat.IDENTITY`). Evaluates `|omega| * dt`
and `sin_cos` in `f64` to avoid `f32` phase loss and intermediate square overflow/underflow.
Zero or non-finite `omega`/`dt`, or a rotation angle that overflows `f32`, returns the
normalized `q` unchanged.

<div class="ref-item" id="math-Quat-inverse" data-of="math.Quat"><a class="ref-name" href="#math-Quat-inverse">math.Quat.inverse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L184" target="_blank" rel="noopener" title="math.Quat.inverse on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.inverse(q: Quat) -> Quat
```

Inverse rotation (conjugate of the normalized quaternion); zero or non-finite gives `Quat.IDENTITY`.

<div class="ref-item" id="math-Quat-is_finite" data-of="math.Quat"><a class="ref-name" href="#math-Quat-is_finite">math.Quat.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L119" target="_blank" rel="noopener" title="math.Quat.is_finite on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.is_finite(q: Quat) -> bool
```

<div class="ref-item" id="math-Quat-length" data-of="math.Quat"><a class="ref-name" href="#math-Quat-length">math.Quat.length</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L139" target="_blank" rel="noopener" title="math.Quat.length on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.length(q: Quat) -> f32
```

Euclidean norm, delegating to `Vec4.length` so intermediate squares do not overflow,
underflow, or lose subnormal precision when the result fits in `f32`, and the `f32` overflow
boundary (`2^128 - 2^103`) rounds exactly (not guaranteed single-rounded away from that
boundary). Any `NaN` component yields `NaN` (including alongside infinity); `+inf` or `-inf`
without `NaN` yields `+inf`; all-zero yields `+0.0`.

<div class="ref-item" id="math-Quat-length_sq" data-of="math.Quat"><a class="ref-name" href="#math-Quat-length_sq">math.Quat.length_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L131" target="_blank" rel="noopener" title="math.Quat.length_sq on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.length_sq(q: Quat) -> f32
```

<div class="ref-item" id="math-Quat-mul" data-of="math.Quat"><a class="ref-name" href="#math-Quat-mul">math.Quat.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L188" target="_blank" rel="noopener" title="math.Quat.mul on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.mul(a: Quat, b: Quat) -> Quat
```

Hamilton product `a * b` (applies `b` first, then `a`).

<div class="ref-item" id="math-Quat-mul_vec3" data-of="math.Quat"><a class="ref-name" href="#math-Quat-mul_vec3">math.Quat.mul_vec3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L202" target="_blank" rel="noopener" title="math.Quat.mul_vec3 on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.mul_vec3(q: Quat, v: Vec3) -> Vec3
```

Rotates `v` by `q` (implicitly normalized); zero or non-finite `q` leaves `v` unchanged.

Evaluates the rational rotation formula in `f64` without `sqrt` to avoid intermediate
overflow or underflow before rounding each coordinate to `f32` (not guaranteed single-rounded).

<div class="ref-item" id="math-Quat-neg" data-of="math.Quat"><a class="ref-name" href="#math-Quat-neg">math.Quat.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L144" target="_blank" rel="noopener" title="math.Quat.neg on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.neg(q: Quat) -> Quat
```

<div class="ref-item" id="math-Quat-nlerp" data-of="math.Quat"><a class="ref-name" href="#math-Quat-nlerp">math.Quat.nlerp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L258" target="_blank" rel="noopener" title="math.Quat.nlerp on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.nlerp(a: Quat, b: Quat, t: f32) -> Quat
```

Shortest-path normalized linear interpolation between `a` and `b`.

<div class="ref-item" id="math-Quat-normalize_or_identity" data-of="math.Quat"><a class="ref-name" href="#math-Quat-normalize_or_identity">math.Quat.normalize_or_identity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L180" target="_blank" rel="noopener" title="math.Quat.normalize_or_identity on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.normalize_or_identity(q: Quat) -> Quat
```

Normalizes `q`, returning `Quat.IDENTITY` for zero or any non-finite component.

<div class="ref-item" id="math-Quat-normalize_or_zero" data-of="math.Quat"><a class="ref-name" href="#math-Quat-normalize_or_zero">math.Quat.normalize_or_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L176" target="_blank" rel="noopener" title="math.Quat.normalize_or_zero on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.normalize_or_zero(q: Quat) -> Quat
```

Normalizes `q`, returning `Quat.ZERO` for zero or any non-finite component.

<div class="ref-item" id="math-Quat-slerp" data-of="math.Quat"><a class="ref-name" href="#math-Quat-slerp">math.Quat.slerp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L278" target="_blank" rel="noopener" title="math.Quat.slerp on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.slerp(a: Quat, b: Quat, t: f32) -> Quat
```

Shortest-path spherical linear interpolation between `a` and `b`.
Falls back to normalized linear interpolation when inputs are nearly identical.

<div class="ref-item" id="math-Quat-to_mat3" data-of="math.Quat"><a class="ref-name" href="#math-Quat-to_mat3">math.Quat.to_mat3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L317" target="_blank" rel="noopener" title="math.Quat.to_mat3 on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.to_mat3(q: Quat) -> Mat3
```

Converts `q` to a 3x3 rotation matrix, normalizing first; zero or non-finite gives `Mat3.IDENTITY`.

<div class="ref-item" id="math-Quat-to_mat4" data-of="math.Quat"><a class="ref-name" href="#math-Quat-to_mat4">math.Quat.to_mat4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L342" target="_blank" rel="noopener" title="math.Quat.to_mat4 on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.to_mat4(q: Quat) -> Mat4
```

Converts `q` to a 4x4 rotation matrix, normalizing first; zero or non-finite gives `Mat4.IDENTITY`.

<div class="ref-item" id="math-Quat-try_normalize" data-of="math.Quat"><a class="ref-name" href="#math-Quat-try_normalize">math.Quat.try_normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L168" target="_blank" rel="noopener" title="math.Quat.try_normalize on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub fn math.Quat.try_normalize(q: Quat) -> Option<Quat>
```

Normalizes via max-component scaling so extreme finite magnitudes do not overflow
or underflow. Returns `.None` for zero or any non-finite component (including mixed NaNs).

</div>

<div class="ref-item" id="math-Ray"><a class="ref-name" href="#math-Ray">math.Ray</a><a class="ref-of" href="#of-math-Ray">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L121" target="_blank" rel="noopener" title="math.Ray on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub struct math.Ray { origin: Vec3, dir: Vec3 }
```

A 32-bit 3D ray `origin + dir * t` for `t >= 0` (24 bytes, `@repr(C)`).

`dir` need not be unit length; `t` is measured in multiples of `dir`. Defaults to the
origin pointing along `-Z` (`Vec3.NEG_Z`, the package's right-handed forward axis).

<div class="ref-members" id="of-math-Ray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-Ray-at" data-of="math.Ray"><a class="ref-name" href="#math-Ray-at">math.Ray.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L135" target="_blank" rel="noopener" title="math.Ray.at on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.Ray.at(r: Ray, t: f32) -> Vec3
```

Evaluates `r.origin + r.dir * t` in `f64` before narrowing to `f32`, avoiding
spurious overflow when `dir * t` exceeds `f32` range but the sum is representable.

<div class="ref-item" id="math-Ray-intersect_aabb" data-of="math.Ray"><a class="ref-name" href="#math-Ray-intersect_aabb">math.Ray.intersect_aabb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L222" target="_blank" rel="noopener" title="math.Ray.intersect_aabb on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.Ray.intersect_aabb(r: Ray, b: Aabb) -> Option<f32>
```

Intersects `r` (`t >= 0`) with closed box `b` using the slab method in `f64`,
breaking borderline slab-overlap ties with exact expansion arithmetic.

Returns `.Some(t)` with the `f64` entry parameter `t_min >= 0.0` rounded to the nearest
`f32` (`0.0` when `r.origin` is already inside or on `b`). Because `t` uses nearest-`f32`
rounding (and `r.at(t)` narrows to `f32`), `r.at(t)` is not guaranteed to satisfy
`b.contains(r.at(t))` and may lie slightly outside `b` (by `t`'s rounding error—up to
0.5 ULP of `t`—scaled by `r.dir`, plus `f32` rounding in `r.at(t)`).

Returns `.None` on miss, empty box, non-finite ray/box inputs, overflow above `f32`, or
when a positive `t_min` rounds to `0.0` in `f32` and the smallest positive `f32`
subnormal already exceeds `t_max` (otherwise that subnormal is returned).

<div class="ref-item" id="math-Ray-is_finite" data-of="math.Ray"><a class="ref-name" href="#math-Ray-is_finite">math.Ray.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L130" target="_blank" rel="noopener" title="math.Ray.is_finite on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.Ray.is_finite(r: Ray) -> bool
```

<div class="ref-item" id="math-Ray-new" data-of="math.Ray"><a class="ref-name" href="#math-Ray-new">math.Ray.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L127" target="_blank" rel="noopener" title="math.Ray.new on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.Ray.new(origin: Vec3, dir: Vec3) -> Ray
```

</div>

<div class="ref-item" id="math-tex-AssemblyInfo"><a class="ref-name" href="#math-tex-AssemblyInfo">math.tex.AssemblyInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L44" target="_blank" rel="noopener" title="math.tex.AssemblyInfo on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub struct math.tex.AssemblyInfo { italic_correction: f32, part_count: u64 }
```

Summary header for a vertical or horizontal `GlyphAssembly`.

<div class="ref-item" id="math-tex-CmapRange"><a class="ref-name" href="#math-tex-CmapRange">math.tex.CmapRange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L51" target="_blank" rel="noopener" title="math.tex.CmapRange on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub struct math.tex.CmapRange { start_cp: u32, end_cp: u32, start_gid: u16 }
```

Compact sorted Unicode-to-glyph range (`start_cp..=end_cp` maps contiguously from `start_gid`).

<div class="ref-item" id="math-tex-Color"><a class="ref-name" href="#math-tex-Color">math.tex.Color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L199" target="_blank" rel="noopener" title="math.tex.Color on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.Color { r: u8, g: u8, b: u8, a: u8 }
```

8-bit sRGB color with straight (non-premultiplied) alpha.

<div class="ref-item" id="math-tex-DecodedScalar"><a class="ref-name" href="#math-tex-DecodedScalar">math.tex.DecodedScalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/lexer.blood#L39" target="_blank" rel="noopener" title="math.tex.DecodedScalar on GitHub">pkg/math/tex/lexer.blood ↗</a></div>

```blood sig
pub struct math.tex.DecodedScalar { codepoint: u32, len: u64 }
```

<div class="ref-item" id="math-tex-FallbackMetrics"><a class="ref-name" href="#math-tex-FallbackMetrics">math.tex.FallbackMetrics</a><a class="ref-of" href="#of-math-tex-FallbackMetrics">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L207" target="_blank" rel="noopener" title="math.tex.FallbackMetrics on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub struct math.tex.FallbackMetrics
```

Deterministic proportional fallback metrics requiring no font file.

<div class="ref-members" id="of-math-tex-FallbackMetrics">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-tex-FallbackMetrics-new" data-of="math.tex.FallbackMetrics"><a class="ref-name" href="#math-tex-FallbackMetrics-new">math.tex.FallbackMetrics.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L209" target="_blank" rel="noopener" title="math.tex.FallbackMetrics.new on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub fn math.tex.FallbackMetrics.new() -> FallbackMetrics
```

</div>

<div class="ref-item" id="math-tex-FontError"><a class="ref-name" href="#math-tex-FontError">math.tex.FontError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L419" target="_blank" rel="noopener" title="math.tex.FontError on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.FontError { kind: FontErrorKind, offset: u64 }
```

OpenType / SFNT parsing failure anchored at the offending byte offset.

<div class="ref-item" id="math-tex-GlyphMetrics"><a class="ref-name" href="#math-tex-GlyphMetrics">math.tex.GlyphMetrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L7" target="_blank" rel="noopener" title="math.tex.GlyphMetrics on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub struct math.tex.GlyphMetrics { glyph_id: u16, advance: f32, ascent: f32, descent: f32, italic_correction: f32, accent_attachment: f32, has_exact_extents: bool }
```

Normalized per-glyph metrics in em units (`1.0 == unitsPerEm`).

<div class="ref-item" id="math-tex-GlyphPartRecord"><a class="ref-name" href="#math-tex-GlyphPartRecord">math.tex.GlyphPartRecord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L34" target="_blank" rel="noopener" title="math.tex.GlyphPartRecord on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub struct math.tex.GlyphPartRecord { glyph: u16, start_connector_len: f32, end_connector_len: f32, full_advance: f32, is_extender: bool }
```

One part in a `MATH` `GlyphAssembly` (distances normalized to em units).

<div class="ref-item" id="math-tex-GlyphValue"><a class="ref-name" href="#math-tex-GlyphValue">math.tex.GlyphValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L59" target="_blank" rel="noopener" title="math.tex.GlyphValue on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub struct math.tex.GlyphValue { glyph_id: u16, value: i16 }
```

Compact sorted glyph-to-design-unit entry from `MathGlyphInfo`.

<div class="ref-item" id="math-tex-GlyphVariantRecord"><a class="ref-name" href="#math-tex-GlyphVariantRecord">math.tex.GlyphVariantRecord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L27" target="_blank" rel="noopener" title="math.tex.GlyphVariantRecord on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub struct math.tex.GlyphVariantRecord { variant_glyph: u16, advance_measurement: f32 }
```

One discrete size variant from `MATH` `MathVariants`.

<div class="ref-item" id="math-tex-LayoutError"><a class="ref-name" href="#math-tex-LayoutError">math.tex.LayoutError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L435" target="_blank" rel="noopener" title="math.tex.LayoutError on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.LayoutError { kind: LayoutErrorKind }
```

Layout failure returned when input metrics, document indices, or bounds cannot be satisfied.

<div class="ref-item" id="math-tex-LayoutOptions"><a class="ref-name" href="#math-tex-LayoutOptions">math.tex.LayoutOptions</a><a class="ref-of" href="#of-math-tex-LayoutOptions">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L474" target="_blank" rel="noopener" title="math.tex.LayoutOptions on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.LayoutOptions { mode: DisplayMode, font_size: f32 }
```

Options controlling top-level layout style and base font size in points.

<div class="ref-members" id="of-math-tex-LayoutOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-tex-LayoutOptions-display" data-of="math.tex.LayoutOptions"><a class="ref-name" href="#math-tex-LayoutOptions-display">math.tex.LayoutOptions.display</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L483" target="_blank" rel="noopener" title="math.tex.LayoutOptions.display on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.LayoutOptions.display(font_size: f32) -> LayoutOptions
```

<div class="ref-item" id="math-tex-LayoutOptions-inline" data-of="math.tex.LayoutOptions"><a class="ref-name" href="#math-tex-LayoutOptions-inline">math.tex.LayoutOptions.inline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L479" target="_blank" rel="noopener" title="math.tex.LayoutOptions.inline on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.LayoutOptions.inline(font_size: f32) -> LayoutOptions
```

</div>

<div class="ref-item" id="math-tex-Lexer"><a class="ref-name" href="#math-tex-Lexer">math.tex.Lexer</a><a class="ref-of" href="#of-math-tex-Lexer">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/lexer.blood#L32" target="_blank" rel="noopener" title="math.tex.Lexer on GitHub">pkg/math/tex/lexer.blood ↗</a></div>

```blood sig
pub struct math.tex.Lexer { pos: u64, end: u64, emitted: u64 }
```

<div class="ref-members" id="of-math-tex-Lexer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-tex-Lexer-new" data-of="math.tex.Lexer"><a class="ref-name" href="#math-tex-Lexer-new">math.tex.Lexer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/lexer.blood#L109" target="_blank" rel="noopener" title="math.tex.Lexer.new on GitHub">pkg/math/tex/lexer.blood ↗</a></div>

```blood sig
pub fn math.tex.Lexer.new(data: [u8]) -> Lexer fails { ParseError }
```

Creates a validated lexer spanning all bytes of `data`.

</div>

<div class="ref-item" id="math-tex-Limits"><a class="ref-name" href="#math-tex-Limits">math.tex.Limits</a><a class="ref-of" href="#of-math-tex-Limits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L29" target="_blank" rel="noopener" title="math.tex.Limits on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.Limits { max_input_bytes: u64, max_tokens: u64, max_nodes: u64, max_list_children: u64, max_depth: u64, max_matrix_cells: u64, max_items: u64, max_macro_expansions: u64, max_macro_depth: u64, max_expanded_bytes: u64 }
```

Tighten-only resource bounds enforced by `expand_macros`, `parse`, `parse_bytes`, `layout`,
and the `typeset*` entry points. Every field defaults to and is clamped to its `MAX_*` ceiling.

<div class="ref-members" id="of-math-tex-Limits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-tex-Limits-clamped" data-of="math.tex.Limits"><a class="ref-name" href="#math-tex-Limits-clamped">math.tex.Limits.clamped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L46" target="_blank" rel="noopener" title="math.tex.Limits.clamped on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.Limits.clamped(l: Limits) -> Limits
```

Clamps each field of `l` into its permitted tighten-only range.
`max_macro_expansions` clamps into `0..=MAX_MACRO_EXPANSIONS` and `max_macro_depth` clamps
into `0..=MAX_MACRO_DEPTH`; `0` is the literal cap ("at most 0"), not "unlimited".
The other eight fields clamp into `1..=MAX_*`.

</div>

<div class="ref-item" id="math-tex-Macro"><a class="ref-name" href="#math-tex-Macro">math.tex.Macro</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L66" target="_blank" rel="noopener" title="math.tex.Macro on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.Macro { name: str, arity: u8, body: str }
```

Caller-supplied LaTeX macro definition for `expand_macros`.
`name` is non-empty ASCII letters without a leading `\` (excluding `newcommand` and
`renewcommand`), `arity` is `0..=9`, and `body` uses `#1`..`#9` for positional arguments
and `##` for a literal `#`.

<div class="ref-item" id="math-tex-MathBox"><a class="ref-name" href="#math-tex-MathBox">math.tex.MathBox</a><a class="ref-of" href="#of-math-tex-MathBox">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L459" target="_blank" rel="noopener" title="math.tex.MathBox on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.MathBox { width: f32, height: f32, depth: f32, axis: f32, items: std.Vec<PlacedItem>, text: str, item_colors: std.Vec<std.Option<Color>>, tag: std.Option<Tag> }
```

Laid-out equation geometry and positioned primitives (baseline-relative y-up in points).

- `item_colors: std.Vec<std.Option<Color>>`: Per-item colors; empty when no item is colored, otherwise parallel to `items` with `len() == items.len()`.
- `tag: std.Option<Tag>`: Optional equation tag; `span` indexes into `MathBox.text`.

<div class="ref-members" id="of-math-tex-MathBox">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-tex-MathBox-item_color" data-of="math.tex.MathBox"><a class="ref-name" href="#math-tex-MathBox-item_color">math.tex.MathBox.item_color</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L538" target="_blank" rel="noopener" title="math.tex.MathBox.item_color on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.MathBox.item_color(b: MathBox, index: u64) -> Option<Color>
```

Returns the explicit color for `items[index]`, or `.None` when uncolored or out of bounds.

<div class="ref-item" id="math-tex-MathBox-text_at" data-of="math.tex.MathBox"><a class="ref-name" href="#math-tex-MathBox-text_at">math.tex.MathBox.text_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L532" target="_blank" rel="noopener" title="math.tex.MathBox.text_at on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.MathBox.text_at(b: MathBox, byte_off: u32, byte_len: u32) -> Option<str>
```

Returns the UTF-8 substring referenced by a `PlacedItem.Text`, or `None` when out of bounds.

</div>

<div class="ref-item" id="math-tex-MathConstants"><a class="ref-name" href="#math-tex-MathConstants">math.tex.MathConstants</a><a class="ref-of" href="#of-math-tex-MathConstants">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L86" target="_blank" rel="noopener" title="math.tex.MathConstants on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub struct math.tex.MathConstants { script_scale: f32, script_script_scale: f32, delimited_sub_formula_min_height: f32, display_operator_min_height: f32, math_leading: f32, axis_height: f32, accent_base_height: f32, flattened_accent_base_height: f32, subscript_shift_down: f32, subscript_top_max: f32, subscript_baseline_drop_min: f32, superscript_shift_up: f32, superscript_shift_up_cramped: f32, superscript_bottom_min: f32, superscript_baseline_drop_max: f32, sub_superscript_gap_min: f32, superscript_bottom_max_with_subscript: f32, space_after_script: f32, upper_limit_gap_min: f32, upper_limit_baseline_rise_min: f32, lower_limit_gap_min: f32, lower_limit_baseline_drop_min: f32, fraction_num_shift_up: f32, fraction_num_display_shift_up: f32, fraction_den_shift_down: f32, fraction_den_display_shift_down: f32, fraction_num_gap_min: f32, fraction_num_display_gap_min: f32, fraction_rule_thickness: f32, fraction_den_gap_min: f32, fraction_den_display_gap_min: f32, overbar_vertical_gap: f32, overbar_rule_thickness: f32, radical_vertical_gap: f32, radical_display_vertical_gap: f32, radical_rule_thickness: f32, radical_extra_ascender: f32, radical_kern_before_degree: f32, radical_kern_after_degree: f32, radical_degree_bottom_raise_percent: f32 }
```

Normalized OpenType `MATH` v1.0 `MathConstants` (lengths in em units; scale factors in 0..1).
Passed by borrow (`> 64` bytes, so intentionally not `@derive(Copy)`).

<div class="ref-members" id="of-math-tex-MathConstants">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-tex-MathConstants-default" data-of="math.tex.MathConstants"><a class="ref-name" href="#math-tex-MathConstants-default">math.tex.MathConstants.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L130" target="_blank" rel="noopener" title="math.tex.MathConstants.default on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub fn math.tex.MathConstants.default() -> MathConstants
```

Default OpenType `MATH` proportions matching STIX Two Math (normalized to 1 em).

</div>

<div class="ref-item" id="math-tex-MathDoc"><a class="ref-name" href="#math-tex-MathDoc">math.tex.MathDoc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L346" target="_blank" rel="noopener" title="math.tex.MathDoc on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.MathDoc { root: NodeId, nodes: std.Vec<Node>, children: std.Vec<NodeId>, text: str, tables: std.Vec<math.tex.MathDoc.TableLayout>, columns: std.Vec<math.tex.Node.ColumnEntry>, row_gaps: std.Vec<math.tex.Node.Dimension>, row_rules: std.Vec<u32>, tag: std.Option<Tag> }
```

Flat arena representation of a parsed LaTeX math expression.

- `tables: std.Vec<math.tex.MathDoc.TableLayout>`: Per-table layout metadata referenced by `Node.Matrix.table`.
- `columns: std.Vec<math.tex.Node.ColumnEntry>`: Column alignment and vertical-rule entries for `array` environments (empty range means absent).
- `row_gaps: std.Vec<math.tex.Node.Dimension>`: Optional `\\[dim]` row gaps, one entry per row with the last entry unused (empty range means absent).
- `row_rules: std.Vec<u32>`: `\hline` counts at each of the `rows + 1` row boundaries for `array` (empty range means absent).
- `tag: std.Option<Tag>`: Optional equation tag; `span` indexes into `MathDoc.text`.

<div class="ref-item" id="math-tex-MathDoc-TableLayout"><a class="ref-name" href="#math-tex-MathDoc-TableLayout">math.tex.MathDoc.TableLayout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L280" target="_blank" rel="noopener" title="math.tex.MathDoc.TableLayout on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.MathDoc.TableLayout { align: math.tex.Node.Alignment, columns: math.tex.NodeRange, row_gaps: math.tex.NodeRange, row_rules: math.tex.NodeRange }
```

Optional per-table layout metadata stored in `MathDoc.tables` and referenced by `Node.Matrix`.

- `align: math.tex.Node.Alignment`: Default column alignment for starred matrix environments.
- `columns: math.tex.NodeRange`: Slice into `MathDoc.columns` (used only by `array`; empty range means absent).
- `row_gaps: math.tex.NodeRange`: Slice into `MathDoc.row_gaps` with one entry per row, last unused (empty range means absent).
- `row_rules: math.tex.NodeRange`: Slice into `MathDoc.row_rules` with `\hline` counts at each of the `rows + 1` boundaries (empty range means absent).

<div class="ref-item" id="math-tex-MathFont"><a class="ref-name" href="#math-tex-MathFont">math.tex.MathFont</a><a class="ref-of" href="#of-math-tex-MathFont">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L212" target="_blank" rel="noopener" title="math.tex.MathFont on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub struct math.tex.MathFont { units_per_em: u16, ascender: i16, descender: i16, num_glyphs: u16, num_hmetrics: u16, min_connector_overlap: f32, math: MathConstants, advances: std.Vec<u16>, italic_corrections: std.Vec<GlyphValue>, top_accents: std.Vec<GlyphValue>, .. }
```

Parsed SFNT + OpenType `MATH` v1.0 font metrics (retains no outline tables).

<div class="ref-members" id="of-math-tex-MathFont">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-tex-MathFont-advance_width" data-of="math.tex.MathFont"><a class="ref-name" href="#math-tex-MathFont-advance_width">math.tex.MathFont.advance_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L431" target="_blank" rel="noopener" title="math.tex.MathFont.advance_width on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub fn math.tex.MathFont.advance_width(f: MathFont, glyph_id: u16) -> f32
```

Returns the horizontal advance width of `glyph_id` normalized to em units.

<div class="ref-item" id="math-tex-MathFont-italic_correction" data-of="math.tex.MathFont"><a class="ref-name" href="#math-tex-MathFont-italic_correction">math.tex.MathFont.italic_correction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L439" target="_blank" rel="noopener" title="math.tex.MathFont.italic_correction on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub fn math.tex.MathFont.italic_correction(f: MathFont, glyph_id: u16) -> f32
```

Returns the `MATH` italics correction of `glyph_id` in em units (`0.0` if absent).

<div class="ref-item" id="math-tex-MathFont-lookup_glyph" data-of="math.tex.MathFont"><a class="ref-name" href="#math-tex-MathFont-lookup_glyph">math.tex.MathFont.lookup_glyph</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L423" target="_blank" rel="noopener" title="math.tex.MathFont.lookup_glyph on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub fn math.tex.MathFont.lookup_glyph(f: MathFont, codepoint: u32) -> u16
```

Maps a Unicode scalar value to its glyph ID (`0` = `.notdef`), preferring `cmap` format 12.

<div class="ref-item" id="math-tex-MathFont-top_accent" data-of="math.tex.MathFont"><a class="ref-name" href="#math-tex-MathFont-top_accent">math.tex.MathFont.top_accent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L444" target="_blank" rel="noopener" title="math.tex.MathFont.top_accent on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub fn math.tex.MathFont.top_accent(f: MathFont, glyph_id: u16) -> Option<f32>
```

Returns the `MATH` top accent attachment x-offset of `glyph_id` in em units, if present.

</div>

<div class="ref-item" id="math-tex-Node-Dimension"><a class="ref-name" href="#math-tex-Node-Dimension">math.tex.Node.Dimension</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L236" target="_blank" rel="noopener" title="math.tex.Node.Dimension on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.Node.Dimension { value: f32, unit: DimensionUnit }
```

Signed TeX length dimension such as `2pt`, `0.5em`, `1ex`, or `6mu`.

<div class="ref-item" id="math-tex-NodeId"><a class="ref-name" href="#math-tex-NodeId">math.tex.NodeId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L267" target="_blank" rel="noopener" title="math.tex.NodeId on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.NodeId { raw: u32 }
```

Index into `MathDoc.nodes`.

<div class="ref-item" id="math-tex-NodeRange"><a class="ref-name" href="#math-tex-NodeRange">math.tex.NodeRange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L273" target="_blank" rel="noopener" title="math.tex.NodeRange on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.NodeRange { start: u32, len: u32 }
```

Contiguous slice into a `MathDoc` arena (`children`, `columns`, `row_gaps`, or `row_rules`).

<div class="ref-item" id="math-tex-ParseError"><a class="ref-name" href="#math-tex-ParseError">math.tex.ParseError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L395" target="_blank" rel="noopener" title="math.tex.ParseError on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.ParseError { kind: ParseErrorKind, offset: u64 }
```

LaTeX lexing or parsing failure anchored at the offending byte offset in the input.

<div class="ref-item" id="math-tex-StyleState"><a class="ref-name" href="#math-tex-StyleState">math.tex.StyleState</a><a class="ref-of" href="#of-math-tex-StyleState">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L120" target="_blank" rel="noopener" title="math.tex.StyleState on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.StyleState { style: MathStyle, cramped: bool }
```

Combined TeX style tier and cramped state per TeXbook Appendix G.

<div class="ref-members" id="of-math-tex-StyleState">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-tex-StyleState-cramp" data-of="math.tex.StyleState"><a class="ref-name" href="#math-tex-StyleState-cramp">math.tex.StyleState.cramp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L502" target="_blank" rel="noopener" title="math.tex.StyleState.cramp on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.StyleState.cramp(s: StyleState) -> StyleState
```

<div class="ref-item" id="math-tex-StyleState-denominator" data-of="math.tex.StyleState"><a class="ref-name" href="#math-tex-StyleState-denominator">math.tex.StyleState.denominator</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L515" target="_blank" rel="noopener" title="math.tex.StyleState.denominator on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.StyleState.denominator(s: StyleState) -> StyleState
```

<div class="ref-item" id="math-tex-StyleState-from_mode" data-of="math.tex.StyleState"><a class="ref-name" href="#math-tex-StyleState-from_mode">math.tex.StyleState.from_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L487" target="_blank" rel="noopener" title="math.tex.StyleState.from_mode on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.StyleState.from_mode(mode: DisplayMode) -> StyleState
```

<div class="ref-item" id="math-tex-StyleState-is_display" data-of="math.tex.StyleState"><a class="ref-name" href="#math-tex-StyleState-is_display">math.tex.StyleState.is_display</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L494" target="_blank" rel="noopener" title="math.tex.StyleState.is_display on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.StyleState.is_display(s: StyleState) -> bool
```

<div class="ref-item" id="math-tex-StyleState-is_script" data-of="math.tex.StyleState"><a class="ref-name" href="#math-tex-StyleState-is_script">math.tex.StyleState.is_script</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L498" target="_blank" rel="noopener" title="math.tex.StyleState.is_script on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.StyleState.is_script(s: StyleState) -> bool
```

<div class="ref-item" id="math-tex-StyleState-numerator" data-of="math.tex.StyleState"><a class="ref-name" href="#math-tex-StyleState-numerator">math.tex.StyleState.numerator</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L506" target="_blank" rel="noopener" title="math.tex.StyleState.numerator on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.StyleState.numerator(s: StyleState) -> StyleState
```

<div class="ref-item" id="math-tex-StyleState-subscript" data-of="math.tex.StyleState"><a class="ref-name" href="#math-tex-StyleState-subscript">math.tex.StyleState.subscript</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L527" target="_blank" rel="noopener" title="math.tex.StyleState.subscript on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.StyleState.subscript(s: StyleState) -> StyleState
```

<div class="ref-item" id="math-tex-StyleState-superscript" data-of="math.tex.StyleState"><a class="ref-name" href="#math-tex-StyleState-superscript">math.tex.StyleState.superscript</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L519" target="_blank" rel="noopener" title="math.tex.StyleState.superscript on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub fn math.tex.StyleState.superscript(s: StyleState) -> StyleState
```

</div>

<div class="ref-item" id="math-tex-SymbolEntry"><a class="ref-name" href="#math-tex-SymbolEntry">math.tex.SymbolEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood#L4" target="_blank" rel="noopener" title="math.tex.SymbolEntry on GitHub">pkg/math/tex/symbols.blood ↗</a></div>

```blood sig
pub struct math.tex.SymbolEntry { codepoint: u32, kind: AtomKind, is_big_op: bool, limits: LimitMode }
```

<div class="ref-item" id="math-tex-Tag"><a class="ref-name" href="#math-tex-Tag">math.tex.Tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L309" target="_blank" rel="noopener" title="math.tex.Tag on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.Tag { span: TextSpan, style: math.tex.Tag.Style }
```

Equation tag parsed from a top-level `\tag` or `\tag*`.

<div class="ref-item" id="math-tex-TextMetrics"><a class="ref-name" href="#math-tex-TextMetrics">math.tex.TextMetrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L19" target="_blank" rel="noopener" title="math.tex.TextMetrics on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub struct math.tex.TextMetrics { width: f32, ascent: f32, descent: f32 }
```

Normalized bounding box for a UTF-8 `\text{...}` run in em units.

<div class="ref-item" id="math-tex-TextSpan"><a class="ref-name" href="#math-tex-TextSpan">math.tex.TextSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L293" target="_blank" rel="noopener" title="math.tex.TextSpan on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub struct math.tex.TextSpan { start: u32, len: u32 }
```

Contiguous UTF-8 byte slice into `MathDoc.text` or source bytes.

<div class="ref-item" id="math-tex-Token"><a class="ref-name" href="#math-tex-Token">math.tex.Token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/lexer.blood#L25" target="_blank" rel="noopener" title="math.tex.Token on GitHub">pkg/math/tex/lexer.blood ↗</a></div>

```blood sig
pub struct math.tex.Token { kind: TokenKind, offset: u32, len: u32 }
```

<div class="ref-item" id="math-Transform"><a class="ref-name" href="#math-Transform">math.Transform</a><a class="ref-of" href="#of-math-Transform">19 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L11" target="_blank" rel="noopener" title="math.Transform on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub struct math.Transform { x_axis: Vec3, y_axis: Vec3, z_axis: Vec3, translation: Vec3 }
```

A 32-bit affine 3D transform (48 bytes, `@repr(C)`). Defaults to identity.

<div class="ref-members" id="of-math-Transform">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-Transform-from_axis_angle" data-of="math.Transform"><a class="ref-name" href="#math-Transform-from_axis_angle">math.Transform.from_axis_angle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L56" target="_blank" rel="noopener" title="math.Transform.from_axis_angle on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.from_axis_angle(axis: Vec3, angle: f32) -> Transform
```

<div class="ref-item" id="math-Transform-from_cols" data-of="math.Transform"><a class="ref-name" href="#math-Transform-from_cols">math.Transform.from_cols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L26" target="_blank" rel="noopener" title="math.Transform.from_cols on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.from_cols(x_axis: Vec3, y_axis: Vec3, z_axis: Vec3, translation: Vec3) -> Transform
```

<div class="ref-item" id="math-Transform-from_mat3_translation" data-of="math.Transform"><a class="ref-name" href="#math-Transform-from_mat3_translation">math.Transform.from_mat3_translation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L31" target="_blank" rel="noopener" title="math.Transform.from_mat3_translation on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.from_mat3_translation(matrix3: Mat3, translation: Vec3) -> Transform
```

<div class="ref-item" id="math-Transform-from_quat" data-of="math.Transform"><a class="ref-name" href="#math-Transform-from_quat">math.Transform.from_quat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L51" target="_blank" rel="noopener" title="math.Transform.from_quat on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.from_quat(rotation: Quat) -> Transform
```

<div class="ref-item" id="math-Transform-from_rotation_translation" data-of="math.Transform"><a class="ref-name" href="#math-Transform-from_rotation_translation">math.Transform.from_rotation_translation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L76" target="_blank" rel="noopener" title="math.Transform.from_rotation_translation on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.from_rotation_translation(rotation: Quat, translation: Vec3) -> Transform
```

<div class="ref-item" id="math-Transform-from_rotation_x" data-of="math.Transform"><a class="ref-name" href="#math-Transform-from_rotation_x">math.Transform.from_rotation_x</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L61" target="_blank" rel="noopener" title="math.Transform.from_rotation_x on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.from_rotation_x(angle: f32) -> Transform
```

<div class="ref-item" id="math-Transform-from_rotation_y" data-of="math.Transform"><a class="ref-name" href="#math-Transform-from_rotation_y">math.Transform.from_rotation_y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L66" target="_blank" rel="noopener" title="math.Transform.from_rotation_y on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.from_rotation_y(angle: f32) -> Transform
```

<div class="ref-item" id="math-Transform-from_rotation_z" data-of="math.Transform"><a class="ref-name" href="#math-Transform-from_rotation_z">math.Transform.from_rotation_z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L71" target="_blank" rel="noopener" title="math.Transform.from_rotation_z on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.from_rotation_z(angle: f32) -> Transform
```

<div class="ref-item" id="math-Transform-from_scale" data-of="math.Transform"><a class="ref-name" href="#math-Transform-from_scale">math.Transform.from_scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L41" target="_blank" rel="noopener" title="math.Transform.from_scale on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.from_scale(scale: Vec3) -> Transform
```

<div class="ref-item" id="math-Transform-from_scale_rotation_translation" data-of="math.Transform"><a class="ref-name" href="#math-Transform-from_scale_rotation_translation">math.Transform.from_scale_rotation_translation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L82" target="_blank" rel="noopener" title="math.Transform.from_scale_rotation_translation on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.from_scale_rotation_translation(scale: Vec3, rotation: Quat, translation: Vec3) -> Transform
```

Builds an affine TRS transform applying `scale` first, then `rotation`, then `translation`.

<div class="ref-item" id="math-Transform-from_translation" data-of="math.Transform"><a class="ref-name" href="#math-Transform-from_translation">math.Transform.from_translation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L36" target="_blank" rel="noopener" title="math.Transform.from_translation on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.from_translation(translation: Vec3) -> Transform
```

<div class="ref-item" id="math-Transform-inverse" data-of="math.Transform"><a class="ref-name" href="#math-Transform-inverse">math.Transform.inverse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L177" target="_blank" rel="noopener" title="math.Transform.inverse on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.inverse(t: Transform) -> Transform
```

Returns the inverse transform, or `Transform.IDENTITY` when singular or non-finite.

<div class="ref-item" id="math-Transform-is_finite" data-of="math.Transform"><a class="ref-name" href="#math-Transform-is_finite">math.Transform.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L99" target="_blank" rel="noopener" title="math.Transform.is_finite on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.is_finite(t: Transform) -> bool
```

<div class="ref-item" id="math-Transform-matrix3" data-of="math.Transform"><a class="ref-name" href="#math-Transform-matrix3">math.Transform.matrix3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L93" target="_blank" rel="noopener" title="math.Transform.matrix3 on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.matrix3(t: Transform) -> Mat3
```

<div class="ref-item" id="math-Transform-mul" data-of="math.Transform"><a class="ref-name" href="#math-Transform-mul">math.Transform.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L123" target="_blank" rel="noopener" title="math.Transform.mul on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.mul(parent: Transform, child: Transform) -> Transform
```

Composes `parent` after `child` (`child` is applied first).

<div class="ref-item" id="math-Transform-to_mat4" data-of="math.Transform"><a class="ref-name" href="#math-Transform-to_mat4">math.Transform.to_mat4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L96" target="_blank" rel="noopener" title="math.Transform.to_mat4 on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.to_mat4(t: Transform) -> Mat4
```

<div class="ref-item" id="math-Transform-transform_point3" data-of="math.Transform"><a class="ref-name" href="#math-Transform-transform_point3">math.Transform.transform_point3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L111" target="_blank" rel="noopener" title="math.Transform.transform_point3 on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.transform_point3(t: Transform, p: Vec3) -> Vec3
```

Transforms a 3D point (linear part plus translation).

<div class="ref-item" id="math-Transform-transform_vector3" data-of="math.Transform"><a class="ref-name" href="#math-Transform-transform_vector3">math.Transform.transform_vector3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L105" target="_blank" rel="noopener" title="math.Transform.transform_vector3 on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.transform_vector3(t: Transform, v: Vec3) -> Vec3
```

Transforms a 3D direction vector using the linear part only (ignores translation).

<div class="ref-item" id="math-Transform-try_inverse" data-of="math.Transform"><a class="ref-name" href="#math-Transform-try_inverse">math.Transform.try_inverse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L163" target="_blank" rel="noopener" title="math.Transform.try_inverse on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub fn math.Transform.try_inverse(t: Transform) -> Option<Transform>
```

Returns the inverse transform, or `.None` if singular, non-finite, or its inverse overflows.

</div>

<div class="ref-item" id="math-Vec2"><a class="ref-name" href="#math-Vec2">math.Vec2</a><a class="ref-of" href="#of-math-Vec2">26 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L21" target="_blank" rel="noopener" title="math.Vec2 on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub struct math.Vec2 { x: f32, y: f32 }
```

A 32-bit 2D vector (8 bytes, `@repr(C)`).

<div class="ref-members" id="of-math-Vec2">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-Vec2-abs" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-abs">math.Vec2.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L116" target="_blank" rel="noopener" title="math.Vec2.abs on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.abs(a: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-add" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-add">math.Vec2.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L43" target="_blank" rel="noopener" title="math.Vec2.add on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.add(a: Vec2, b: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-ceil" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-ceil">math.Vec2.ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L135" target="_blank" rel="noopener" title="math.Vec2.ceil on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.ceil(a: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-clamp" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-clamp">math.Vec2.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L129" target="_blank" rel="noopener" title="math.Vec2.clamp on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.clamp(a: Vec2, lo: Vec2, hi: Vec2) -> Vec2
```

Component-wise clamp assuming `lo <= hi`. Evaluates `a.max(lo).min(hi)`, so a NaN component
in `a` returns `lo` for `lo <= hi` (`-0.0` when `lo` is `+0.0` and `hi` is `-0.0`).

<div class="ref-item" id="math-Vec2-distance" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-distance">math.Vec2.distance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L86" target="_blank" rel="noopener" title="math.Vec2.distance on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.distance(a: Vec2, b: Vec2) -> f32
```

<div class="ref-item" id="math-Vec2-distance_sq" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-distance_sq">math.Vec2.distance_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L83" target="_blank" rel="noopener" title="math.Vec2.distance_sq on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.distance_sq(a: Vec2, b: Vec2) -> f32
```

<div class="ref-item" id="math-Vec2-div" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-div">math.Vec2.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L54" target="_blank" rel="noopener" title="math.Vec2.div on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.div(a: Vec2, b: Vec2) -> Vec2
```

Component-wise divide.

<div class="ref-item" id="math-Vec2-dot" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-dot">math.Vec2.dot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L65" target="_blank" rel="noopener" title="math.Vec2.dot on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.dot(a: Vec2, b: Vec2) -> f32
```

Dot product computed in `f64` so finite `f32` products are exact before summing,
avoiding intermediate overflow (including `NaN` on cancellation) and underflow.

<div class="ref-item" id="math-Vec2-extend" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-extend">math.Vec2.extend</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L40" target="_blank" rel="noopener" title="math.Vec2.extend on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.extend(a: Vec2, z: f32) -> Vec3
```

<div class="ref-item" id="math-Vec2-floor" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-floor">math.Vec2.floor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L132" target="_blank" rel="noopener" title="math.Vec2.floor on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.floor(a: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-fract" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-fract">math.Vec2.fract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L142" target="_blank" rel="noopener" title="math.Vec2.fract on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.fract(a: Vec2) -> Vec2
```

Component-wise fractional part `x - trunc(x)`, matching `std.f32.fract` (e.g. `-2.75 -> -0.75`).

<div class="ref-item" id="math-Vec2-is_finite" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-is_finite">math.Vec2.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L89" target="_blank" rel="noopener" title="math.Vec2.is_finite on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.is_finite(a: Vec2) -> bool
```

<div class="ref-item" id="math-Vec2-length" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-length">math.Vec2.length</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L76" target="_blank" rel="noopener" title="math.Vec2.length on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.length(a: Vec2) -> f32
```

Euclidean length computed in `f64` so intermediate `f32` squaring does not overflow or
underflow when the rounded result fits in `f32`. `NaN` dominates `+inf`/`-inf`, and
all-zero yields `+0.0`.

<div class="ref-item" id="math-Vec2-length_sq" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-length_sq">math.Vec2.length_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L70" target="_blank" rel="noopener" title="math.Vec2.length_sq on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.length_sq(a: Vec2) -> f32
```

<div class="ref-item" id="math-Vec2-lerp" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-lerp">math.Vec2.lerp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L111" target="_blank" rel="noopener" title="math.Vec2.lerp on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.lerp(a: Vec2, b: Vec2, t: f32) -> Vec2
```

Component-wise linear interpolation between `a` (`t = 0`) and `b` (`t = 1`) via
`std.f32.lerp`, extrapolating outside `[0, 1]`.

<div class="ref-item" id="math-Vec2-max" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-max">math.Vec2.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L124" target="_blank" rel="noopener" title="math.Vec2.max on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.max(a: Vec2, b: Vec2) -> Vec2
```

Component-wise IEEE-754 `maximumNumber` (returns the non-NaN operand; prefers `+0.0`).

<div class="ref-item" id="math-Vec2-min" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-min">math.Vec2.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L120" target="_blank" rel="noopener" title="math.Vec2.min on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.min(a: Vec2, b: Vec2) -> Vec2
```

Component-wise IEEE-754 `minimumNumber` (returns the non-NaN operand; prefers `-0.0`).

<div class="ref-item" id="math-Vec2-mul" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-mul">math.Vec2.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L50" target="_blank" rel="noopener" title="math.Vec2.mul on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.mul(a: Vec2, b: Vec2) -> Vec2
```

Component-wise multiply. Use `scale` for scalar multiplication.

<div class="ref-item" id="math-Vec2-neg" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-neg">math.Vec2.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L60" target="_blank" rel="noopener" title="math.Vec2.neg on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.neg(a: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-new" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-new">math.Vec2.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L34" target="_blank" rel="noopener" title="math.Vec2.new on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.new(x: f32, y: f32) -> Vec2
```

<div class="ref-item" id="math-Vec2-normalize_or_zero" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-normalize_or_zero">math.Vec2.normalize_or_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L106" target="_blank" rel="noopener" title="math.Vec2.normalize_or_zero on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.normalize_or_zero(a: Vec2) -> Vec2
```

Normalizes `a`, returning `Vec2.ZERO` when `a` is zero or contains any non-finite component.

<div class="ref-item" id="math-Vec2-round" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-round">math.Vec2.round</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L138" target="_blank" rel="noopener" title="math.Vec2.round on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.round(a: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-scale" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-scale">math.Vec2.scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L57" target="_blank" rel="noopener" title="math.Vec2.scale on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.scale(a: Vec2, s: f32) -> Vec2
```

<div class="ref-item" id="math-Vec2-splat" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-splat">math.Vec2.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L37" target="_blank" rel="noopener" title="math.Vec2.splat on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.splat(v: f32) -> Vec2
```

<div class="ref-item" id="math-Vec2-sub" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-sub">math.Vec2.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L46" target="_blank" rel="noopener" title="math.Vec2.sub on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.sub(a: Vec2, b: Vec2) -> Vec2
```

<div class="ref-item" id="math-Vec2-try_normalize" data-of="math.Vec2"><a class="ref-name" href="#math-Vec2-try_normalize">math.Vec2.try_normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L94" target="_blank" rel="noopener" title="math.Vec2.try_normalize on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec2.try_normalize(a: Vec2) -> Option<Vec2>
```

Normalizes via max-component scaling so extreme finite magnitudes do not overflow
or underflow. Returns `.None` for zero or any non-finite component (including mixed NaNs).

</div>

<div class="ref-item" id="math-Vec3"><a class="ref-name" href="#math-Vec3">math.Vec3</a><a class="ref-of" href="#of-math-Vec3">28 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L147" target="_blank" rel="noopener" title="math.Vec3 on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub struct math.Vec3 { x: f32, y: f32, z: f32 }
```

A 32-bit 3D vector (12 bytes, tightly packed `@repr(C)`).

<div class="ref-members" id="of-math-Vec3">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-Vec3-abs" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-abs">math.Vec3.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L306" target="_blank" rel="noopener" title="math.Vec3.abs on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.abs(a: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-add" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-add">math.Vec3.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L175" target="_blank" rel="noopener" title="math.Vec3.add on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.add(a: Vec3, b: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-ceil" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-ceil">math.Vec3.ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L331" target="_blank" rel="noopener" title="math.Vec3.ceil on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.ceil(a: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-clamp" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-clamp">math.Vec3.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L323" target="_blank" rel="noopener" title="math.Vec3.clamp on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.clamp(a: Vec3, lo: Vec3, hi: Vec3) -> Vec3
```

Component-wise clamp assuming `lo <= hi`. Evaluates `a.max(lo).min(hi)`, so a NaN component
in `a` returns `lo` for `lo <= hi` (`-0.0` when `lo` is `+0.0` and `hi` is `-0.0`).

<div class="ref-item" id="math-Vec3-cross" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-cross">math.Vec3.cross</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L207" target="_blank" rel="noopener" title="math.Vec3.cross on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.cross(a: Vec3, b: Vec3) -> Vec3
```

Right-handed cross product (`Vec3.X.cross(Vec3.Y) == Vec3.Z`).
Evaluates products in `f64` so finite `f32` pairs are exact before subtraction,
preserving orientation and avoiding intermediate overflow or underflow.

<div class="ref-item" id="math-Vec3-distance" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-distance">math.Vec3.distance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L268" target="_blank" rel="noopener" title="math.Vec3.distance on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.distance(a: Vec3, b: Vec3) -> f32
```

<div class="ref-item" id="math-Vec3-distance_sq" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-distance_sq">math.Vec3.distance_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L265" target="_blank" rel="noopener" title="math.Vec3.distance_sq on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.distance_sq(a: Vec3, b: Vec3) -> f32
```

<div class="ref-item" id="math-Vec3-div" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-div">math.Vec3.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L186" target="_blank" rel="noopener" title="math.Vec3.div on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.div(a: Vec3, b: Vec3) -> Vec3
```

Component-wise divide.

<div class="ref-item" id="math-Vec3-dot" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-dot">math.Vec3.dot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L197" target="_blank" rel="noopener" title="math.Vec3.dot on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.dot(a: Vec3, b: Vec3) -> f32
```

Dot product computed in `f64` (left-to-right) so finite `f32` products are exact before
summing, avoiding intermediate overflow (including `NaN` on cancellation) and underflow.

<div class="ref-item" id="math-Vec3-extend" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-extend">math.Vec3.extend</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L169" target="_blank" rel="noopener" title="math.Vec3.extend on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.extend(a: Vec3, w: f32) -> Vec4
```

<div class="ref-item" id="math-Vec3-floor" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-floor">math.Vec3.floor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L326" target="_blank" rel="noopener" title="math.Vec3.floor on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.floor(a: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-fract" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-fract">math.Vec3.fract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L342" target="_blank" rel="noopener" title="math.Vec3.fract on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.fract(a: Vec3) -> Vec3
```

Component-wise fractional part `x - trunc(x)`, matching `std.f32.fract` (e.g. `-2.75 -> -0.75`).

<div class="ref-item" id="math-Vec3-is_finite" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-is_finite">math.Vec3.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L271" target="_blank" rel="noopener" title="math.Vec3.is_finite on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.is_finite(a: Vec3) -> bool
```

<div class="ref-item" id="math-Vec3-length" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-length">math.Vec3.length</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L250" target="_blank" rel="noopener" title="math.Vec3.length on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.length(a: Vec3) -> f32
```

Euclidean length computed in `f64` so intermediate `f32` squaring does not overflow or
underflow when the rounded result fits in `f32`. Rounds the `f32` overflow boundary
(`2^128 - 2^103`) exactly so finite inputs return `+inf` if and only if the exact rounded
result overflows; away from that boundary, `f64` intermediate rounding is not guaranteed
single-rounded. `NaN` dominates `+inf`/`-inf`, and all-zero yields `+0.0`.

<div class="ref-item" id="math-Vec3-length_sq" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-length_sq">math.Vec3.length_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L222" target="_blank" rel="noopener" title="math.Vec3.length_sq on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.length_sq(a: Vec3) -> f32
```

<div class="ref-item" id="math-Vec3-lerp" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-lerp">math.Vec3.lerp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L297" target="_blank" rel="noopener" title="math.Vec3.lerp on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.lerp(a: Vec3, b: Vec3, t: f32) -> Vec3
```

Component-wise linear interpolation between `a` (`t = 0`) and `b` (`t = 1`) via
`std.f32.lerp`, extrapolating outside `[0, 1]`.

<div class="ref-item" id="math-Vec3-max" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-max">math.Vec3.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L316" target="_blank" rel="noopener" title="math.Vec3.max on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.max(a: Vec3, b: Vec3) -> Vec3
```

Component-wise IEEE-754 `maximumNumber` (returns the non-NaN operand; prefers `+0.0`).

<div class="ref-item" id="math-Vec3-min" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-min">math.Vec3.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L310" target="_blank" rel="noopener" title="math.Vec3.min on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.min(a: Vec3, b: Vec3) -> Vec3
```

Component-wise IEEE-754 `minimumNumber` (returns the non-NaN operand; prefers `-0.0`).

<div class="ref-item" id="math-Vec3-mul" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-mul">math.Vec3.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L182" target="_blank" rel="noopener" title="math.Vec3.mul on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.mul(a: Vec3, b: Vec3) -> Vec3
```

Component-wise multiply. Use `scale` for scalar multiplication.

<div class="ref-item" id="math-Vec3-neg" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-neg">math.Vec3.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L192" target="_blank" rel="noopener" title="math.Vec3.neg on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.neg(a: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-new" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-new">math.Vec3.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L163" target="_blank" rel="noopener" title="math.Vec3.new on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.new(x: f32, y: f32, z: f32) -> Vec3
```

<div class="ref-item" id="math-Vec3-normalize_or_zero" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-normalize_or_zero">math.Vec3.normalize_or_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L292" target="_blank" rel="noopener" title="math.Vec3.normalize_or_zero on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.normalize_or_zero(a: Vec3) -> Vec3
```

Normalizes `a`, returning `Vec3.ZERO` when `a` is zero or contains any non-finite component.

<div class="ref-item" id="math-Vec3-round" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-round">math.Vec3.round</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L336" target="_blank" rel="noopener" title="math.Vec3.round on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.round(a: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-scale" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-scale">math.Vec3.scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L189" target="_blank" rel="noopener" title="math.Vec3.scale on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.scale(a: Vec3, s: f32) -> Vec3
```

<div class="ref-item" id="math-Vec3-splat" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-splat">math.Vec3.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L166" target="_blank" rel="noopener" title="math.Vec3.splat on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.splat(v: f32) -> Vec3
```

<div class="ref-item" id="math-Vec3-sub" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-sub">math.Vec3.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L178" target="_blank" rel="noopener" title="math.Vec3.sub on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.sub(a: Vec3, b: Vec3) -> Vec3
```

<div class="ref-item" id="math-Vec3-truncate" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-truncate">math.Vec3.truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L172" target="_blank" rel="noopener" title="math.Vec3.truncate on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.truncate(a: Vec3) -> Vec2
```

<div class="ref-item" id="math-Vec3-try_normalize" data-of="math.Vec3"><a class="ref-name" href="#math-Vec3-try_normalize">math.Vec3.try_normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L278" target="_blank" rel="noopener" title="math.Vec3.try_normalize on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec3.try_normalize(a: Vec3) -> Option<Vec3>
```

Normalizes via max-component scaling so extreme finite magnitudes do not overflow
or underflow. Returns `.None` for zero or any non-finite component (including mixed NaNs).

</div>

<div class="ref-item" id="math-Vec4"><a class="ref-name" href="#math-Vec4">math.Vec4</a><a class="ref-of" href="#of-math-Vec4">26 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L349" target="_blank" rel="noopener" title="math.Vec4 on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub struct math.Vec4 { x: f32, y: f32, z: f32, w: f32 }
```

A 32-bit 4D vector (16 bytes, `@repr(C)`).

<div class="ref-members" id="of-math-Vec4">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="math-Vec4-abs" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-abs">math.Vec4.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L487" target="_blank" rel="noopener" title="math.Vec4.abs on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.abs(a: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-add" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-add">math.Vec4.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L377" target="_blank" rel="noopener" title="math.Vec4.add on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.add(a: Vec4, b: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-ceil" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-ceil">math.Vec4.ceil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L529" target="_blank" rel="noopener" title="math.Vec4.ceil on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.ceil(a: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-clamp" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-clamp">math.Vec4.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L516" target="_blank" rel="noopener" title="math.Vec4.clamp on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.clamp(a: Vec4, lo: Vec4, hi: Vec4) -> Vec4
```

Component-wise clamp assuming `lo <= hi`. Evaluates `a.max(lo).min(hi)`, so a NaN component
in `a` returns `lo` for `lo <= hi` (`-0.0` when `lo` is `+0.0` and `hi` is `-0.0`).

<div class="ref-item" id="math-Vec4-distance" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-distance">math.Vec4.distance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L445" target="_blank" rel="noopener" title="math.Vec4.distance on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.distance(a: Vec4, b: Vec4) -> f32
```

<div class="ref-item" id="math-Vec4-distance_sq" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-distance_sq">math.Vec4.distance_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L442" target="_blank" rel="noopener" title="math.Vec4.distance_sq on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.distance_sq(a: Vec4, b: Vec4) -> f32
```

<div class="ref-item" id="math-Vec4-div" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-div">math.Vec4.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L394" target="_blank" rel="noopener" title="math.Vec4.div on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.div(a: Vec4, b: Vec4) -> Vec4
```

Component-wise divide.

<div class="ref-item" id="math-Vec4-dot" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-dot">math.Vec4.dot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L409" target="_blank" rel="noopener" title="math.Vec4.dot on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.dot(a: Vec4, b: Vec4) -> f32
```

Dot product computed in `f64` (left-to-right) so finite `f32` products are exact before
summing, avoiding intermediate overflow (including `NaN` on cancellation) and underflow.

<div class="ref-item" id="math-Vec4-floor" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-floor">math.Vec4.floor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L519" target="_blank" rel="noopener" title="math.Vec4.floor on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.floor(a: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-fract" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-fract">math.Vec4.fract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L550" target="_blank" rel="noopener" title="math.Vec4.fract on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.fract(a: Vec4) -> Vec4
```

Component-wise fractional part `x - trunc(x)`, matching `std.f32.fract` (e.g. `-2.75 -> -0.75`).

<div class="ref-item" id="math-Vec4-is_finite" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-is_finite">math.Vec4.is_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L448" target="_blank" rel="noopener" title="math.Vec4.is_finite on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.is_finite(a: Vec4) -> bool
```

<div class="ref-item" id="math-Vec4-length" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-length">math.Vec4.length</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L425" target="_blank" rel="noopener" title="math.Vec4.length on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.length(a: Vec4) -> f32
```

Euclidean length computed in `f64` so intermediate `f32` squaring does not overflow or
underflow when the rounded result fits in `f32`. Rounds the `f32` overflow boundary
(`2^128 - 2^103`) exactly so finite inputs return `+inf` if and only if the exact rounded
result overflows; away from that boundary, `f64` intermediate rounding is not guaranteed
single-rounded. `NaN` dominates `+inf`/`-inf`, and all-zero yields `+0.0`.

<div class="ref-item" id="math-Vec4-length_sq" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-length_sq">math.Vec4.length_sq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L417" target="_blank" rel="noopener" title="math.Vec4.length_sq on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.length_sq(a: Vec4) -> f32
```

<div class="ref-item" id="math-Vec4-lerp" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-lerp">math.Vec4.lerp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L477" target="_blank" rel="noopener" title="math.Vec4.lerp on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.lerp(a: Vec4, b: Vec4, t: f32) -> Vec4
```

Component-wise linear interpolation between `a` (`t = 0`) and `b` (`t = 1`) via
`std.f32.lerp`, extrapolating outside `[0, 1]`.

<div class="ref-item" id="math-Vec4-max" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-max">math.Vec4.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L504" target="_blank" rel="noopener" title="math.Vec4.max on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.max(a: Vec4, b: Vec4) -> Vec4
```

Component-wise IEEE-754 `maximumNumber` (returns the non-NaN operand; prefers `+0.0`).

<div class="ref-item" id="math-Vec4-min" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-min">math.Vec4.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L493" target="_blank" rel="noopener" title="math.Vec4.min on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.min(a: Vec4, b: Vec4) -> Vec4
```

Component-wise IEEE-754 `minimumNumber` (returns the non-NaN operand; prefers `-0.0`).

<div class="ref-item" id="math-Vec4-mul" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-mul">math.Vec4.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L388" target="_blank" rel="noopener" title="math.Vec4.mul on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.mul(a: Vec4, b: Vec4) -> Vec4
```

Component-wise multiply. Use `scale` for scalar multiplication.

<div class="ref-item" id="math-Vec4-neg" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-neg">math.Vec4.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L404" target="_blank" rel="noopener" title="math.Vec4.neg on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.neg(a: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-new" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-new">math.Vec4.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L368" target="_blank" rel="noopener" title="math.Vec4.new on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.new(x: f32, y: f32, z: f32, w: f32) -> Vec4
```

<div class="ref-item" id="math-Vec4-normalize_or_zero" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-normalize_or_zero">math.Vec4.normalize_or_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L472" target="_blank" rel="noopener" title="math.Vec4.normalize_or_zero on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.normalize_or_zero(a: Vec4) -> Vec4
```

Normalizes `a`, returning `Vec4.ZERO` when `a` is zero or contains any non-finite component.

<div class="ref-item" id="math-Vec4-round" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-round">math.Vec4.round</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L539" target="_blank" rel="noopener" title="math.Vec4.round on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.round(a: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-scale" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-scale">math.Vec4.scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L399" target="_blank" rel="noopener" title="math.Vec4.scale on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.scale(a: Vec4, s: f32) -> Vec4
```

<div class="ref-item" id="math-Vec4-splat" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-splat">math.Vec4.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L371" target="_blank" rel="noopener" title="math.Vec4.splat on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.splat(v: f32) -> Vec4
```

<div class="ref-item" id="math-Vec4-sub" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-sub">math.Vec4.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L382" target="_blank" rel="noopener" title="math.Vec4.sub on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.sub(a: Vec4, b: Vec4) -> Vec4
```

<div class="ref-item" id="math-Vec4-truncate" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-truncate">math.Vec4.truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L374" target="_blank" rel="noopener" title="math.Vec4.truncate on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.truncate(a: Vec4) -> Vec3
```

<div class="ref-item" id="math-Vec4-try_normalize" data-of="math.Vec4"><a class="ref-name" href="#math-Vec4-try_normalize">math.Vec4.try_normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L455" target="_blank" rel="noopener" title="math.Vec4.try_normalize on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub fn math.Vec4.try_normalize(a: Vec4) -> Option<Vec4>
```

Normalizes via max-component scaling so extreme finite magnitudes do not overflow
or underflow. Returns `.None` for zero or any non-finite component (including mixed NaNs).

</div>


## Enums

<div class="ref-item" id="math-EulerRot"><a class="ref-name" href="#math-EulerRot">math.EulerRot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L38" target="_blank" rel="noopener" title="math.EulerRot on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub enum math.EulerRot { Zyx, Zxy, Yxz, Yzx, Xyz, Xzy }
```

Intrinsic Tait-Bryan Euler rotation order for `Quat.from_euler`.

For `EulerRot.Yxz`, `from_euler(order, a, b, c)` equals
`from_rotation_y(a).mul(from_rotation_x(b)).mul(from_rotation_z(c))`.

<div class="ref-item" id="math-tex-AccentKind"><a class="ref-name" href="#math-tex-AccentKind">math.tex.AccentKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L134" target="_blank" rel="noopener" title="math.tex.AccentKind on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.AccentKind { Hat, WideHat, Bar, Vec, Tilde, WideTilde, Dot, Ddot, Acute, Grave, Breve, Check, Ring, Underline, Overbrace, Underbrace }
```

Supported math accents, horizontal bar decorations, and horizontal braces.

<div class="ref-item" id="math-tex-AtomKind"><a class="ref-name" href="#math-tex-AtomKind">math.tex.AtomKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L74" target="_blank" rel="noopener" title="math.tex.AtomKind on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.AtomKind { Ord, Op, Bin, Rel, Open, Close, Punct, Inner }
```

TeX atom classification governing inter-atom spacing and unary/binary operator demotion.

<div class="ref-item" id="math-tex-DisplayMode"><a class="ref-name" href="#math-tex-DisplayMode">math.tex.DisplayMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L127" target="_blank" rel="noopener" title="math.tex.DisplayMode on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.DisplayMode { Inline, Display }
```

Whether a top-level expression is laid out inline (`$...$`) or in display mode (`$$...$$`).

<div class="ref-item" id="math-tex-Error"><a class="ref-name" href="#math-tex-Error">math.tex.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L441" target="_blank" rel="noopener" title="math.tex.Error on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.Error { Parse { error: ParseError }, Layout { error: LayoutError } }
```

Unified failure type returned by the `typeset*` convenience entry points.

<div class="ref-item" id="math-tex-FontErrorKind"><a class="ref-name" href="#math-tex-FontErrorKind">math.tex.FontErrorKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L402" target="_blank" rel="noopener" title="math.tex.FontErrorKind on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.FontErrorKind { Truncated, InvalidMagic, TooManyTables, MissingTable, OffsetOverflow, InvalidTable, UnsupportedVersion, InvalidUnitsPerEm, InvalidGlyphCount, InvalidCmap, InvalidCoverage, LimitExceeded }
```

Specific reason `parse_font` rejected an SFNT / OpenType `MATH` byte buffer.

<div class="ref-item" id="math-tex-LayoutErrorKind"><a class="ref-name" href="#math-tex-LayoutErrorKind">math.tex.LayoutErrorKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L426" target="_blank" rel="noopener" title="math.tex.LayoutErrorKind on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.LayoutErrorKind { InvalidFontSize, InvalidDocument, LimitExceeded, NonFinite }
```

Specific reason `layout` refused to produce a `MathBox`.

<div class="ref-item" id="math-tex-LimitMode"><a class="ref-name" href="#math-tex-LimitMode">math.tex.LimitMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L103" target="_blank" rel="noopener" title="math.tex.LimitMode on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.LimitMode { Auto, Limits, NoLimits }
```

Placement policy for scripts attached to an operator (`\limits`, `\nolimits`, or automatic).

<div class="ref-item" id="math-tex-MathAlphabet"><a class="ref-name" href="#math-tex-MathAlphabet">math.tex.MathAlphabet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L88" target="_blank" rel="noopener" title="math.tex.MathAlphabet on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.MathAlphabet { Default, Roman, Bold, Italic, Blackboard, Script, Fraktur, SansSerif, Monospace, BoldItalic }
```

Active identifier alphabet selected by math alphabet commands such as `\mathrm`, `\mathbf`,
`\mathit`, `\mathbb`, `\mathcal`, `\mathfrak`, `\mathsf`, `\mathtt`, `\boldsymbol`, or `\mathnormal`.

<div class="ref-item" id="math-tex-MathMetrics-Axis"><a class="ref-name" href="#math-tex-MathMetrics-Axis">math.tex.MathMetrics.Axis</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L186" target="_blank" rel="noopener" title="math.tex.MathMetrics.Axis on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub enum math.tex.MathMetrics.Axis { Vertical, Horizontal }
```

Stretch axis for OpenType `MATH` `MathVariants` lookups.

<div class="ref-item" id="math-tex-MathStyle"><a class="ref-name" href="#math-tex-MathStyle">math.tex.MathStyle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L111" target="_blank" rel="noopener" title="math.tex.MathStyle on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.MathStyle { Display, Text, Script, ScriptScript }
```

TeX math style tier (before applying the cramped flag).

<div class="ref-item" id="math-tex-MatrixKind"><a class="ref-name" href="#math-tex-MatrixKind">math.tex.MatrixKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L250" target="_blank" rel="noopener" title="math.tex.MatrixKind on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.MatrixKind { Plain, Paren, Bracket, Brace, SingleBar, DoubleBar, Small, Cases, Aligned, Gathered, Array, Substack }
```

Supported alignment, matrix, array, and stacked-row environments.

<div class="ref-item" id="math-tex-Node"><a class="ref-name" href="#math-tex-Node">math.tex.Node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L316" target="_blank" rel="noopener" title="math.tex.Node on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.Node { Empty, Glyph { codepoint: u32, kind: AtomKind, is_big_op: bool, limits: LimitMode }, Space { mu: i32 }, StyleSpace { display_mu: i32, other_mu: i32 }, Row { items: NodeRange }, Group { items: NodeRange, kind: AtomKind }, TextRun { span: TextSpan }, SetStyle { style: MathStyle }, Scripts { base: NodeId, sub: std.Option<NodeId>, sup: std.Option<NodeId>, limits: LimitMode }, Frac { num: NodeId, den: NodeId }, Binom { num: NodeId, den: NodeId }, ContinuedFrac { num: NodeId, den: NodeId, align: math.tex.Node.Alignment }, Stack { base: NodeId, annotation: NodeId, position: math.tex.Node.StackPosition, kind: std.Option<AtomKind> }, Negate { body: NodeId }, Sqrt { degree: std.Option<NodeId>, body: NodeId }, Delimited { left: u32, right: u32, body: NodeId }, Middle { codepoint: u32 }, SizedDelimiter { codepoint: u32, size: math.tex.Node.DelimiterSize, kind: AtomKind }, Accent { kind: AccentKind, body: NodeId }, ExtensibleArrow { direction: math.tex.Node.ArrowDirection, above: NodeId, below: std.Option<NodeId> }, Phantom { kind: math.tex.Node.PhantomKind, body: NodeId }, Boxed { body: NodeId }, Cancel { kind: math.tex.Node.CancelKind, body: NodeId }, Color { color: Color, body: NodeId }, SetColor { color: Color }, Matrix { kind: MatrixKind, rows: u32, cols: u32, cells: NodeRange, table: std.Option<u32> } }
```

Flat arena AST node (kept `<= 64` bytes and `Copy`, with no recursive heap boxing).

<div class="ref-item" id="math-tex-Node-Alignment"><a class="ref-name" href="#math-tex-Node-Alignment">math.tex.Node.Alignment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L155" target="_blank" rel="noopener" title="math.tex.Node.Alignment on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.Node.Alignment { Center, Left, Right }
```

Horizontal alignment for `Node.ContinuedFrac` numerators, starred matrices, and `array` columns.

<div class="ref-item" id="math-tex-Node-ArrowDirection"><a class="ref-name" href="#math-tex-Node-ArrowDirection">math.tex.Node.ArrowDirection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L170" target="_blank" rel="noopener" title="math.tex.Node.ArrowDirection on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.Node.ArrowDirection { Left, Right }
```

Direction of an extensible horizontal arrow in `Node.ExtensibleArrow`.

<div class="ref-item" id="math-tex-Node-CancelKind"><a class="ref-name" href="#math-tex-Node-CancelKind">math.tex.Node.CancelKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L188" target="_blank" rel="noopener" title="math.tex.Node.CancelKind on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.Node.CancelKind { Up, Down, Cross }
```

Diagonal stroke direction emitted by `Node.Cancel`.

- `Up`: `\cancel`: bottom-left to top-right.
- `Down`: `\bcancel`: top-left to bottom-right.
- `Cross`: `\xcancel`: both diagonals.

<div class="ref-item" id="math-tex-Node-ColumnEntry"><a class="ref-name" href="#math-tex-Node-ColumnEntry">math.tex.Node.ColumnEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L243" target="_blank" rel="noopener" title="math.tex.Node.ColumnEntry on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.Node.ColumnEntry { Column { align: Alignment }, Rule }
```

One entry in an `array` environment column format (`l`, `c`, `r`, or `|`).

<div class="ref-item" id="math-tex-Node-DelimiterSize"><a class="ref-name" href="#math-tex-Node-DelimiterSize">math.tex.Node.DelimiterSize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L208" target="_blank" rel="noopener" title="math.tex.Node.DelimiterSize on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.Node.DelimiterSize { Big, Large, Larger, Largest }
```

Explicit delimiter size tier selected by `\big`, `\Big`, `\bigg`, or `\Bigg`.

- `Big`: `\big` family (`1.2 * font_size`).
- `Large`: `\Big` family (`1.8 * font_size`).
- `Larger`: `\bigg` family (`2.4 * font_size`).
- `Largest`: `\Bigg` family (`3.0 * font_size`).

<div class="ref-item" id="math-tex-Node-DimensionUnit"><a class="ref-name" href="#math-tex-Node-DimensionUnit">math.tex.Node.DimensionUnit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L221" target="_blank" rel="noopener" title="math.tex.Node.DimensionUnit on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.Node.DimensionUnit { Point, BigPoint, Pica, Inch, Centimeter, Millimeter, Pixel, Em, Ex, MathUnit }
```

Unit for a parsed TeX length dimension.

<div class="ref-item" id="math-tex-Node-PhantomKind"><a class="ref-name" href="#math-tex-Node-PhantomKind">math.tex.Node.PhantomKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L177" target="_blank" rel="noopener" title="math.tex.Node.PhantomKind on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.Node.PhantomKind { Full, Horizontal, Vertical }
```

Which extents a `Node.Phantom` preserves while emitting no display primitives.

- `Full`: `\phantom`: preserves width, height, and depth.
- `Horizontal`: `\hphantom`: preserves width only.
- `Vertical`: `\vphantom`: preserves height and depth only.

<div class="ref-item" id="math-tex-Node-StackPosition"><a class="ref-name" href="#math-tex-Node-StackPosition">math.tex.Node.StackPosition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L163" target="_blank" rel="noopener" title="math.tex.Node.StackPosition on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.Node.StackPosition { Over, Under }
```

Vertical placement of an annotation relative to its base in `Node.Stack`.

<div class="ref-item" id="math-tex-ParseErrorKind"><a class="ref-name" href="#math-tex-ParseErrorKind">math.tex.ParseErrorKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L365" target="_blank" rel="noopener" title="math.tex.ParseErrorKind on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.ParseErrorKind { InputTooLarge, TooManyTokens, TooManyNodes, DepthExceeded, TooManyMatrixCells, InvalidUtf8, UnexpectedEof, UnexpectedToken, UnclosedGroup, UnmatchedRight, UnclosedLeft, InvalidDelimiter, DoubleScript, MissingArgument, UnknownCommand, UnknownEnvironment, MismatchedEnvironment, UnclosedEnvironment, UnexpectedAlignment, InvalidDimension, InvalidColumnFormat, InvalidColor, DuplicateTag, InvalidMacro, MacroLimitExceeded }
```

Specific reason `parse` rejected a LaTeX input.

<div class="ref-item" id="math-tex-PlacedItem"><a class="ref-name" href="#math-tex-PlacedItem">math.tex.PlacedItem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L451" target="_blank" rel="noopener" title="math.tex.PlacedItem on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.PlacedItem { Glyph { x: f32, y: f32, size: f32, codepoint: u32, glyph_id: u16 }, Rule { x: f32, y: f32, width: f32, height: f32 }, Line { x0: f32, y0: f32, x1: f32, y1: f32, thickness: f32 }, Text { x: f32, y: f32, size: f32, byte_off: u32, byte_len: u32 } }
```

One positioned display primitive inside a `MathBox` (baseline-relative y-up coordinates in pt).
For `Glyph` and `Text`, `(x, y)` is the pen baseline origin.
For `Rule`, `(x, y)` is the bottom-left corner, spanning `[x, x + width] x [y, y + height]`.
For `Line`, a stroked segment runs from `(x0, y0)` to `(x1, y1)` with stroke width `thickness`.

<div class="ref-item" id="math-tex-Tag-Style"><a class="ref-name" href="#math-tex-Tag-Style">math.tex.Tag.Style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L300" target="_blank" rel="noopener" title="math.tex.Tag.Style on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub enum math.tex.Tag.Style { Parenthesized, Bare }
```

Formatting style for an equation `Tag`.

- `Parenthesized`: `\tag{...}`: callers render the label wrapped in parentheses.
- `Bare`: `\tag*{...}`: callers render the label verbatim without added parentheses.

<div class="ref-item" id="math-tex-TokenKind"><a class="ref-name" href="#math-tex-TokenKind">math.tex.TokenKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/lexer.blood#L9" target="_blank" rel="noopener" title="math.tex.TokenKind on GitHub">pkg/math/tex/lexer.blood ↗</a></div>

```blood sig
pub enum math.tex.TokenKind { Eof, Char { codepoint: u32 }, Command { span: TextSpan }, LBrace, RBrace, LBracket, RBracket, Caret, Underscore, Amp, DoubleBackslash, Space { mu: i32 } }
```


## Functions

<div class="ref-item" id="math-closest_seg_seg"><a class="ref-name" href="#math-closest_seg_seg">math.closest_seg_seg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L277" target="_blank" rel="noopener" title="math.closest_seg_seg on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub fn math.closest_seg_seg(a0: Vec3, a1: Vec3, b0: Vec3, b1: Vec3) -> ClosestPoints
```

Computes the closest pair of points between closed, finite `f32` 3D segments
`[a0, a1]` and `[b0, b1]`.

Evaluates the linear system in `f64` (53-bit significand precision) using the
cross-product form (`|d1 x d2|^2`, `(n x d2) . r`) to avoid intermediate overflow and
underflow across finite `f32` scales and reduce cancellation relative to `f32`.
Arithmetic is not exact: when coordinate dynamic ranges exceed `2^53` relative to offset
separation (or when `d1 x d2` cancels beyond 53 bits), lower-order bits are lost in `f64`
subtraction and crossing or skew segments can collapse to a zero cross product and fall
back to endpoint clamping (starting from `s = 0.0`). If any input endpoint is non-finite,
returns `a0` and `b0` with `s = 0.0` and `t = 0.0`.

<div class="ref-item" id="math-tex-bytes_eq_str"><a class="ref-name" href="#math-tex-bytes_eq_str">math.tex.bytes_eq_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood#L17" target="_blank" rel="noopener" title="math.tex.bytes_eq_str on GitHub">pkg/math/tex/symbols.blood ↗</a></div>

```blood sig
pub fn math.tex.bytes_eq_str(data: [u8], lit: str) -> bool
```

<div class="ref-item" id="math-tex-classify_ascii"><a class="ref-name" href="#math-tex-classify_ascii">math.tex.classify_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood#L588" target="_blank" rel="noopener" title="math.tex.classify_ascii on GitHub">pkg/math/tex/symbols.blood ↗</a></div>

```blood sig
pub fn math.tex.classify_ascii(cp: u32) -> AtomKind
```

<div class="ref-item" id="math-tex-decode_utf8_at"><a class="ref-name" href="#math-tex-decode_utf8_at">math.tex.decode_utf8_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/lexer.blood#L51" target="_blank" rel="noopener" title="math.tex.decode_utf8_at on GitHub">pkg/math/tex/lexer.blood ↗</a></div>

```blood sig
pub fn math.tex.decode_utf8_at(data: [u8], at: u64, end: u64) -> DecodedScalar fails { ParseError }
```

<div class="ref-item" id="math-tex-expand_macros"><a class="ref-name" href="#math-tex-expand_macros">math.tex.expand_macros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/macros.blood#L501" target="_blank" rel="noopener" title="math.tex.expand_macros on GitHub">pkg/math/tex/macros.blood ↗</a></div>

```blood sig
pub fn math.tex.expand_macros(src: str, macros: [Macro], limits: Limits = Limits {}) -> str fails { ParseError }
```

Expands caller-supplied `macros` and inline `\newcommand`/`\renewcommand` definitions in `src`
under `limits.clamped()`.

At most 256 caller-supplied entries (including duplicates, which follow last-wins order within
the cap) and 256 stored definitions are allowed, and total `name` plus `body` bytes across all
caller-supplied entries (including duplicates) and inline definitions must not exceed 65,536
bytes. Caller-supplied validation or limit failures report `offset: 0`. Inline definitions take
effect globally from the point of definition for the remainder of the `expand_macros` call (not
scoped to `{...}` groups); `\def` and optional default macro arguments (`[n][default]`) are not
supported.

`%` line comments in math text, escaped bytes, and text-group commands (`\text`, `\textrm`,
unless shadowed by a macro) are copied verbatim without expanding macros inside them; `%`
comments separating macro arguments or `\newcommand`/`\renewcommand` components are skipped as
trivia. Across both substitution and expansion boundaries, a single space is inserted (and
charged against `max_expanded_bytes`) when appending an ASCII letter immediately after a control
word. Setting `max_macro_expansions` to `0` rejects both macro invocations and inline
definitions with `ParseErrorKind.MacroLimitExceeded` while leaving macro-free input intact;
positive values count invocations only. Setting `max_macro_depth` to `0` rejects any invocation.
Every returned `ParseError.offset` points into `src` (nested failures report the outermost `\`).

<div class="ref-item" id="math-tex-fallback_glyph_metrics"><a class="ref-name" href="#math-tex-fallback_glyph_metrics">math.tex.fallback_glyph_metrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L230" target="_blank" rel="noopener" title="math.tex.fallback_glyph_metrics on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub fn math.tex.fallback_glyph_metrics(codepoint: u32) -> GlyphMetrics
```

Maps a Unicode code point to a proportional fallback `GlyphMetrics` in em units.

<div class="ref-item" id="math-tex-layout"><a class="ref-name" href="#math-tex-layout">math.tex.layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/layout.blood#L48" target="_blank" rel="noopener" title="math.tex.layout on GitHub">pkg/math/tex/layout.blood ↗</a></div>

```blood sig
pub fn math.tex.layout<M: MathMetrics>(doc: MathDoc, options: LayoutOptions, metrics: M, limits: Limits = Limits {}) -> MathBox fails { LayoutError }
```

Lays out a parsed `MathDoc` into baseline-relative y-up display primitives using `metrics`.

<div class="ref-item" id="math-tex-layout_default"><a class="ref-name" href="#math-tex-layout_default">math.tex.layout_default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/math_tex.blood#L5" target="_blank" rel="noopener" title="math.tex.layout_default on GitHub">pkg/math/tex/math_tex.blood ↗</a></div>

```blood sig
pub fn math.tex.layout_default(doc: MathDoc, options: LayoutOptions, limits: Limits = Limits {}) -> MathBox fails { LayoutError }
```

Lays out a parsed `MathDoc` using deterministic `FallbackMetrics` (no font file required).

<div class="ref-item" id="math-tex-lex_next"><a class="ref-name" href="#math-tex-lex_next">math.tex.lex_next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/lexer.blood#L189" target="_blank" rel="noopener" title="math.tex.lex_next on GitHub">pkg/math/tex/lexer.blood ↗</a></div>

```blood sig
pub fn math.tex.lex_next(data: [u8], mut lex: Lexer) -> Token fails { ParseError }
```

<div class="ref-item" id="math-tex-lex_text_group"><a class="ref-name" href="#math-tex-lex_text_group">math.tex.lex_text_group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/lexer.blood#L244" target="_blank" rel="noopener" title="math.tex.lex_text_group on GitHub">pkg/math/tex/lexer.blood ↗</a></div>

```blood sig
pub fn math.tex.lex_text_group(data: [u8], mut lex: Lexer, mut out: str) -> TextSpan fails { ParseError }
```

<div class="ref-item" id="math-tex-lex_text_group_bounded"><a class="ref-name" href="#math-tex-lex_text_group_bounded">math.tex.lex_text_group_bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/lexer.blood#L248" target="_blank" rel="noopener" title="math.tex.lex_text_group_bounded on GitHub">pkg/math/tex/lexer.blood ↗</a></div>

```blood sig
pub fn math.tex.lex_text_group_bounded(data: [u8], mut lex: Lexer, mut out: str, base_depth: u64) -> TextSpan fails { ParseError }
```

<div class="ref-item" id="math-tex-lookup_delimiter_char"><a class="ref-name" href="#math-tex-lookup_delimiter_char">math.tex.lookup_delimiter_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood#L446" target="_blank" rel="noopener" title="math.tex.lookup_delimiter_char on GitHub">pkg/math/tex/symbols.blood ↗</a></div>

```blood sig
pub fn math.tex.lookup_delimiter_char(cp: u32) -> Option<u32>
```

<div class="ref-item" id="math-tex-lookup_delimiter_cmd"><a class="ref-name" href="#math-tex-lookup_delimiter_cmd">math.tex.lookup_delimiter_cmd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood#L441" target="_blank" rel="noopener" title="math.tex.lookup_delimiter_cmd on GitHub">pkg/math/tex/symbols.blood ↗</a></div>

```blood sig
pub fn math.tex.lookup_delimiter_cmd(name: [u8]) -> Option<u32>
```

<div class="ref-item" id="math-tex-lookup_operator"><a class="ref-name" href="#math-tex-lookup_operator">math.tex.lookup_operator</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood#L401" target="_blank" rel="noopener" title="math.tex.lookup_operator on GitHub">pkg/math/tex/symbols.blood ↗</a></div>

```blood sig
pub fn math.tex.lookup_operator(name: [u8]) -> Option<LimitMode>
```

<div class="ref-item" id="math-tex-lookup_operator_text"><a class="ref-name" href="#math-tex-lookup_operator_text">math.tex.lookup_operator_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood#L406" target="_blank" rel="noopener" title="math.tex.lookup_operator_text on GitHub">pkg/math/tex/symbols.blood ↗</a></div>

```blood sig
pub fn math.tex.lookup_operator_text(name: [u8]) -> Option<str>
```

<div class="ref-item" id="math-tex-lookup_space_cmd"><a class="ref-name" href="#math-tex-lookup_space_cmd">math.tex.lookup_space_cmd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood#L467" target="_blank" rel="noopener" title="math.tex.lookup_space_cmd on GitHub">pkg/math/tex/symbols.blood ↗</a></div>

```blood sig
pub fn math.tex.lookup_space_cmd(name: [u8]) -> Option<i32>
```

<div class="ref-item" id="math-tex-lookup_symbol"><a class="ref-name" href="#math-tex-lookup_symbol">math.tex.lookup_symbol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood#L396" target="_blank" rel="noopener" title="math.tex.lookup_symbol on GitHub">pkg/math/tex/symbols.blood ↗</a></div>

```blood sig
pub fn math.tex.lookup_symbol(name: [u8]) -> Option<SymbolEntry>
```

<div class="ref-item" id="math-tex-map_math_alnum"><a class="ref-name" href="#math-tex-map_math_alnum">math.tex.map_math_alnum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood#L545" target="_blank" rel="noopener" title="math.tex.map_math_alnum on GitHub">pkg/math/tex/symbols.blood ↗</a></div>

```blood sig
pub fn math.tex.map_math_alnum(cp: u32, alpha: MathAlphabet) -> u32
```

<div class="ref-item" id="math-tex-parse"><a class="ref-name" href="#math-tex-parse">math.tex.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/parser.blood#L1174" target="_blank" rel="noopener" title="math.tex.parse on GitHub">pkg/math/tex/parser.blood ↗</a></div>

```blood sig
pub fn math.tex.parse(src: str, limits: Limits = Limits {}) -> MathDoc fails { ParseError }
```

<div class="ref-item" id="math-tex-parse_bytes"><a class="ref-name" href="#math-tex-parse_bytes">math.tex.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/parser.blood#L1142" target="_blank" rel="noopener" title="math.tex.parse_bytes on GitHub">pkg/math/tex/parser.blood ↗</a></div>

```blood sig
pub fn math.tex.parse_bytes(data: [u8], limits: Limits = Limits {}) -> MathDoc fails { ParseError }
```

<div class="ref-item" id="math-tex-parse_font"><a class="ref-name" href="#math-tex-parse_font">math.tex.parse_font</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/sfnt.blood#L448" target="_blank" rel="noopener" title="math.tex.parse_font on GitHub">pkg/math/tex/sfnt.blood ↗</a></div>

```blood sig
pub fn math.tex.parse_font(data: [u8]) -> MathFont fails { FontError }
```

Parses an SFNT / OpenType font and extracts its `MATH` layout metrics.

<div class="ref-item" id="math-tex-span_eq_str"><a class="ref-name" href="#math-tex-span_eq_str">math.tex.span_eq_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood#L22" target="_blank" rel="noopener" title="math.tex.span_eq_str on GitHub">pkg/math/tex/symbols.blood ↗</a></div>

```blood sig
pub fn math.tex.span_eq_str(data: [u8], start: u64, len: u64, lit: str) -> bool
```

<div class="ref-item" id="math-tex-style_scale"><a class="ref-name" href="#math-tex-style_scale">math.tex.style_scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood#L176" target="_blank" rel="noopener" title="math.tex.style_scale on GitHub">pkg/math/tex/metrics.blood ↗</a></div>

```blood sig
pub fn math.tex.style_scale(style: MathStyle, c: MathConstants) -> f32
```

Returns the em scale factor for `style` using `c`.

<div class="ref-item" id="math-tex-tex_space_mu"><a class="ref-name" href="#math-tex-tex_space_mu">math.tex.tex_space_mu</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood#L625" target="_blank" rel="noopener" title="math.tex.tex_space_mu on GitHub">pkg/math/tex/symbols.blood ↗</a></div>

```blood sig
pub fn math.tex.tex_space_mu(left: AtomKind, right: AtomKind, is_script: bool) -> f32
```

<div class="ref-item" id="math-tex-typeset"><a class="ref-name" href="#math-tex-typeset">math.tex.typeset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/math_tex.blood#L16" target="_blank" rel="noopener" title="math.tex.typeset on GitHub">pkg/math/tex/math_tex.blood ↗</a></div>

```blood sig
pub fn math.tex.typeset(src: str, options: LayoutOptions, limits: Limits = Limits {}) -> MathBox fails { Error }
```

Parses and lays out `src` using deterministic `FallbackMetrics`.

<div class="ref-item" id="math-tex-typeset_font"><a class="ref-name" href="#math-tex-typeset_font">math.tex.typeset_font</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/math_tex.blood#L21" target="_blank" rel="noopener" title="math.tex.typeset_font on GitHub">pkg/math/tex/math_tex.blood ↗</a></div>

```blood sig
pub fn math.tex.typeset_font(src: str, options: LayoutOptions, font: MathFont, limits: Limits = Limits {}) -> MathBox fails { Error }
```

Parses and lays out `src` using a parsed OpenType `MATH` font.

<div class="ref-item" id="math-tex-typeset_with"><a class="ref-name" href="#math-tex-typeset_with">math.tex.typeset_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/math_tex.blood#L10" target="_blank" rel="noopener" title="math.tex.typeset_with on GitHub">pkg/math/tex/math_tex.blood ↗</a></div>

```blood sig
pub fn math.tex.typeset_with<M: MathMetrics>(src: str, options: LayoutOptions, metrics: M, limits: Limits = Limits {}) -> MathBox fails { Error }
```

Parses and lays out `src` using `metrics`.


## Constants

<div class="ref-item" id="math-Aabb-EMPTY"><a class="ref-name" href="#math-Aabb-EMPTY">math.Aabb.EMPTY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood#L43" target="_blank" rel="noopener" title="math.Aabb.EMPTY on GitHub">pkg/math/geom.blood ↗</a></div>

```blood sig
pub const math.Aabb.EMPTY: Aabb
```

<div class="ref-item" id="math-DMat3-IDENTITY"><a class="ref-name" href="#math-DMat3-IDENTITY">math.DMat3.IDENTITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L493" target="_blank" rel="noopener" title="math.DMat3.IDENTITY on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub const math.DMat3.IDENTITY: DMat3
```

<div class="ref-item" id="math-DMat3-ZERO"><a class="ref-name" href="#math-DMat3-ZERO">math.DMat3.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L487" target="_blank" rel="noopener" title="math.DMat3.ZERO on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub const math.DMat3.ZERO: DMat3
```

<div class="ref-item" id="math-DMat4-IDENTITY"><a class="ref-name" href="#math-DMat4-IDENTITY">math.DMat4.IDENTITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L665" target="_blank" rel="noopener" title="math.DMat4.IDENTITY on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub const math.DMat4.IDENTITY: DMat4
```

<div class="ref-item" id="math-DMat4-ZERO"><a class="ref-name" href="#math-DMat4-ZERO">math.DMat4.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood#L658" target="_blank" rel="noopener" title="math.DMat4.ZERO on GitHub">pkg/math/dmat.blood ↗</a></div>

```blood sig
pub const math.DMat4.ZERO: DMat4
```

<div class="ref-item" id="math-DQuat-IDENTITY"><a class="ref-name" href="#math-DQuat-IDENTITY">math.DQuat.IDENTITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L19" target="_blank" rel="noopener" title="math.DQuat.IDENTITY on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub const math.DQuat.IDENTITY: DQuat
```

<div class="ref-item" id="math-DQuat-ZERO"><a class="ref-name" href="#math-DQuat-ZERO">math.DQuat.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood#L18" target="_blank" rel="noopener" title="math.DQuat.ZERO on GitHub">pkg/math/dquat.blood ↗</a></div>

```blood sig
pub const math.DQuat.ZERO: DQuat
```

<div class="ref-item" id="math-DVec2-NEG_X"><a class="ref-name" href="#math-DVec2-NEG_X">math.DVec2.NEG_X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L19" target="_blank" rel="noopener" title="math.DVec2.NEG_X on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec2.NEG_X: DVec2
```

<div class="ref-item" id="math-DVec2-NEG_Y"><a class="ref-name" href="#math-DVec2-NEG_Y">math.DVec2.NEG_Y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L20" target="_blank" rel="noopener" title="math.DVec2.NEG_Y on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec2.NEG_Y: DVec2
```

<div class="ref-item" id="math-DVec2-ONE"><a class="ref-name" href="#math-DVec2-ONE">math.DVec2.ONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L16" target="_blank" rel="noopener" title="math.DVec2.ONE on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec2.ONE: DVec2
```

<div class="ref-item" id="math-DVec2-X"><a class="ref-name" href="#math-DVec2-X">math.DVec2.X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L17" target="_blank" rel="noopener" title="math.DVec2.X on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec2.X: DVec2
```

<div class="ref-item" id="math-DVec2-Y"><a class="ref-name" href="#math-DVec2-Y">math.DVec2.Y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L18" target="_blank" rel="noopener" title="math.DVec2.Y on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec2.Y: DVec2
```

<div class="ref-item" id="math-DVec2-ZERO"><a class="ref-name" href="#math-DVec2-ZERO">math.DVec2.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L15" target="_blank" rel="noopener" title="math.DVec2.ZERO on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec2.ZERO: DVec2
```

<div class="ref-item" id="math-DVec3-NEG_X"><a class="ref-name" href="#math-DVec3-NEG_X">math.DVec3.NEG_X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L162" target="_blank" rel="noopener" title="math.DVec3.NEG_X on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec3.NEG_X: DVec3
```

<div class="ref-item" id="math-DVec3-NEG_Y"><a class="ref-name" href="#math-DVec3-NEG_Y">math.DVec3.NEG_Y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L163" target="_blank" rel="noopener" title="math.DVec3.NEG_Y on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec3.NEG_Y: DVec3
```

<div class="ref-item" id="math-DVec3-NEG_Z"><a class="ref-name" href="#math-DVec3-NEG_Z">math.DVec3.NEG_Z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L164" target="_blank" rel="noopener" title="math.DVec3.NEG_Z on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec3.NEG_Z: DVec3
```

<div class="ref-item" id="math-DVec3-ONE"><a class="ref-name" href="#math-DVec3-ONE">math.DVec3.ONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L158" target="_blank" rel="noopener" title="math.DVec3.ONE on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec3.ONE: DVec3
```

<div class="ref-item" id="math-DVec3-X"><a class="ref-name" href="#math-DVec3-X">math.DVec3.X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L159" target="_blank" rel="noopener" title="math.DVec3.X on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec3.X: DVec3
```

<div class="ref-item" id="math-DVec3-Y"><a class="ref-name" href="#math-DVec3-Y">math.DVec3.Y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L160" target="_blank" rel="noopener" title="math.DVec3.Y on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec3.Y: DVec3
```

<div class="ref-item" id="math-DVec3-Z"><a class="ref-name" href="#math-DVec3-Z">math.DVec3.Z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L161" target="_blank" rel="noopener" title="math.DVec3.Z on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec3.Z: DVec3
```

<div class="ref-item" id="math-DVec3-ZERO"><a class="ref-name" href="#math-DVec3-ZERO">math.DVec3.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L157" target="_blank" rel="noopener" title="math.DVec3.ZERO on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec3.ZERO: DVec3
```

<div class="ref-item" id="math-DVec4-NEG_W"><a class="ref-name" href="#math-DVec4-NEG_W">math.DVec4.NEG_W</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L356" target="_blank" rel="noopener" title="math.DVec4.NEG_W on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec4.NEG_W: DVec4
```

<div class="ref-item" id="math-DVec4-NEG_X"><a class="ref-name" href="#math-DVec4-NEG_X">math.DVec4.NEG_X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L353" target="_blank" rel="noopener" title="math.DVec4.NEG_X on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec4.NEG_X: DVec4
```

<div class="ref-item" id="math-DVec4-NEG_Y"><a class="ref-name" href="#math-DVec4-NEG_Y">math.DVec4.NEG_Y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L354" target="_blank" rel="noopener" title="math.DVec4.NEG_Y on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec4.NEG_Y: DVec4
```

<div class="ref-item" id="math-DVec4-NEG_Z"><a class="ref-name" href="#math-DVec4-NEG_Z">math.DVec4.NEG_Z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L355" target="_blank" rel="noopener" title="math.DVec4.NEG_Z on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec4.NEG_Z: DVec4
```

<div class="ref-item" id="math-DVec4-ONE"><a class="ref-name" href="#math-DVec4-ONE">math.DVec4.ONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L348" target="_blank" rel="noopener" title="math.DVec4.ONE on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec4.ONE: DVec4
```

<div class="ref-item" id="math-DVec4-W"><a class="ref-name" href="#math-DVec4-W">math.DVec4.W</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L352" target="_blank" rel="noopener" title="math.DVec4.W on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec4.W: DVec4
```

<div class="ref-item" id="math-DVec4-X"><a class="ref-name" href="#math-DVec4-X">math.DVec4.X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L349" target="_blank" rel="noopener" title="math.DVec4.X on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec4.X: DVec4
```

<div class="ref-item" id="math-DVec4-Y"><a class="ref-name" href="#math-DVec4-Y">math.DVec4.Y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L350" target="_blank" rel="noopener" title="math.DVec4.Y on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec4.Y: DVec4
```

<div class="ref-item" id="math-DVec4-Z"><a class="ref-name" href="#math-DVec4-Z">math.DVec4.Z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L351" target="_blank" rel="noopener" title="math.DVec4.Z on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec4.Z: DVec4
```

<div class="ref-item" id="math-DVec4-ZERO"><a class="ref-name" href="#math-DVec4-ZERO">math.DVec4.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood#L347" target="_blank" rel="noopener" title="math.DVec4.ZERO on GitHub">pkg/math/dvec.blood ↗</a></div>

```blood sig
pub const math.DVec4.ZERO: DVec4
```

<div class="ref-item" id="math-Mat3-IDENTITY"><a class="ref-name" href="#math-Mat3-IDENTITY">math.Mat3.IDENTITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L147" target="_blank" rel="noopener" title="math.Mat3.IDENTITY on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub const math.Mat3.IDENTITY: Mat3
```

<div class="ref-item" id="math-Mat3-ZERO"><a class="ref-name" href="#math-Mat3-ZERO">math.Mat3.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L141" target="_blank" rel="noopener" title="math.Mat3.ZERO on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub const math.Mat3.ZERO: Mat3
```

<div class="ref-item" id="math-Mat4-IDENTITY"><a class="ref-name" href="#math-Mat4-IDENTITY">math.Mat4.IDENTITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L526" target="_blank" rel="noopener" title="math.Mat4.IDENTITY on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub const math.Mat4.IDENTITY: Mat4
```

<div class="ref-item" id="math-Mat4-ZERO"><a class="ref-name" href="#math-Mat4-ZERO">math.Mat4.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood#L519" target="_blank" rel="noopener" title="math.Mat4.ZERO on GitHub">pkg/math/mat.blood ↗</a></div>

```blood sig
pub const math.Mat4.ZERO: Mat4
```

<div class="ref-item" id="math-Quat-IDENTITY"><a class="ref-name" href="#math-Quat-IDENTITY">math.Quat.IDENTITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L51" target="_blank" rel="noopener" title="math.Quat.IDENTITY on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub const math.Quat.IDENTITY: Quat
```

<div class="ref-item" id="math-Quat-ZERO"><a class="ref-name" href="#math-Quat-ZERO">math.Quat.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood#L50" target="_blank" rel="noopener" title="math.Quat.ZERO on GitHub">pkg/math/quat.blood ↗</a></div>

```blood sig
pub const math.Quat.ZERO: Quat
```

<div class="ref-item" id="math-tex-LAYOUT_MAX_DEPTH"><a class="ref-name" href="#math-tex-LAYOUT_MAX_DEPTH">math.tex.LAYOUT_MAX_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L11" target="_blank" rel="noopener" title="math.tex.LAYOUT_MAX_DEPTH on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.LAYOUT_MAX_DEPTH: u64
```

<div class="ref-item" id="math-tex-MAX_ASSEMBLY_PARTS"><a class="ref-name" href="#math-tex-MAX_ASSEMBLY_PARTS">math.tex.MAX_ASSEMBLY_PARTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L22" target="_blank" rel="noopener" title="math.tex.MAX_ASSEMBLY_PARTS on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_ASSEMBLY_PARTS: u64
```

<div class="ref-item" id="math-tex-MAX_CMAP_RANGES"><a class="ref-name" href="#math-tex-MAX_CMAP_RANGES">math.tex.MAX_CMAP_RANGES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L24" target="_blank" rel="noopener" title="math.tex.MAX_CMAP_RANGES on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_CMAP_RANGES: u64
```

<div class="ref-item" id="math-tex-MAX_DEPTH"><a class="ref-name" href="#math-tex-MAX_DEPTH">math.tex.MAX_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L10" target="_blank" rel="noopener" title="math.tex.MAX_DEPTH on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_DEPTH: u64
```

<div class="ref-item" id="math-tex-MAX_EXPANDED_BYTES"><a class="ref-name" href="#math-tex-MAX_EXPANDED_BYTES">math.tex.MAX_EXPANDED_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L16" target="_blank" rel="noopener" title="math.tex.MAX_EXPANDED_BYTES on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_EXPANDED_BYTES: u64
```

<div class="ref-item" id="math-tex-MAX_EXTENDER_REPEATS"><a class="ref-name" href="#math-tex-MAX_EXTENDER_REPEATS">math.tex.MAX_EXTENDER_REPEATS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L23" target="_blank" rel="noopener" title="math.tex.MAX_EXTENDER_REPEATS on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_EXTENDER_REPEATS: u64
```

<div class="ref-item" id="math-tex-MAX_FONT_SIZE"><a class="ref-name" href="#math-tex-MAX_FONT_SIZE">math.tex.MAX_FONT_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L19" target="_blank" rel="noopener" title="math.tex.MAX_FONT_SIZE on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_FONT_SIZE: f32
```

<div class="ref-item" id="math-tex-MAX_GLYPH_VARIANTS"><a class="ref-name" href="#math-tex-MAX_GLYPH_VARIANTS">math.tex.MAX_GLYPH_VARIANTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L21" target="_blank" rel="noopener" title="math.tex.MAX_GLYPH_VARIANTS on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_GLYPH_VARIANTS: u64
```

Maximum discrete size variants permitted per glyph on both the vertical and horizontal axes.

<div class="ref-item" id="math-tex-MAX_INPUT_BYTES"><a class="ref-name" href="#math-tex-MAX_INPUT_BYTES">math.tex.MAX_INPUT_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L6" target="_blank" rel="noopener" title="math.tex.MAX_INPUT_BYTES on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_INPUT_BYTES: u64
```

<div class="ref-item" id="math-tex-MAX_ITEMS"><a class="ref-name" href="#math-tex-MAX_ITEMS">math.tex.MAX_ITEMS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L12" target="_blank" rel="noopener" title="math.tex.MAX_ITEMS on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_ITEMS: u64
```

<div class="ref-item" id="math-tex-MAX_LIST_CHILDREN"><a class="ref-name" href="#math-tex-MAX_LIST_CHILDREN">math.tex.MAX_LIST_CHILDREN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L9" target="_blank" rel="noopener" title="math.tex.MAX_LIST_CHILDREN on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_LIST_CHILDREN: u64
```

<div class="ref-item" id="math-tex-MAX_LOGICAL_DIM"><a class="ref-name" href="#math-tex-MAX_LOGICAL_DIM">math.tex.MAX_LOGICAL_DIM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L18" target="_blank" rel="noopener" title="math.tex.MAX_LOGICAL_DIM on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_LOGICAL_DIM: f32
```

<div class="ref-item" id="math-tex-MAX_MACRO_DEPTH"><a class="ref-name" href="#math-tex-MAX_MACRO_DEPTH">math.tex.MAX_MACRO_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L15" target="_blank" rel="noopener" title="math.tex.MAX_MACRO_DEPTH on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_MACRO_DEPTH: u64
```

<div class="ref-item" id="math-tex-MAX_MACRO_EXPANSIONS"><a class="ref-name" href="#math-tex-MAX_MACRO_EXPANSIONS">math.tex.MAX_MACRO_EXPANSIONS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L14" target="_blank" rel="noopener" title="math.tex.MAX_MACRO_EXPANSIONS on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_MACRO_EXPANSIONS: u64
```

<div class="ref-item" id="math-tex-MAX_MATRIX_CELLS"><a class="ref-name" href="#math-tex-MAX_MATRIX_CELLS">math.tex.MAX_MATRIX_CELLS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L13" target="_blank" rel="noopener" title="math.tex.MAX_MATRIX_CELLS on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_MATRIX_CELLS: u64
```

<div class="ref-item" id="math-tex-MAX_NODES"><a class="ref-name" href="#math-tex-MAX_NODES">math.tex.MAX_NODES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L8" target="_blank" rel="noopener" title="math.tex.MAX_NODES on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_NODES: u64
```

<div class="ref-item" id="math-tex-MAX_SFNT_TABLES"><a class="ref-name" href="#math-tex-MAX_SFNT_TABLES">math.tex.MAX_SFNT_TABLES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L17" target="_blank" rel="noopener" title="math.tex.MAX_SFNT_TABLES on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_SFNT_TABLES: u64
```

<div class="ref-item" id="math-tex-MAX_TOKENS"><a class="ref-name" href="#math-tex-MAX_TOKENS">math.tex.MAX_TOKENS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood#L7" target="_blank" rel="noopener" title="math.tex.MAX_TOKENS on GitHub">pkg/math/tex/types.blood ↗</a></div>

```blood sig
pub const math.tex.MAX_TOKENS: u64
```

<div class="ref-item" id="math-Transform-IDENTITY"><a class="ref-name" href="#math-Transform-IDENTITY">math.Transform.IDENTITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood#L18" target="_blank" rel="noopener" title="math.Transform.IDENTITY on GitHub">pkg/math/transform.blood ↗</a></div>

```blood sig
pub const math.Transform.IDENTITY: Transform
```

<div class="ref-item" id="math-Vec2-NEG_X"><a class="ref-name" href="#math-Vec2-NEG_X">math.Vec2.NEG_X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L30" target="_blank" rel="noopener" title="math.Vec2.NEG_X on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec2.NEG_X: Vec2
```

<div class="ref-item" id="math-Vec2-NEG_Y"><a class="ref-name" href="#math-Vec2-NEG_Y">math.Vec2.NEG_Y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L31" target="_blank" rel="noopener" title="math.Vec2.NEG_Y on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec2.NEG_Y: Vec2
```

<div class="ref-item" id="math-Vec2-ONE"><a class="ref-name" href="#math-Vec2-ONE">math.Vec2.ONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L27" target="_blank" rel="noopener" title="math.Vec2.ONE on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec2.ONE: Vec2
```

<div class="ref-item" id="math-Vec2-X"><a class="ref-name" href="#math-Vec2-X">math.Vec2.X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L28" target="_blank" rel="noopener" title="math.Vec2.X on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec2.X: Vec2
```

<div class="ref-item" id="math-Vec2-Y"><a class="ref-name" href="#math-Vec2-Y">math.Vec2.Y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L29" target="_blank" rel="noopener" title="math.Vec2.Y on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec2.Y: Vec2
```

<div class="ref-item" id="math-Vec2-ZERO"><a class="ref-name" href="#math-Vec2-ZERO">math.Vec2.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L26" target="_blank" rel="noopener" title="math.Vec2.ZERO on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec2.ZERO: Vec2
```

<div class="ref-item" id="math-Vec3-NEG_X"><a class="ref-name" href="#math-Vec3-NEG_X">math.Vec3.NEG_X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L158" target="_blank" rel="noopener" title="math.Vec3.NEG_X on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec3.NEG_X: Vec3
```

<div class="ref-item" id="math-Vec3-NEG_Y"><a class="ref-name" href="#math-Vec3-NEG_Y">math.Vec3.NEG_Y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L159" target="_blank" rel="noopener" title="math.Vec3.NEG_Y on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec3.NEG_Y: Vec3
```

<div class="ref-item" id="math-Vec3-NEG_Z"><a class="ref-name" href="#math-Vec3-NEG_Z">math.Vec3.NEG_Z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L160" target="_blank" rel="noopener" title="math.Vec3.NEG_Z on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec3.NEG_Z: Vec3
```

<div class="ref-item" id="math-Vec3-ONE"><a class="ref-name" href="#math-Vec3-ONE">math.Vec3.ONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L154" target="_blank" rel="noopener" title="math.Vec3.ONE on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec3.ONE: Vec3
```

<div class="ref-item" id="math-Vec3-X"><a class="ref-name" href="#math-Vec3-X">math.Vec3.X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L155" target="_blank" rel="noopener" title="math.Vec3.X on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec3.X: Vec3
```

<div class="ref-item" id="math-Vec3-Y"><a class="ref-name" href="#math-Vec3-Y">math.Vec3.Y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L156" target="_blank" rel="noopener" title="math.Vec3.Y on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec3.Y: Vec3
```

<div class="ref-item" id="math-Vec3-Z"><a class="ref-name" href="#math-Vec3-Z">math.Vec3.Z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L157" target="_blank" rel="noopener" title="math.Vec3.Z on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec3.Z: Vec3
```

<div class="ref-item" id="math-Vec3-ZERO"><a class="ref-name" href="#math-Vec3-ZERO">math.Vec3.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L153" target="_blank" rel="noopener" title="math.Vec3.ZERO on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec3.ZERO: Vec3
```

<div class="ref-item" id="math-Vec4-NEG_W"><a class="ref-name" href="#math-Vec4-NEG_W">math.Vec4.NEG_W</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L365" target="_blank" rel="noopener" title="math.Vec4.NEG_W on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec4.NEG_W: Vec4
```

<div class="ref-item" id="math-Vec4-NEG_X"><a class="ref-name" href="#math-Vec4-NEG_X">math.Vec4.NEG_X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L362" target="_blank" rel="noopener" title="math.Vec4.NEG_X on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec4.NEG_X: Vec4
```

<div class="ref-item" id="math-Vec4-NEG_Y"><a class="ref-name" href="#math-Vec4-NEG_Y">math.Vec4.NEG_Y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L363" target="_blank" rel="noopener" title="math.Vec4.NEG_Y on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec4.NEG_Y: Vec4
```

<div class="ref-item" id="math-Vec4-NEG_Z"><a class="ref-name" href="#math-Vec4-NEG_Z">math.Vec4.NEG_Z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L364" target="_blank" rel="noopener" title="math.Vec4.NEG_Z on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec4.NEG_Z: Vec4
```

<div class="ref-item" id="math-Vec4-ONE"><a class="ref-name" href="#math-Vec4-ONE">math.Vec4.ONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L357" target="_blank" rel="noopener" title="math.Vec4.ONE on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec4.ONE: Vec4
```

<div class="ref-item" id="math-Vec4-W"><a class="ref-name" href="#math-Vec4-W">math.Vec4.W</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L361" target="_blank" rel="noopener" title="math.Vec4.W on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec4.W: Vec4
```

<div class="ref-item" id="math-Vec4-X"><a class="ref-name" href="#math-Vec4-X">math.Vec4.X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L358" target="_blank" rel="noopener" title="math.Vec4.X on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec4.X: Vec4
```

<div class="ref-item" id="math-Vec4-Y"><a class="ref-name" href="#math-Vec4-Y">math.Vec4.Y</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L359" target="_blank" rel="noopener" title="math.Vec4.Y on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec4.Y: Vec4
```

<div class="ref-item" id="math-Vec4-Z"><a class="ref-name" href="#math-Vec4-Z">math.Vec4.Z</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L360" target="_blank" rel="noopener" title="math.Vec4.Z on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec4.Z: Vec4
```

<div class="ref-item" id="math-Vec4-ZERO"><a class="ref-name" href="#math-Vec4-ZERO">math.Vec4.ZERO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood#L356" target="_blank" rel="noopener" title="math.Vec4.ZERO on GitHub">pkg/math/vec.blood ↗</a></div>

```blood sig
pub const math.Vec4.ZERO: Vec4
```


## Trait implementations

<p class="ref-impls"><code id="math-Eq_for_Aabb">Eq for math.Aabb</code> <code id="math-Eq_for_ClipDepth">Eq for math.ClipDepth</code> <code id="math-Eq_for_ClosestPoints">Eq for math.ClosestPoints</code> <code id="math-Eq_for_DMat3">Eq for math.DMat3</code> <code id="math-Eq_for_DMat4">Eq for math.DMat4</code> <code id="math-Eq_for_DQuat">Eq for math.DQuat</code> <code id="math-Eq_for_DVec2">Eq for math.DVec2</code> <code id="math-Eq_for_DVec3">Eq for math.DVec3</code> <code id="math-Eq_for_DVec4">Eq for math.DVec4</code> <code id="math-Eq_for_EulerRot">Eq for math.EulerRot</code> <code id="math-Eq_for_Mat3">Eq for math.Mat3</code> <code id="math-Eq_for_Mat4">Eq for math.Mat4</code> <code id="math-Eq_for_Quat">Eq for math.Quat</code> <code id="math-Eq_for_Ray">Eq for math.Ray</code> <code id="math-Eq_for_Transform">Eq for math.Transform</code> <code id="math-Eq_for_Vec2">Eq for math.Vec2</code> <code id="math-Eq_for_Vec3">Eq for math.Vec3</code> <code id="math-Eq_for_Vec4">Eq for math.Vec4</code> <code id="math-tex-Eq_for_AccentKind">Eq for math.tex.AccentKind</code> <code id="math-tex-Eq_for_ArgGrouping">Eq for math.tex.ArgGrouping</code> <code id="math-tex-Eq_for_AtomKind">Eq for math.tex.AtomKind</code> <code id="math-tex-Eq_for_CmapRange">Eq for math.tex.CmapRange</code> <code id="math-tex-Eq_for_Color">Eq for math.tex.Color</code> <code id="math-tex-Eq_for_DecodedScalar">Eq for math.tex.DecodedScalar</code> <code id="math-tex-Eq_for_DisplayMode">Eq for math.tex.DisplayMode</code> <code id="math-tex-Eq_for_EnvAlignOption">Eq for math.tex.EnvAlignOption</code> <code id="math-tex-Eq_for_EnvInfo">Eq for math.tex.EnvInfo</code> <code id="math-tex-Eq_for_Error">Eq for math.tex.Error</code> <code id="math-tex-Eq_for_FallbackMetrics">Eq for math.tex.FallbackMetrics</code> <code id="math-tex-Eq_for_FontError">Eq for math.tex.FontError</code> <code id="math-tex-Eq_for_FontErrorKind">Eq for math.tex.FontErrorKind</code> <code id="math-tex-Eq_for_FractionRule">Eq for math.tex.FractionRule</code> <code id="math-tex-Eq_for_GlyphValue">Eq for math.tex.GlyphValue</code> <code id="math-tex-Eq_for_HorizontalFallback">Eq for math.tex.HorizontalFallback</code> <code id="math-tex-Eq_for_LayoutError">Eq for math.tex.LayoutError</code> <code id="math-tex-Eq_for_LayoutErrorKind">Eq for math.tex.LayoutErrorKind</code> <code id="math-tex-Eq_for_Lexer">Eq for math.tex.Lexer</code> <code id="math-tex-Eq_for_LimitMode">Eq for math.tex.LimitMode</code> <code id="math-tex-Eq_for_Limits">Eq for math.tex.Limits</code> <code id="math-tex-Eq_for_Macro">Eq for math.tex.Macro</code> <code id="math-tex-Eq_for_MathAlphabet">Eq for math.tex.MathAlphabet</code> <code id="math-tex-Eq_for_MathStyle">Eq for math.tex.MathStyle</code> <code id="math-tex-Eq_for_MatrixKind">Eq for math.tex.MatrixKind</code> <code id="math-tex-Eq_for_ModParens">Eq for math.tex.ModParens</code> <code id="math-tex-Eq_for_Node">Eq for math.tex.Node</code> <code id="math-tex-Eq_for_NodeId">Eq for math.tex.NodeId</code> <code id="math-tex-Eq_for_NodeRange">Eq for math.tex.NodeRange</code> <code id="math-tex-Eq_for_ParseError">Eq for math.tex.ParseError</code> <code id="math-tex-Eq_for_ParseErrorKind">Eq for math.tex.ParseErrorKind</code> <code id="math-tex-Eq_for_RowMode">Eq for math.tex.RowMode</code> <code id="math-tex-Eq_for_RowPlacement">Eq for math.tex.RowPlacement</code> <code id="math-tex-Eq_for_SizedDelimiterEntry">Eq for math.tex.SizedDelimiterEntry</code> <code id="math-tex-Eq_for_StopKind">Eq for math.tex.StopKind</code> <code id="math-tex-Eq_for_StretchyRole">Eq for math.tex.StretchyRole</code> <code id="math-tex-Eq_for_StyleState">Eq for math.tex.StyleState</code> <code id="math-tex-Eq_for_SymbolEntry">Eq for math.tex.SymbolEntry</code> <code id="math-tex-Eq_for_Tag">Eq for math.tex.Tag</code> <code id="math-tex-Eq_for_TextSpan">Eq for math.tex.TextSpan</code> <code id="math-tex-Eq_for_Token">Eq for math.tex.Token</code> <code id="math-tex-Eq_for_TokenKind">Eq for math.tex.TokenKind</code> <code id="math-tex-Hash_for_AccentKind">Hash for math.tex.AccentKind</code> <code id="math-tex-Hash_for_AtomKind">Hash for math.tex.AtomKind</code> <code id="math-tex-Hash_for_Color">Hash for math.tex.Color</code> <code id="math-tex-Hash_for_DisplayMode">Hash for math.tex.DisplayMode</code> <code id="math-tex-Hash_for_Error">Hash for math.tex.Error</code> <code id="math-tex-Hash_for_FontError">Hash for math.tex.FontError</code> <code id="math-tex-Hash_for_FontErrorKind">Hash for math.tex.FontErrorKind</code> <code id="math-tex-Hash_for_LayoutError">Hash for math.tex.LayoutError</code> <code id="math-tex-Hash_for_LayoutErrorKind">Hash for math.tex.LayoutErrorKind</code> <code id="math-tex-Hash_for_LimitMode">Hash for math.tex.LimitMode</code> <code id="math-tex-Hash_for_Limits">Hash for math.tex.Limits</code> <code id="math-tex-Hash_for_Macro">Hash for math.tex.Macro</code> <code id="math-tex-Hash_for_MathAlphabet">Hash for math.tex.MathAlphabet</code> <code id="math-tex-Hash_for_MathStyle">Hash for math.tex.MathStyle</code> <code id="math-tex-Hash_for_MatrixKind">Hash for math.tex.MatrixKind</code> <code id="math-tex-Hash_for_NodeId">Hash for math.tex.NodeId</code> <code id="math-tex-Hash_for_NodeRange">Hash for math.tex.NodeRange</code> <code id="math-tex-Hash_for_ParseError">Hash for math.tex.ParseError</code> <code id="math-tex-Hash_for_ParseErrorKind">Hash for math.tex.ParseErrorKind</code> <code id="math-tex-Hash_for_StyleState">Hash for math.tex.StyleState</code> <code id="math-tex-Hash_for_Tag">Hash for math.tex.Tag</code> <code id="math-tex-Hash_for_TextSpan">Hash for math.tex.TextSpan</code> <code id="math-tex-Macro-Eq_for_BodyStep">Eq for math.tex.Macro.BodyStep</code> <code id="math-tex-Macro-Eq_for_BodyToken">Eq for math.tex.Macro.BodyToken</code> <code id="math-tex-MacroExpander-Eq_for_DefinitionMode">Eq for math.tex.MacroExpander.DefinitionMode</code> <code id="math-tex-MacroExpander-Eq_for_Tail">Eq for math.tex.MacroExpander.Tail</code> <code id="math-tex-MathDoc-Eq_for_TableLayout">Eq for math.tex.MathDoc.TableLayout</code> <code id="math-tex-MathDoc-Show_for_TableLayout">Show for math.tex.MathDoc.TableLayout</code> <code id="math-tex-MathMetrics_for_FallbackMetrics">MathMetrics for math.tex.FallbackMetrics</code> <code id="math-tex-MathMetrics_for_MathFont">MathMetrics for math.tex.MathFont</code> <code id="math-tex-MathMetrics-Eq_for_Axis">Eq for math.tex.MathMetrics.Axis</code> <code id="math-tex-MathMetrics-Hash_for_Axis">Hash for math.tex.MathMetrics.Axis</code> <code id="math-tex-MathMetrics-Show_for_Axis">Show for math.tex.MathMetrics.Axis</code> <code id="math-tex-Node-Eq_for_Alignment">Eq for math.tex.Node.Alignment</code> <code id="math-tex-Node-Eq_for_ArrowDirection">Eq for math.tex.Node.ArrowDirection</code> <code id="math-tex-Node-Eq_for_CancelKind">Eq for math.tex.Node.CancelKind</code> <code id="math-tex-Node-Eq_for_ColumnEntry">Eq for math.tex.Node.ColumnEntry</code> <code id="math-tex-Node-Eq_for_DelimiterSize">Eq for math.tex.Node.DelimiterSize</code> <code id="math-tex-Node-Eq_for_DimensionUnit">Eq for math.tex.Node.DimensionUnit</code> <code id="math-tex-Node-Eq_for_PhantomKind">Eq for math.tex.Node.PhantomKind</code> <code id="math-tex-Node-Eq_for_StackPosition">Eq for math.tex.Node.StackPosition</code> <code id="math-tex-Node-Hash_for_Alignment">Hash for math.tex.Node.Alignment</code> <code id="math-tex-Node-Hash_for_ArrowDirection">Hash for math.tex.Node.ArrowDirection</code> <code id="math-tex-Node-Hash_for_CancelKind">Hash for math.tex.Node.CancelKind</code> <code id="math-tex-Node-Hash_for_ColumnEntry">Hash for math.tex.Node.ColumnEntry</code> <code id="math-tex-Node-Hash_for_DelimiterSize">Hash for math.tex.Node.DelimiterSize</code> <code id="math-tex-Node-Hash_for_DimensionUnit">Hash for math.tex.Node.DimensionUnit</code> <code id="math-tex-Node-Hash_for_PhantomKind">Hash for math.tex.Node.PhantomKind</code> <code id="math-tex-Node-Hash_for_StackPosition">Hash for math.tex.Node.StackPosition</code> <code id="math-tex-Node-Ord_for_DelimiterSize">Ord for math.tex.Node.DelimiterSize</code> <code id="math-tex-Node-Show_for_Alignment">Show for math.tex.Node.Alignment</code> <code id="math-tex-Node-Show_for_ArrowDirection">Show for math.tex.Node.ArrowDirection</code> <code id="math-tex-Node-Show_for_CancelKind">Show for math.tex.Node.CancelKind</code> <code id="math-tex-Node-Show_for_ColumnEntry">Show for math.tex.Node.ColumnEntry</code> <code id="math-tex-Node-Show_for_DelimiterSize">Show for math.tex.Node.DelimiterSize</code> <code id="math-tex-Node-Show_for_Dimension">Show for math.tex.Node.Dimension</code> <code id="math-tex-Node-Show_for_DimensionUnit">Show for math.tex.Node.DimensionUnit</code> <code id="math-tex-Node-Show_for_PhantomKind">Show for math.tex.Node.PhantomKind</code> <code id="math-tex-Node-Show_for_StackPosition">Show for math.tex.Node.StackPosition</code> <code id="math-tex-Ord_for_AtomKind">Ord for math.tex.AtomKind</code> <code id="math-tex-Ord_for_LimitMode">Ord for math.tex.LimitMode</code> <code id="math-tex-Ord_for_MathAlphabet">Ord for math.tex.MathAlphabet</code> <code id="math-tex-Ord_for_MathStyle">Ord for math.tex.MathStyle</code> <code id="math-tex-Ord_for_NodeId">Ord for math.tex.NodeId</code> <code id="math-tex-Show_for_AccentKind">Show for math.tex.AccentKind</code> <code id="math-tex-Show_for_AssemblyInfo">Show for math.tex.AssemblyInfo</code> <code id="math-tex-Show_for_AtomKind">Show for math.tex.AtomKind</code> <code id="math-tex-Show_for_CmapRange">Show for math.tex.CmapRange</code> <code id="math-tex-Show_for_Color">Show for math.tex.Color</code> <code id="math-tex-Show_for_ConstructionEntry">Show for math.tex.ConstructionEntry</code> <code id="math-tex-Show_for_DecodedScalar">Show for math.tex.DecodedScalar</code> <code id="math-tex-Show_for_DisplayMode">Show for math.tex.DisplayMode</code> <code id="math-tex-Show_for_Error">Show for math.tex.Error</code> <code id="math-tex-Show_for_FallbackMetrics">Show for math.tex.FallbackMetrics</code> <code id="math-tex-Show_for_FontError">Show for math.tex.FontError</code> <code id="math-tex-Show_for_FontErrorKind">Show for math.tex.FontErrorKind</code> <code id="math-tex-Show_for_GlyphMetrics">Show for math.tex.GlyphMetrics</code> <code id="math-tex-Show_for_GlyphPartRecord">Show for math.tex.GlyphPartRecord</code> <code id="math-tex-Show_for_GlyphValue">Show for math.tex.GlyphValue</code> <code id="math-tex-Show_for_GlyphVariantRecord">Show for math.tex.GlyphVariantRecord</code> <code id="math-tex-Show_for_LayoutError">Show for math.tex.LayoutError</code> <code id="math-tex-Show_for_LayoutErrorKind">Show for math.tex.LayoutErrorKind</code> <code id="math-tex-Show_for_LayoutOptions">Show for math.tex.LayoutOptions</code> <code id="math-tex-Show_for_Lexer">Show for math.tex.Lexer</code> <code id="math-tex-Show_for_LimitMode">Show for math.tex.LimitMode</code> <code id="math-tex-Show_for_Limits">Show for math.tex.Limits</code> <code id="math-tex-Show_for_Macro">Show for math.tex.Macro</code> <code id="math-tex-Show_for_MathAlphabet">Show for math.tex.MathAlphabet</code> <code id="math-tex-Show_for_MathConstants">Show for math.tex.MathConstants</code> <code id="math-tex-Show_for_MathStyle">Show for math.tex.MathStyle</code> <code id="math-tex-Show_for_MatrixKind">Show for math.tex.MatrixKind</code> <code id="math-tex-Show_for_Node">Show for math.tex.Node</code> <code id="math-tex-Show_for_NodeId">Show for math.tex.NodeId</code> <code id="math-tex-Show_for_NodeRange">Show for math.tex.NodeRange</code> <code id="math-tex-Show_for_ParseError">Show for math.tex.ParseError</code> <code id="math-tex-Show_for_ParseErrorKind">Show for math.tex.ParseErrorKind</code> <code id="math-tex-Show_for_PlacedItem">Show for math.tex.PlacedItem</code> <code id="math-tex-Show_for_StyleState">Show for math.tex.StyleState</code> <code id="math-tex-Show_for_SymbolEntry">Show for math.tex.SymbolEntry</code> <code id="math-tex-Show_for_Tag">Show for math.tex.Tag</code> <code id="math-tex-Show_for_TextMetrics">Show for math.tex.TextMetrics</code> <code id="math-tex-Show_for_TextSpan">Show for math.tex.TextSpan</code> <code id="math-tex-Show_for_Token">Show for math.tex.Token</code> <code id="math-tex-Show_for_TokenKind">Show for math.tex.TokenKind</code> <code id="math-tex-Tag-Eq_for_Style">Eq for math.tex.Tag.Style</code> <code id="math-tex-Tag-Hash_for_Style">Hash for math.tex.Tag.Style</code> <code id="math-tex-Tag-Show_for_Style">Show for math.tex.Tag.Style</code></p>


## Files

| File | Items |
|---|---|
| [pkg/math/dmat.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dmat.blood) | 54 |
| [pkg/math/dquat.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dquat.blood) | 28 |
| [pkg/math/dvec.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/dvec.blood) | 113 |
| [pkg/math/geom.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/geom.blood) | 17 |
| [pkg/math/mat.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/mat.blood) | 47 |
| [pkg/math/quat.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/quat.blood) | 29 |
| [pkg/math/tex/layout.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/layout.blood) | 1 |
| [pkg/math/tex/layout/constructs.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/layout/constructs.blood) | 0 |
| [pkg/math/tex/layout/stretchy.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/layout/stretchy.blood) | 0 |
| [pkg/math/tex/lexer.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/lexer.blood) | 9 |
| [pkg/math/tex/macros.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/macros.blood) | 1 |
| [pkg/math/tex/math_tex.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/math_tex.blood) | 4 |
| [pkg/math/tex/metrics.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/metrics.blood) | 29 |
| [pkg/math/tex/parser.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/parser.blood) | 2 |
| [pkg/math/tex/sfnt.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/sfnt.blood) | 1 |
| [pkg/math/tex/symbols.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/symbols.blood) | 12 |
| [pkg/math/tex/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/tex/types.blood) | 69 |
| [pkg/math/transform.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/transform.blood) | 21 |
| [pkg/math/vec.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/math/vec.blood) | 107 |
