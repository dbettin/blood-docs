---
title: materials
description: Twenty OpenPBR materials and procedural surfaces. 10 public items.
---

```sh
blood pkg add materials
```

This page has the README from [pkg/materials](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/materials) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-FFI 20-material SI-metre OpenPBR 1.0 catalog and deterministic seamless
procedural surface recipes (`namespace materials`, `caps: []`, no `unsafe`). Depends downward
only on `pkg/noise` and carries zero renderer, filesystem, or GPU imports.

```blood show
let all = materials.catalog()
let .Some(spec) = materials.find("terrazzo_waxed") else { return }
let sample = materials.eval_recipe(spec.recipe, x_m, y_m, 42u32)
```

## Catalog (20 materials)

- **Coats & metals** (`metals_coats.blood`): `enamel_rolled_crimson`, `clearcoat_piano_black`,
  `cast_iron_painted`, `brass_brushed`, `steel_brushed`
- **Textiles** (`textiles.blood`): `wool_kilim`, `tweed_herringbone`, `velvet_crimson`,
  `linen_natural`
- **Woods & architectural stone** (`woods_stone.blood`): `oak_quartersawn`, `walnut_dark`,
  `timber_weathered`, `terrazzo_waxed`, `plaster_lime`
- **Ceramic, marble, glass & organic** (`mineral_organic.blood`): `stoneware_urn`,
  `marble_carrara`, `leather_oxblood`, `glass_clear` (`RecipeId.Flat`), `snow_powder`,
  `rubber_matte`

## Modules

| File | Holds |
|---|---|
| `spec.blood` | `Rgb`, `GrainTag`, `RecipeId`, `MatSample`, `MatSpec`, `MatSpec.is_physical`, `eval_recipe`, `catalog`, `find`, `all_slugs` |
| `textiles.blood` | Woven and pile textile specs and recipes |
| `metals_coats.blood` | Coated dielectrics, painted cast iron, and brushed conductor specs and recipes |
| `woods_stone.blood` | Wood grain, waxed terrazzo, and lime plaster specs and recipes |
| `mineral_organic.blood` | Stoneware, marble, leather, clear glass, snow, and matte rubber specs and recipes |
| `materials_tests.blood` | Physicality, uniqueness, `find` round-trip, and seamless-wrap tests |

## Contract

- **Units & colour space.** Every length (`pitch_m`, `tile_x_m`, `tile_y_m`, `height_scale_m`,
  `subsurface_radius_m`, `height_m`, `coat_height_m`) is in SI metres; `sigma_a_inv_m` is in
  inverse metres. Colours are linear Rec.709 RGB: dielectric albedos in `[0.008, 0.88]`,
  conductor F0 in `[0.01, 1.0]`, and transmissive tint in `[0.008, 1.0]`.
- **Signed anisotropy (OpenPBR 1.0 mapping).** `MatSpec.anisotropy` lies in `[-1.0, 1.0]`
  (`0.0` is isotropic) and carries no separate tangent field. Map it to OpenPBR 1.0 with
  `specular_roughness_anisotropy = abs(anisotropy)` in `[0, 1]`. Because OpenPBR 1.0 has no
  rotation parameter and stretches the specular highlight along `geometry_tangent`
  (`alpha_t >= alpha_b`, perpendicular to microscale grooves), keep `geometry_tangent` when
  `anisotropy >= 0` and rotate it 90 degrees (0.25 turn) around `geometry_normal` onto the
  bitangent (swapping `alpha_t` and `alpha_b`) when `anisotropy < 0`. No built-in preset is
  negative; `brass_brushed` (`0.65`) and `steel_brushed` (`0.70`) draw brush grooves along tile
  `U` (`x_m`), so align their base `geometry_tangent` with `V` (`y_m`) when matching those maps.
- **Seamless tiling.** Every non-`Flat` recipe repeats strictly modulo `(tile_x_m, tile_y_m)`
  using `noise.periodic_*` primitives with exact integer periods (no 4-corner feathering).
- **Cost & purity.** `eval_recipe` and every recipe evaluator allocate no heap memory (verified
  with `@budget(max_heap_allocs: 0)` in `materials_tests.blood`) and are pure functions of
  `(recipe, x_m, y_m, seed)`. `MatSpec` uses closed `RecipeId` tags rather
  than closures so specs remain plain data.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="materials-MatSample"><a class="ref-name" href="#materials-MatSample">materials.MatSample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/materials/spec.blood#L66" target="_blank" rel="noopener" title="materials.MatSample on GitHub">pkg/materials/spec.blood ↗</a></div>

```blood sig
pub struct materials.MatSample { color: Rgb, height_m: f32, roughness: f32, metallic: f32, ao: f32, coat_roughness: f32, coat_height_m: f32, fuzz: f32 }
```

Single evaluated surface texel in physical units.
`color` is linear Rec.709 RGB; `height_m` and `coat_height_m` are in metres;
`roughness`, `metallic`, `ao`, `coat_roughness`, and `fuzz` lie in `[0, 1]`.

<div class="ref-item" id="materials-MatSpec"><a class="ref-name" href="#materials-MatSpec">materials.MatSpec</a><a class="ref-of" href="#of-materials-MatSpec">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/materials/spec.blood#L80" target="_blank" rel="noopener" title="materials.MatSpec on GitHub">pkg/materials/spec.blood ↗</a></div>

```blood sig
pub struct materials.MatSpec { slug: str, label: str, family: str, albedo: Rgb, metallic: f32, roughness: f32, diffuse_roughness: f32, base_ior: f32, specular_weight: f32, specular_tint: Rgb, anisotropy: f32, coat_weight: f32, coat_roughness: f32, coat_ior: f32, coat_normal_strength: f32, fuzz_weight: f32, fuzz_roughness: f32, fuzz_color: Rgb, subsurface: f32, subsurface_radius_m: Rgb, transmission: f32, sigma_a_inv_m: Rgb, grain: GrainTag, texture_strength: f32, pitch_m: f32, tile_x_m: f32, tile_y_m: f32, height_scale_m: f32, recipe: RecipeId }
```

Complete physical description of one calibrated OpenPBR-aligned material.
Lengths (`pitch_m`, `tile_x_m`, `tile_y_m`, `height_scale_m`,
`subsurface_radius_m`) are SI metres; `sigma_a_inv_m` is inverse metres.

- `anisotropy: f32`: Signed specular roughness anisotropy in `[-1.0, 1.0]` (`0.0` is isotropic). Maps to OpenPBR 1.0 `specular_roughness_anisotropy = abs(anisotropy)` in `[0, 1]`. OpenPBR 1.0 has no separate rotation parameter and stretches the specular highlight along `geometry_tangent` (`alpha_t >= alpha_b`, perpendicular to microscale grooves): `anisotropy >= 0` keeps `geometry_tangent`, while `anisotropy < 0` rotates it 90 degrees (0.25 turn) around `geometry_normal` onto the bitangent (swapping `alpha_t` and `alpha_b`). Built-in brushed metals (`brass_brushed`, `steel_brushed`) cut grooves along tile `U` (`x_m`), so align their base `geometry_tangent` with `V` (`y_m`) in OpenPBR 1.0.

<div class="ref-members" id="of-materials-MatSpec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="materials-MatSpec-is_physical" data-of="materials.MatSpec"><a class="ref-name" href="#materials-MatSpec-is_physical">materials.MatSpec.is_physical</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/materials/spec.blood#L187" target="_blank" rel="noopener" title="materials.MatSpec.is_physical on GitHub">pkg/materials/spec.blood ↗</a></div>

```blood sig
pub fn materials.MatSpec.is_physical(s: MatSpec) -> bool
```

Returns `true` when `s` satisfies physical energy-conservation and range
bounds: non-empty `slug`, `label`, and `family`, finite values, conductor F0
in `[0.01, 1.0]` when `metallic >= 0.5`, transmissive tint in `[0.008, 1.0]`
when `transmission > 0.5`, otherwise dielectric albedo in `[0.008, 0.88]`,
unit-interval weights/roughnesses, `base_ior` and `coat_ior` in `[1, 3]`,
and positive physical tile dimensions.

</div>

<div class="ref-item" id="materials-Rgb"><a class="ref-name" href="#materials-Rgb">materials.Rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/materials/spec.blood#L13" target="_blank" rel="noopener" title="materials.Rgb on GitHub">pkg/materials/spec.blood ↗</a></div>

```blood sig
pub struct materials.Rgb { r: f32, g: f32, b: f32 }
```

Linear Rec.709 RGB triplet. Kept self-contained so `pkg/materials` stays free
of renderer or graphics-math dependencies.


## Enums

<div class="ref-item" id="materials-GrainTag"><a class="ref-name" href="#materials-GrainTag">materials.GrainTag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/materials/spec.blood#L21" target="_blank" rel="noopener" title="materials.GrainTag on GitHub">pkg/materials/spec.blood ↗</a></div>

```blood sig
pub enum materials.GrainTag { None, Standard, Knit, Tarnish, Enamel, Agate, Bark, WeavePlain, WeaveTwill, WeaveSatin, WeaveKilim }
```

Procedural micro-grain hint tag mapped onto a downstream renderer's grain mode.

<div class="ref-item" id="materials-RecipeId"><a class="ref-name" href="#materials-RecipeId">materials.RecipeId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/materials/spec.blood#L39" target="_blank" rel="noopener" title="materials.RecipeId on GitHub">pkg/materials/spec.blood ↗</a></div>

```blood sig
pub enum materials.RecipeId { Flat, WoolKilim, TweedHerringbone, VelvetCrimson, LinenNatural, EnamelRolledCrimson, ClearcoatPianoBlack, CastIronPainted, BrassBrushed, SteelBrushed, OakQuartersawn, WalnutDark, TimberWeathered, TerrazzoWaxed, PlasterLime, StonewareUrn, MarbleCarrara, LeatherOxblood, SnowPowder, RubberMatte }
```

Closed identifier for every built-in procedural surface recipe.
Using a plain enum instead of closures keeps `MatSpec` pure data with zero
closure handles crossing package or cache boundaries.


## Functions

<div class="ref-item" id="materials-all_slugs"><a class="ref-name" href="#materials-all_slugs">materials.all_slugs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/materials/spec.blood#L301" target="_blank" rel="noopener" title="materials.all_slugs on GitHub">pkg/materials/spec.blood ↗</a></div>

```blood sig
pub fn materials.all_slugs() -> Vec<str>
```

Returns the ordered list of all canonical catalog slugs without constructing full specs.

<div class="ref-item" id="materials-catalog"><a class="ref-name" href="#materials-catalog">materials.catalog</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/materials/spec.blood#L244" target="_blank" rel="noopener" title="materials.catalog on GitHub">pkg/materials/spec.blood ↗</a></div>

```blood sig
pub fn materials.catalog() -> Vec<MatSpec>
```

Returns the full calibrated 20-material catalog in contact-sheet order
(5×4: coats/metals, textiles/leather, woods/stone, mineral/organic).

<div class="ref-item" id="materials-eval_recipe"><a class="ref-name" href="#materials-eval_recipe">materials.eval_recipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/materials/spec.blood#L217" target="_blank" rel="noopener" title="materials.eval_recipe on GitHub">pkg/materials/spec.blood ↗</a></div>

```blood sig
pub fn materials.eval_recipe(recipe: RecipeId, x_m: f32, y_m: f32, seed: u32) -> MatSample
```

Evaluates `recipe` at physical world-surface coordinates `(x_m, y_m)` (in
metres) with deterministic `seed`. Every non-`Flat` recipe repeats
seamlessly modulo its matching `MatSpec.(tile_x_m, tile_y_m)`. `.Flat`
returns constant white (`(1, 1, 1)`, above the `0.88` dielectric albedo cap)
with `roughness: 0.01` for `glass_clear`.

<div class="ref-item" id="materials-find"><a class="ref-name" href="#materials-find">materials.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/materials/spec.blood#L274" target="_blank" rel="noopener" title="materials.find on GitHub">pkg/materials/spec.blood ↗</a></div>

```blood sig
pub fn materials.find(slug: str) -> Option<MatSpec>
```

Looks up a calibrated material by its canonical `slug` without constructing unrelated specs.


## Trait implementations

<p class="ref-impls"><code id="materials-Eq_for_GrainTag">Eq for materials.GrainTag</code> <code id="materials-Eq_for_RecipeId">Eq for materials.RecipeId</code> <code id="materials-Eq_for_Rgb">Eq for materials.Rgb</code></p>


## Files

| File | Items |
|---|---|
| [pkg/materials/spec.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/materials/spec.blood) | 10 |
