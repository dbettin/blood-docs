<div align="center">

# VESPERA ENGINE

### A dual-core game engine — **Blood is the brain, the GPU is the retina.**

**Deterministic Blood simulation compiled to WebAssembly · WebGL2 PBR renderer · procedural worlds + CC0 PBR textures + optional CC0 skinned characters**

[![Blood](https://img.shields.io/badge/Blood-0.0.25-ff5a3c?style=for-the-badge&logo=rust&logoColor=white)](#blood-is-the-brain)
[![WebGL2](https://img.shields.io/badge/WebGL2-PBR%20Retina-38bdf8?style=for-the-badge&logo=webgl2&logoColor=white)](#retina-is-the-retina)
[![Tests](https://img.shields.io/badge/tests-51%20passing-3fb950?style=for-the-badge&logo=checkmarx&logoColor=white)](#testing)
[![Assets](https://img.shields.io/badge/textures-CC0%20Poly%20Haven-f59e0b?style=for-the-badge)](#assets--credits)
[![FPS](https://img.shields.io/badge/100%25%20res-60--120%20fps-8b5cf6?style=for-the-badge)](#performance)
[![License](https://img.shields.io/badge/license-MIT-9ca3af?style=for-the-badge)](LICENSE)
[![Live demo](https://img.shields.io/badge/live%20demo-vespera.sijanbhandari.com.np-ff8f5a?style=for-the-badge)](https://vespera.sijanbhandari.com.np/)
[![Guides](https://img.shields.io/badge/guides-7%20in--depth-79b8ff?style=for-the-badge)](https://vespera.sijanbhandari.com.np/guides/)

<img src="docs/media/hero-island-sun.gif" alt="VESPERA Realms — an island at sunset: the sun crosses the sky and sinks toward the ocean behind the forested peak while its glint trails across the water" width="100%" />

*Animated live capture — Coastal Isles at sunset: the sun crosses the sky and sinks toward the water, its glitter path following across the sea. 100% resolution. [HD MP4](docs/media/hero-island-sun.mp4) · [poster](docs/media/hero-island-sun.webp).*

</div>

<p align="center"><strong><a href="https://vespera.sijanbhandari.com.np/play.html">▶ Play in your browser</a></strong> &nbsp;·&nbsp; <a href="https://vespera.sijanbhandari.com.np/">Landing page</a> &nbsp;·&nbsp; <a href="https://vespera.sijanbhandari.com.np/guides/">Guides</a> &nbsp;·&nbsp; <a href="https://github.com/sijanstu/vespera-engine">Source</a></p>

---

**VESPERA** is a complete, original, from-scratch game engine experiment. Its simulation core is written in
Blood (a deterministic systems language) and compiled to WebAssembly; its renderer is a raw
WebGL2 pipeline with no third-party 3D libraries. The Blood side grows worlds, carves rivers, grades village pads,
scatters forests and settlements, runs physics/flocking/sun/wind and a full gameplay layer (interaction, inventory,
bounty quests, slime melee combat), 18 plaza villagers with textured skinned models and animations (with a
procedural fallback cast), contextual dialogue, deterministic ichor splatter and Blood-synthesised audio at a fixed
60 Hz, and streams typed buffers straight to the GPU. The GPU side
paints them with PBR lighting, shadows, atmospheric skies, reflections, volumetric fog, cinematic post-processing and
an engineered visibility stack. Even the landing page and guides site are generated with Blood itself:
`site/app/main.blood` renders the landing page through `anomalyco/blood-web`, with a custom WebGL2 blood-ink fluid
hero and Tier 1 client ops.

**Geometry, worlds and details are generated procedurally** — every tree, house, roof, chimney, cloud, drop of water,
snowflake and star is built by code at startup. A **CC0 PBR texture pack** from
[Poly Haven](https://polyhaven.com) (17 sets: 1024² albedo WebPs plus packed 512² normal/roughness/AO WebPs, ~7.5 MB)
layers real photographic surface detail, roughness, AO and normal maps over the procedural materials via two WebGL2
`TEXTURE_2D_ARRAY`s, and falls back seamlessly to the fully procedural look when absent (`?notex=1`). An optional
**CC0 skinned character pack** from [Quaternius](https://quaternius.com) (4 textured outfits with 3 colourways each,
10 skeletal animation clips, ≈ 4 MB) loads through a raw-WebGL2 glTF 2.0 loader and falls back to the procedural cast
with `?nomodels=1`. See **[docs/ASSETS.md](docs/ASSETS.md)** for the curated list of CC0 asset sites we recommend.

---

## Tour

<div align="center">

<img src="docs/media/tour.gif" alt="Guided tour: dusk village, midday alpine valley, snow basin, dune hamlet with birds, Misty Mire pool, mire village at dusk, a moving-sun timelapse over the coast and the lighthouse" width="560" />

*Guided tour — dusk plaza, midday alpine valley, Snow Basin, Dune Sea, Misty Mire by day and dusk, a live **moving-sun timelapse** over the coast, and the lighthouse. Rendered live in the engine.*

</div>

## Screenshots

<table>
<tr>
<td width="50%"><img src="docs/media/alpine-village.webp" alt="Alpine village at midday with limewash cottages, clean framed windows and shutters, cobbled plaza and a thatched longhouse" /></td>
<td width="50%"><img src="docs/media/snow-village.webp" alt="Snow Basin village with snow-capped roofs, timber soffits, frosted pines and birds wheeling in a cloud-dotted sky" /></td>
</tr>
<tr>
<td><img src="docs/media/coastal-lighthouse.webp" alt="Coastal Isles outpost with a stone lighthouse, plaza, pines and the open sea behind" /></td>
<td><img src="docs/media/dune-village.webp" alt="Dune Sea hamlet with adobe walls, terracotta roofs, sunlit sand and a mixed flock of birds overhead" /></td>
</tr>
<tr>
<td><img src="docs/media/misty-mire.webp" alt="Misty Mire swamp pool: dark green water, reflections, lily pads, cattails, buttressed swamp trees and cool morning mist" /></td>
<td><img src="docs/media/misty-mire-dusk.webp" alt="Misty Mire village at dusk with glowing windows, soft dusk mist and mossy swamp trees" /></td>
</tr>
<tr>
<td><img src="docs/media/forest-tree.webp" alt="A full-crowned broadleaf tree with root flare and layered leaf sprays beside a hamlet cottage, mountains behind and birds overhead" /></td>
<td><img src="docs/media/meadow-tussocks.webp" alt="World-fixed lush grass tussocks scattered around a village edge, cleared from the dirt lane, with a cottage and forest behind" /></td>
</tr>
<tr>
<td><img src="docs/media/alpine-island.webp" alt="Cinematic orbit of Alpine Dawn showing the island, snow peak, forests and mirrored sea reflection" /></td>
<td><img src="docs/media/coast-sunset.webp" alt="Sunset over the coast with a warm halo, purple-to-peach sky, calm sea and swifts, gulls and raptors soaring over the ridge" /></td>
</tr>
<tr>
<td><img src="docs/media/hud-stats.webp" alt="In-engine HUD over the dusk village showing frame rate, resolution scale, triangle and draw-call counts and Blood tick time" /></td>
<td><img src="docs/media/hero-island-sun.webp" alt="Poster frame from the animated island-sun hero: the sun low beside the forested peak with a bright water-reflection path leading toward the camera" /></td>
</tr>
<tr>
<td><img src="docs/media/gameplay-village.webp" alt="Walk-mode gameplay HUD: village bounty board, vitality bar and herb/tonic/ember slots, interaction prompt at a marsh herb clump beside the well" /></td>
<td><img src="docs/media/gameplay-slime.webp" alt="A bramble slime in a sunlit alpine meadow, a glossy moss-green blob with glowing ember eyes" /></td>
</tr>
</table>

---

## What makes it different

- **Two languages, two cores.** Blood owns simulation, world generation and gameplay truth; WebGL2 owns only
  presentation. Same seed → byte-identical world, layout and physics on every run.
- **Worlds with places, not just terrain.** Every preset generates three terrain-graded settlements: a main village,
  a hamlet and an outpost with a watchtower or coastal lighthouse — connected by curved dirt lanes and cobbled plazas.
- **Rivers you can trace to the sea.** Carved meandering channels cut lowland valleys below the water plane, filled
  naturally by the water surface and edged with pebbled banks.
- **Living light.** A full Blood-driven solar arc moves the sun from warm dawn through high noon to dusk. At dusk
  windows glow behind linen curtains, lanterns warm up and the two nearest lamps cast real point light onto cobbles,
  plaster and timber, while soft-capped bloom and halos stay rich without blowing out the frame.
- **Engineered visibility.** Horizon-map occlusion culling, per-kind far LODs, sub-pixel and distance culling,
  front-to-back early-Z ordering, shadow-map caching and pass skipping keep the scene light at 100% resolution.
- **Procedural core + real PBR material maps.** Startup generates 1024² terrain pattern maps, seamless cloud density,
  foliage cards, tree impostors, grass clump cards, wetland atlas, smoke sprites and bump maps in code; **17 CC0 Poly
  Haven sets** (including scanned **Stone Wall 04**, **White Plaster 02**, weathered **Roof 09** and **Rough Wood** timber) load as 1024² albedo layers plus packed 512²
  normal/roughness/AO maps that drive real shading, with a seamless procedural fallback (`?notex=1`) and zero visual
  dependency on them.
- **Proximity-scattered forests.** Every tree is tested against already accepted trees with a squared-distance budget
  that scales with both trunk/root sizes, so woodland grows as a real stand instead of intersecting copies. Snags,
  ferns, logs and boulders likewise keep clear of trunks and of each other.
- **Leaves, grass & birds with volume.** Leaf cards are double-sided with bent canopy normals, crown-depth AO and
  proximity light bouncing between inner leaves; 1K leaf/fern atlases sit on 13 small clusters per broadleaf crown
  and 13 on swamp willows. Grass is **world-fixed**: three-variant lush tussocks scattered around every settlement
  (wind-bent, backlit, root-shaded, cleared from lanes by the road mask) plus lightweight stroke clumps on hillsides —
  nothing follows the camera and winter worlds stay grass-free. Birds carry alpha-feathered three-segment wings and
  fingered primaries, wheel in loose per-species formation rings and bank into their turns.
- **Biomes with character.** A Blood forest-density field carves dense woods against open meadows and plains; the fifth
  realm, **Misty Mire**, floods lowlands into peat pools dotted with lily pads, cattail beds, dead snags and swollen
  swamp willows under cool low-lying mist.
- **Grounded camera & player.** Oriented-box and cylinder colliders keep walkers out of houses, fences, trunks, rocks
  and lamps; the fly camera lands on roofs or slides around walls instead of clipping inside them, and no camera mode
  can drop below terrain or water.
- **Sun that respects mountains.** A heightfield horizon marcher shades terrain, props and grass toward the sun, so
  low dawn/dusk light no longer leaks through distant ridges outside the local shadow map.

---

## Worlds

| Preset | Character | What you will see |
|---|---|---|
| **Alpine Dawn** | Golden-hour mountain valley | Snow peak, conifer forests, mossy ridges, a lake, carved river and three hillside/lowland villages |
| **Dune Sea** | Wind-carved desert coast | Sand ripples, sandstone crags, olive/broadleaf trees, adobe cottages with terracotta roofs |
| **Coastal Isles** | Lush island archipelago | Bright beaches, dense mixed forest, river, dirt roads, watchtower hamlets and a **coastal lighthouse** |
| **Snow Basin** | Frozen mountain basin | Snow-capped roofs, frosted pines, packed-snow lanes, cold mist and a watchtower outpost |
| **Misty Mire** | Flooded lowland swamp | Peat-dark pools with reflections, lily pads and cattails, buttressed swamp willows, dead snags and cool morning mist — shown in cinematic orbit too without a gray washout |

Every world is seeded — press **New world** in the HUD for a fresh island, settlement layout, road network and forest.

---

## Feature tour

### World generation (Blood → WASM)
- **513² heightfield** with domain-warped ridged crags, lakes, island/rim falloff, **carved rivers**, swamp shelf/pool
  shaping (`marsh`) and graded **settlement pads** (all folded into one pure `height_at`).
- **Terrain-aware site selection** picks three gentle lowland sites per seed with a deterministic search and
  best-candidate reserve.
- **Scatter** emits settlements first — timber cottages, thatched longhouses, wells, fence runs, lantern posts,
  crate stacks, watchtowers and coastal lighthouses — then clusters conifer/broadleaf/bush forests by a forest-density
  field so dense woods alternate with open meadows and plains. **Proximity scattering** rejects a tree candidate when
  any accepted tree lies inside a trunk/root exclusion radius that scales with both scales; snags, ferns, logs and
  boulders check trees and each other the same way. Forest floors get fern clumps, fallen logs and dead snags;
  **Misty Mire** adds swamp willows plus cattail beds, lily pads and snags; rocks and static grass fill the rest —
  roughly 1,400 lush world-fixed tussocks around the three settlements (cleared from lanes by the road mask) and
  lightweight hillside clumps, both skipped in Snow Basin. No grass pass follows the camera.
- **Road mask** (513² RGBA) is built from the Blood sites in JS: terrain-cost-routed lanes between villages, short
  lanes toward the shore, and cobbled village plazas.
- **Live runtime** (fixed 60 Hz): 140-bird three-species flocking around the main village, player physics against the
  heightfield (analog movement, sprint, crouch, jump), solar arc, wind and the gameplay layer; all streamed to the GPU
  every frame.
- **Gameplay layer** (`gameplay/`, deterministic Blood): 24 harvestable marsh-herb clumps around the plaza wells,
  bramble slimes in a home ring around every settlement, supply crates, restorative wells and a hall bounty board;
  3-slot inventory (Marsh Herb, Tonic, Wisp Ember), a three-stage village bounty chain that rewinds into a new loop,
  melee combat with hit flash/knockback/respawn, player damage/death/respawn and a full HUD. All rules run inside
  the fixed 60 Hz WASM tick — the renderer only reads the typed state arrays. Every action also appends a cue to a
  Blood-owned 8-slot sound event ring (state words 22–30).
- **Audio, voices, villagers & FX** (`audio/`, `npc/`, `fx/`, deterministic Blood): 26 one-shot cues, three seamless
  8 s ambience/music loops and six formant-synthesised villager voice archetypes rendered to 48 kHz PCM in Blood;
  18 villagers (Elder, Herbalist, Smith, Wayfarer, Child, Villager) stroll the three plazas, stop and turn to the player,
  hold timed speech states and pick context-aware line ids for the current bounty stage. Ichor droplets and ground
  stains are integrated at 60 Hz (gravity, terrain impact, stain ageing) and drawn as instanced low-poly props. All of
  it is original procedural content: zero audio or model files, no glTF loader or skeleton dependency.

### Rendering (retina — raw WebGL2)
- **Terrain**: 1024² tileable meadow/rock pattern maps + 512² detail map at multiple scales, **17 CC0 Poly Haven
  albedo layers (1K) and packed normal/roughness/AO maps (512²)** luminance-matched into each preset palette, with
  extra forest-floor, mossy-rock and swamp-peat overlays; triplanar cliff grain, sand wind ripples, snow glints, wet
  pebble banks, irregular Voronoi cobblestones, dirt lanes, road-aware snow and per-vertex splatting (grass / stratified
  rock / sand / snow) with PBR lighting and real roughness/AO.
- **Villages**: fully procedural geometry and materials — rough **White Plaster 02** limewash with soft trowel mottling
  and damp stains, irregular stone masonry with moss, timber framing with knots, staggered beveled roof shingles,
  layered thatch, plank doors with iron bands and studs, framed two-tier windows with linen curtains, slatted shutters
  hung clear of the joinery, timber **soffit boards** under every roof overhang, chimneys; **physical-scale projected
  UVs** for every building material (beam/plank grain, limewash, scanned stone blocks and roof tiles tile at a
  consistent texel density on walls, posts, doors, crates and curved wells instead of stretching one 0–1 UV across
  each face), **real normal maps + roughness/AO** combined with procedural bump mapping;
  desert adobe tinting; snow caps in winter; emissive windows and lanterns at dusk. Buildings switch to box/gable far
  LODs beyond ~135 m.
- **Nature & biomes**: 1K needle/leaf atlases drawn as distinct leaves and sprays on 10-tier conifers (40 bough
  cards), 13-cluster broadleaf crowns (39 leaf cards, sturdy tapered trunk with root flare and radial boughs) and
  buttressed **swamp willows** with drooping olive foliage. Leaf cards are double-sided, lit with **bent canopy
  normals**, crown-depth AO and **proximity light scattering** (inner leaves bounce sky light, outer tips glow
  backlit), with per-card wind flutter in colour and shadow passes. Understory adds a dedicated 1K arching **fern
  atlas**, dead snags, fallen mossy logs, cattails and lily pads with a water-lily flower. **Grass is world-fixed**:
  ~1,400 static three-variant tussocks around settlements (two tapered cards each, wind sway, root shading, backlit
  translucency) plus lightweight 512² stroke clumps on hillsides; ferns and grass are skipped in Snow Basin. No blade
  field or tussock ring follows the camera, so grass stays put as you move. Silhouette-card tree impostors take over
  past ~150–200 m. Dunes use the 1K Aerial Beach 01 ripple set; winter worlds get frosted trees, snow caps and sparkle.
- **Water**: multi-wave normals, Fresnel sky reflection, GGX sun glint + twinkling sparkle layer, layered shoreline
  foam, depth-based opacity (clear shallows → opaque deep), water depth writes, **clipped, softened planar
  reflections** that fade to analytic sky with distance.
- **Sky & atmosphere**: corrected zenith-to-horizon gradient, sun disk with a tight warm corona, an equirectangular
  cloud dome (360° seamless wrap using integer azimuth scales, so no vertical sky seam, planar pinch or flat zenith),
  sparse puffy clouds with shaded cores and sunlit edges sampled from a seamless 512² multi-channel density texture,
  moving cloud shadows, height fog with Henyey-Greenstein scattering, and sun shafts gated by real depth occlusion.
  Fog and aerial perspective use a sun-free `skyFog()` (no disk/corona), so looking toward the sun never paints a
  bright sun spot onto distant mountains, snow or roofs; Misty Mire uses cooler, lower-lying blue mist instead of a
  flat gray washout.
- **Post**: cinematic depth-of-field bokeh (walk and fly cameras are kept sharp so close-up wood/plaster inspection
  never blurs), volumetric height fog, half-res SSAO, energy-clamped soft-capped bloom chain, ACES filmic tonemap,
  cool-shadow/warm-highlight grade, vignette, subtle film grain, 2-tap crispness unsharp and FXAA. Terrain and
  material arrays use 8× anisotropic filtering.
- **Effects**: wispy **chimney smoke** eroded by noise, additive **lantern/lighthouse halos** at dusk, a mixed Blood
  flock of **swifts, gulls and soaring raptors** that circles the village on separate species orbits with individual
  slots on a rotating formation ring (spread out instead of swarming), banked turns, clamped climb angles, tail fans
  and alpha-textured three-segment wings with secondary fans, fingered primaries and species tinting; per-card **leaf
  flutter** and sway on foliage (main + shadow passes), wind on tussocks and reeds, wildflower variation, drifting
  clouds and moving water reflections.
- **Physics & camera safety**: fixed 60 Hz Blood heightfield movement with sprint and jump, plus oriented-box
  building/fence/log and cylinder tree/rock/lamp collision resolved inside the fixed step and written back to the
  Blood player state. Spawn picks a clear plaza spot every visit. The fly camera uses a collision sphere that slides
  around buildings and trunks and lands on roofs; cinematic and walk cameras are clamped above terrain and water, so
  the view never ends up inside a wall, trunk, roof or the ground.
- **Stability**: LOD hysteresis, shared shader clock, WebGL context-loss recovery, debounced window resize, fixed
  canvas backing store with FXAA upscale, one free `?gpu=1` GPU timer and `?res=1` full-resolution pin. The desktop
  launcher keeps browser vsync on (disabling it causes partial-frame tears on macOS).

### Gameplay (Blood truth + retina HUD)
- **Interaction**: walk up to a herb clump, supply crate, well or the hall bounty board and press `E`. Herbs are 24
  deterministic clumps in a ring around the three plaza wells; each settlement crate gives one Tonic once; wells
  restore vitality to full; the hall board posts a new bounty loop after the chain is cleared, regrowing herbs and
  crates while keeping upgrades and bag contents.
- **Inventory & quests**: three bag slots — **Marsh Herb** (+12 vitality on use, max 9), **Tonic** (+45 vitality,
  max 3) and **Wisp Ember** (slime loot, max 9). Bounty chain: gather 3 herbs (+1 Tonic) → cleanse 3 bramble slimes
  (+1 Tonic) → draw from the village well (+25 max vitality). Score, loop count and progress live in Blood state.
- **Combat prototype**: five **bramble slimes** per settlement (60 HP) hover around a home ring, aggro within 9.5 m,
  chase, hit for 7 damage on a 1.8 s cooldown and leash back home; two melee swings (3 m reach, cone check, 0.42 s
  cooldown) fell one, dropping a Wisp Ember, and it respawns 24 s later. Slimes are instanced wobbling glossy blobs
  with ember eyes, hit flash and a squash/bob vertex deformation; they are dynamic prop buckets (kinds 29/30) drawn
  by the existing prop shader with no shadow-cache invalidation. Player death shows a death card and wakes beside the
  plaza well after 2.5 s.
- **HUD & feel**: mission card, vitality bar, highlighted item slots with inline SVG glyphs, target/combat crosshair
  states, interaction prompt, toasts, hit marker, slash sweep, hurt vignette, death overlay and a subtitle strip for
  villager dialogue; the gameplay HUD only appears in Walk mode. The interface shares the site's Blood design system
  (black ground, crimson accent, IBM Plex Mono + Anton, flat hairline panels) and holds its spacing above the control
  bar at any width. Everything is DOM/CSS over the canvas (no `backdrop-filter`) and keyboard-first, with deterministic
  `gameplay`, `audio`, `npc` and `fx` test suites covering quests, inventory caps, enemy AI, damage, death/respawn,
  PCM synthesis determinism, dialogue context/timers and droplet integration.
- **Villagers, costumes & rig**: 18 villagers live around the three plazas — Elder, Herbalist, Smith, Wayfarer, Child
  and Villager, with 3 outfit colourways each. Near villagers (within 70 m) render as **real textured, skinned,
  animated characters** from the optional CC0 Quaternius pack: Peasant/Ranger outfits in male/female cuts with
  PBR albedo/normal/ORM maps, attached base heads, eyes, brows and hairstyles, 65-joint skeletal skinning and
  16 clips (`Idle_Loop`, `Idle_FoldArms_Loop`, `Idle_Talking_Loop`, `Walk_Loop`, `Yes`, `Jog_Fwd_Loop`, `Sprint_Loop`,
  `Crouch_Idle_Loop`, `Crouch_Fwd_Loop`, `Jump_Loop`, `Sword_Regular_A`, …) crossfaded per Blood NPC state
  (strolling → walk, attentive → greet/turn, talking → talk loop). `retina/models.js` is a raw-WebGL2 glTF 2.0
  loader + CPU animation sampler with joint matrices in an RGBA32F texture; `?nomodels=1` falls back to the original
  procedural cast (one merged sculpted mesh with role masks, hierarchical rig, gait/wave/talk gestures, fabric/skin
  rim), which also stays for far-away villagers as the LOD proxy. Each has a contextual 48-line script across four
  bounty stages, timed subtitles and formant voice barks; villagers step back to a 2.6 m personal bubble.
- **Movement & animation feel**: walk/jog 4.4 m/s, sprint 7.2 m/s, guard 2.5 m/s and crouch 2.2 m/s with smooth
  Blood-owned acceleration/deceleration and downhill ground sticking (no slope hopping). Clip playback speed now
  tracks real planar speed (jog/sprint/crouch), combo clips match their cooldowns (1.03×/1.12×/2.75×), enemy wind-ups
  and death/hit clips are time-matched, and the third-person player has a full `Death01` corpse. Feel effects: stride
  head bob (1P/3P), landing dip, attack lunge, hurt camera shake, smoothed Guard blend, surface footstep cadence and
  a touch joystick radial dead zone with edge sprint and single-finger look.
- **Combat only — hunt the raiders**: the game is now a pure melee hunt. Blood spawns 8 humanoid raiders around
  the village in escalating waves (`gameplay/gameplay.blood`): three archetypes (Raider, Brute, Skirmisher) with
  chase/flank AI, telegraphed sword wind-ups, hit reactions, stagger interruption and a full `Death01` kill pose.
  The player wields a visible longsword (third-person skinned weapon in hand + first-person viewmodel) with a
  3-hit combo (`Sword_Regular_A/B/C`, 28/32/50 damage, 1.1 s chain window) and Guard (`Sword_Block` /
  `Idle_Shield` pose, 78% frontal damage reduction). Herbs, bounties, wells, crates, item slots, villagers and
  dialogue are gone from the game loop; only blood, steel and the next wave remain. The character pack now ships
  23 clips (sword idle/combos/block, Death01, Hit_Chest, Hit_Knockback; 4.36 MB on disk).
- **Native iPhone app**: `ios/VesperaRealms` is a landscape-only Swift/UIKit `WKWebView` wrapper with a local
  `app://` scheme handler that serves the bundled web build offline (`web/` copied from `retina/` at build time).
  Generate with `xcodegen`, build to the connected device with `xcodebuild -allowProvisioningUpdates`, install with
  `xcrun devicectl device install app`. Installed and launched on the paired iPhone 13 Pro.
- **Two front ends, one engine**: `retina/play.html` is the actual game — a live-backdrop **lobby** with realm picker,
  New seed, Wardrobe/Controls/Sound, and **Enter the realm**; a clean in-game HUD (compact bounty, guided **First steps**
  checklist, vitality + 3-slot bar, pause menu with view/wardrobe/controls/realm switch); phones play in **landscape**
  (portrait shows a rotate gate). `retina/demo.html` keeps the original showcase HUD (presets, cinematic/fly modes, time
  slider, bottom bar) for demos and regression tests. Both share `renderer.js`.
- **Performance tiers**: `?q=high|med|low|auto`. Desktops default to **high** (2048 shadow, planar reflection, SSAO,
  full bloom, DPR cap 1.75); touch devices and iPhones default to **low** (1024 shadow, no planar reflection/SSAO,
  short bloom, DPR cap 1.5, lower prop/NPC draw distances, adaptive resolution 0.50–0.85 with fast drops and capped
  backing store). `?res=1` pins resolution; `?stats=1` shows the stats readout in game mode.
- **Battle-royale controls & 1P/3P person views**: Walk mode opens in a PUBG/Free Fire-style **third-person shoulder
  camera** (orbit + right-shoulder offset, wall/terrain collision, aim-to-shoulder zoom) showing the player avatar — a
  skinned Quaternius outfit mapped from the Wardrobe skin (Wayfarer, Ember Warden, Frostwatch, Gilded Hall) with idle /
  jog / sprint / crouch / jump / sword-swing clips. `V` or the **View** chip/button switches between third-person and
  first-person (first-person keeps the arm + blade viewmodel); the preference persists in `localStorage`
  (`vespera.view.v1`). Desktop mapping follows PUBG/Free Fire PC conventions: `WASD` move, mouse look (pointer lock, or
  click-drag fallback), **LMB fire** (hold to auto-swing), **RMB aim/ADS**, `Space` jump, `Shift` sprint, `C` crouch,
  `F`/`E` interact, `R` use item, `1`–`3`/`Q`/wheel slots. On touch devices a **floating joystick** (push to edge to
  sprint), **drag-to-look** and circular **Fire / Jump / Crouch / Aim / Use / Item / 3P** buttons appear above the
  bottom bar. Blood owns crouch (2.2 m/s, no crouch-jump; jumping stands up), analog stick scaling and sprint speed;
  `?touch=1`/`?touch=0` force the touch UI on or off. Camera colliders now carry absolute world heights, fixing fly/TPP
  wall clipping. Desktop LMB fire also works without pointer lock, `Esc` releases the mouse and opens the pause menu,
  Space is edge-triggered (no bunny-hop), arrow keys move, wheel works unlocked, and keys are ignored while a slider
  has focus.
- **First-person arm + blade skins**: a single static merged viewmodel (glove with finger ridges, forearm sleeve, beveled
  diamond-section blade, guard, pommel, emissive rune inlay) drawn once after post-processing in first-person view. It
  follows walk bob, breathing and the 0.42 s swing arc; the **Wardrobe** swaps sleeve/leather/metal/rune palettes and
  the HUD slash tint (and styles the third-person outfit).
- **Illusion-of-realism game feel**: dynamic contact shadows ground nearby villagers, slimes and the third-person
  player with one instanced quad batch (no shadow-map invalidation); projected DOM overlays add villager nameplates, damaged/nearby slime health bars,
  floating damage/heal/loot numbers and a kill flash — throttled to ~12.5 Hz with pooled elements, transform-only
  updates, distance/off-screen culling and a cached camera basis.
- **Ichor splatter FX**: melee hits launch 8 Blood droplets; cleanses launch 20 droplets plus three immediate ground
  puddles. Droplets arc under gravity, settle into stains where they land and fade cleanly; hit streaks and puddles are
  rendered as instanced crimson props (materials 34/35).

### Visibility & performance engineering
| Technique | What it saves |
|---|---|
| **Conservative terrain-horizon occlusion culling** (64-bin horizon map from radial heightfield rings) | Culls 400–800 hidden chunks + props; ~50% of triangles in ridge views; verified pixel-identical vs culling off |
| **Frustum culling** per pass + **front-to-back** ordering inside each terrain LOD | Draws only what is in view; early-Z rejects hidden terrain fragments |
| **Per-kind prop metadata** (cull bounds, far-LOD mesh + distance, hard draw distance, shadow flag) | Trees → silhouette cards at 200 m, buildings → box/gable LOD at 135 m, small props dropped at 115–165 m |
| **Sub-pixel prop culling** (<0.35 px footprint) | Removes tiny distant instances with no visible effect |
| **Water-plane frustum test** | Skips water shading and the planar reflection pass entirely when water is out of view |
| **Seabed chunk culling + reflection clipping** | Skips fully submerged chunks and keeps underwater geometry out of reflections |
| **Shadow-map caching + quantized focus** | Light focus snaps to an 8 m grid (12 m in cinematic) so the texel-snapped depth pass stays cached while walking/turning inside a cell; sun/cell changes re-render it; far/non-casting props drop out |
| **Horizon-map caching** | The 64-bin terrain horizon is rebuilt only after moving >1.5 m horizontally or >1 m vertically, not every frame while looking around |
| **Cheap low-sun horizon march** | `terrainHorizon` runs only below ~21° sun elevation, uses 4 steps and exits early when fully blocked |
| **Early tree LOD switch** | Conifers switch to 6-tri impostors at 125 m, broadleaf at 110 m and swamp willows at 90 m, cutting near-LOD leaf-card overdraw in villages and forests |
| **Sky-pixel early-outs** in SSAO / DOF / fog | Skips expensive loops on empty sky |
| **World-fixed grass scatter + road-mask culling** | Lush tussocks live only around settlements (≤30 m, drawn to 52 m), lightweight clumps up to 125 m, and both are cleared from lanes, plazas, snow and water; nothing pops in around the camera |
| **Boid compaction** | Uploads and draws only on-screen birds |
| **Adaptive resolution (safety net)** | Internal targets scale 100% → 75% floor only on genuinely slow GPUs; canvas never resizes |

**Measured on an M3 Pro (Retina 1622×1889, 100% resolution, single tab):**

| View | FPS | Triangles | Draw calls | Culled |
|---|---|---|---|---|
| Cinematic orbit (Alpine Dawn) | **120** | 80k | 16 | 425 |
| Alpine village (midday) | **89** | 114k | 31 | 73 |
| Alpine village (dusk + lamps) | **60+** | 114k | 32 | 73 |
| Misty Mire (midday, textured) | **60+** | 109k | 47 | 38 |
| Misty Mire (dusk + lamps) | **60+** | 109k | 47 | 38 |
| First-person walk (Misty Mire) | **60+** | 42k | 35 | 22 |

All five presets hold 60+ fps at 100% Retina (60 fps entries are vsync-capped; cinematic orbit reaches 120 fps). The
Blood runtime tick stays around **0.1–0.3 ms**. Quick readings swing with background GPU load from other browser
windows, so use one foreground tab with `?res=1&gpu=1`. The latest pass trims props to 2,830 in Alpine Dawn and 5,221
in Misty Mire and adds the runtime caches listed below, so it is lighter than the table's capture pass.

All five presets hold 60+ fps at 100% Retina (60 fps entries are vsync-capped on the test pass; the engine also hit 120
fps in cinematic orbit). The Blood runtime tick stays around **0.1–0.3 ms** with 3,178 props in Alpine Dawn and 5,871
in Misty Mire; background browser windows can skew quick measurements, so use one foreground tab with `?res=1&gpu=1`.

All five presets hold 60+ fps at 100% resolution on Retina (measured on a quiet 120 Hz display; `?gpu=1` timer enabled
during the run); the Blood runtime tick stays around **0.1–0.3 ms** with 1,694 props in Alpine Dawn and 3,471 in
Misty Mire.All five presets hold 60+ fps at 100% resolution (measured on a quiet 120 Hz Retina display, vsync-capped at 120 fps);
the Blood runtime tick stays around **0.1–0.2 ms** with 6,029 props in Misty Mire.

---

## Architecture

```text
┌───────────────────────────── BLOOD (brain, compiled to WASM) ─────────────────────────────┐
│  math → ecs → sim → physics → particles → render   (deterministic organs, property-tested) │
│                                                                                            │
│  world:  f32 noise → heightfield → rivers → village pads → scatter → presets               │
│  runtime: 60 Hz flock + player physics + solar arc + wind                                  │
│  gameplay: interaction + inventory + bounty quests + slime combat (state/nodes/enemies)    │
│  bridge:  @export world / runtime / gameplay (state, nodes, enemies, step, attack, act)    │
└───────────────────────────────────────────┬────────────────────────────────────────────────┘
                                            │ typed buffers in WASM linear memory
┌───────────────────────────────────────────▼────────────────────────────────────────────────┐
│  retina (GPU backend, WebGL2)                                                              │
│  world.wasm → heightfield mesh + terrain LODs + instanced props + roads + FX + preset      │
│  shadow depth → planar reflection → HDR scene (sky, terrain, props, grass, FX, water)      │
│  → SSAO → bloom → composite (DOF, volumetric fog, shafts, grade) → FXAA → canvas           │
└────────────────────────────────────────────────────────────────────────────────────────────┘
```

Why two cores? Blood's own `pkg/ui` canvas rasteriser is capped at 128 triangles / 256 strokes per frame — ideal
for the native `studio` vector host, physically impossible for realistic 3D. Letting Blood own simulation and world
truth while WebGL2 paints gives full GPU capability with deterministic, testable gameplay logic.

See **[ARCHITECTURE.md](ARCHITECTURE.md)** for internals and **[AGENTS.md](AGENTS.md)** for the AI/contributor cookbook.

---

## Packages

| Package | Language | Purpose |
|---|---|---|
| `math` | Blood | Q8 fixed-point math, `Vec3`, SplitMix64 `Rng`, deterministic noise / fbm |
| `ecs` | Blood | Generational `Entity`/`Registry`, O(1) sparse-set `Storage<T>` |
| `sim` | Blood | Fixed-step `Clock`, deterministic event `Bus`, commands, input, timelines |
| `physics` | Blood | Q8 bodies, spatial-hash broadphase, sphere/AABB/ray collision, impulses |
| `particles` | Blood | SoA dense particle pool, deterministic emitters, packed sprites |
| `render` | Blood | Q8 camera/projection, Gouraud frame, primitives, 5×7 vector font |
| `world` | Blood | Terrain, rivers, settlement sites, presets, scatter, biomes |
| `runtime` | Blood | Live 60 Hz flocking, player physics, solar arc, wind |
| `audio` | Blood | Procedural 48 kHz PCM synth: 26 cues, 3 seamless ambience/music loops, 6 formant voice archetypes |
| `fx` | Blood | Deterministic ichor droplet/stain simulation with gravity, terrain impact and ageing |
| `npc` | Blood | 18 plaza villagers: roster, stroll/attention/talk states, contextual line selection, speech timers |
| `gameplay` | Blood | Interaction, 3-slot inventory, bounty quests, bramble-slime combat, HUD state, sound-event ring |
| `bridge` | Blood | WASM exports for world + runtime + gameplay + audio + fx + npc |
| `site` | Blood | Landing page rendered by Blood via `anomalyco/blood-web` (views, Tier 1 ops, WebGL2 fluid hero) |
| `retina` | WebGL2 / JS | GPU backend: terrain, props, water, sky, FX, post, HUD, gameplay UI |
| `studio` | Blood | Native `pkg/ui` host + vector showcase scene |

---

## Quick start

```sh
# 1. Blood toolchain (requires the Blood compiler on PATH)
export PATH="/opt/homebrew/opt/lld/bin:$HOME/.blood/bin:$PATH"

# 2. Build the WASM brain and verify the organs
blood check && blood test && blood lint
blood build bridge --target wasm32-unknown-unknown --emit cdylib -o retina/world.wasm

# 3. Play — or simply run `make desktop` for a vsynced Chrome/Brave app window
cd retina && python3 -m http.server 5181
# open http://localhost:5181/            (Blood-built landing page)
# open http://localhost:5181/play.html   (actual game: lobby → first steps)
# open http://localhost:5181/demo.html   (showcase HUD for demos/tests)
```

```sh
make desktop   # dedicated GPU app window; opens straight into a village-ready world
make dev-check # check → build WASM → test + lint in parallel (Blood cache stays single-owner)
make check test lint world   # sequential alternative
make textures PH_SRC=/path/to/polyhaven-jpgs   # parallel 1024² albedo + packed mat pack (uses every core)
make site         # rebuild the landing page with Blood itself (site/app on blood-web)
make run-studio   # native Blood pkg/ui vector showcase
```

**Using all cores locally:** `JOBS` defaults to `sysctl -n hw.ncpu` (11 logical cores on the M3 Pro). `make dev-check`
runs check → WASM build → test + lint in parallel (Blood's incremental cache is single-owner, so concurrent builds
must not race), while `make textures` encodes all 32 WebPs through a `ProcessPoolExecutor` and
`scripts/pack-textures.py --jobs N` scales to the machine. Texture builds, GIF/MP4 encoding, tests and preview captures
are independent and can run side by side during development.

### Game (play.html) & showcase demo (demo.html)
- **Lobby** — live realm backdrop; pick one of five realms (Alpine Dawn, Dune Sea, Coastal Isles, Snow Basin, Misty
  Mire), **New seed**, open Wardrobe/Controls/Sound, then **Enter the realm**.
- **First steps** — entering the game spawns you in the village plaza in third-person shoulder view and walks through a
  seven-step checklist (Move, Look, Sprint, Jump, Strike, Guard, Slay a raider) that ticks off as you play; skip at any
  time, complete once and it stays hidden (replay from the pause menu). Touch devices play in **landscape**.
- **HUD & pause** — compact raider-wave panel (wave, raiders left, nearest raider distance, kills), vitality +
  Longsword chip (Guard indicator), crosshair, raider health bars with wind-up warning, floating combat text and blood
  FX; top-right **Menu** (or `Esc` / releasing mouse lock) opens pause: Resume, View 3P/1P, Wardrobe, Controls, First
  steps, realm switch, New seed, Sound and Return to lobby. Player death respawns at the plaza after 3 s; clearing a
  wave starts the next, stronger one after 4 s.
- **Desktop mapping** — `WASD` / arrows move, mouse look (pointer lock or click-drag), **LMB** sword strike (hold to
  chain combos), **RMB** hold Guard, `Space` jump, `Shift` sprint, `C` crouch, `V` 3P/1P, `M` mute, `Esc` pause.
  **Touch mapping** — left joystick (edge sprints), drag-look, circular Fire/Guard/Jump/Crouch/1P–3P buttons,
  top-right Menu.
- **Demo HUD (demo.html)** — original showcase controls: presets, Cinematic/Walk/Fly, Time slider, Seed, Sound,
  View, Controls, Wardrobe; same engine, same world, same gameplay rules. Use it for demos and tests.
- **Sound** — press `M` to mute; the **Sound** button opens master/effects/ambience/music/voice sliders, subtitle toggle
  and mute. All effects, loop beds and villager voice barks are synthesised in Blood; sound unlocks on the first click
  or key press and settings persist in `localStorage`
- **Wardrobe** — open **Wardrobe** to equip one of four original outfit + blade skins (Wayfarer, Ember Warden,
  Frostwatch, Gilded Hall) for the first-person arm and sword and the third-person outfit; selection persists and
  tints the slash trail
- **Fly** — free camera, `WASD` + `Space` / `Ctrl`, `Shift` boost
- **Time** — drag the sun across the day (4h–21h solar arc)
- **New world** — reseed terrain, settlements, roads and forests
- Debug: `?q=high|med|low|auto` quality tier, `?res=1` pin 100% (within tier DPR cap, disables adaptive scaling), `?gpu=1` GPU timer, `?stats=1` show stats in game, `?noocc`, `?nocull`, `?nowater`, `?noreflect`, `?nograss`, `?noao`, `?notex`, `?nofoes` (hide slime visuals for landscape shots), `?noaudio` (disable Web Audio completely), `?nomodels` (procedural villager fallback + 1P only), `?touch=1` / `?touch=0` (force touch controls)
- Console: `window.VESPERA` exposes camera/world/heightAt/freeze/occlusion/player/teleport helpers plus
  `game()` (state, enemies, nodes, npcs, fx, current interaction target), `audio()` (engine debug state),
  `models()` (pack/rows/clips), `view()` / `setView('tpp'|'fpp')`, `controls()` (joystick/aim/crouch/fire state),
  `quality()` (tier/res/disables), `experience()` / `lobby()` (lobby, pause, tutorial state) and `dismissTutorial()`

---

## Blood is the brain

The simulation core is ordinary Blood (not a custom runtime): fixed-point Q8 math and integer hashing in
`math`/`sim`/`physics`/`ecs` it is property-tested (`51` tests), and the world/runtime/gameplay/audio/fx/npc code is compiled by the
standard Blood compiler to a WebAssembly cdylib. The bridge exposes bounds-checked slices so the backend cannot read
or write out of range.

```blood
@export("vespera_sites")
pub fn sites(preset_id: i64, seed: u64, mut out: [f32]) -> u64 { ... }
```

## Testing

```sh
make check   # blood check
make test    # 51 tests — math, ECS, sim, physics, particles, render, world, runtime, gameplay, audio, fx, npc
make lint    # 0 findings
```

## Assets & credits

- **Texture pack**: 17 CC0 materials from [Poly Haven](https://polyhaven.com) — Leafy Grass, Rock Face 03, Coast Sand 01,
  Snow 02, Cobblestone Floor 08, Brown Mud 02, White Plaster 02, Stone Wall 04, Roof 09, Thatch Roof Angled, Dark Wood
  (doors/crates), Rough Wood (structural timber beams), Bark Brown 02, Forest Ground 04, Brown Mud Leaves 01, Mossy
  Rock, Aerial Beach 01. Ships as 1024² albedo WebPs plus packed 512² normal/roughness/AO WebPs (~7.5 MB total),
  built in parallel by
  `scripts/pack-textures.py` / `make textures`. Authors and source URLs:
  [`retina/textures/README.md`](retina/textures/README.md).
- **Character pack**: 4 CC0 skinned GLB characters (Peasant/Ranger × male/female, 3 colourways) + 23 shared animation
  clips from Quaternius's *Universal Base Characters*, *Modular Character Outfits – Fantasy* and *Universal Animation
  Library 1 & 2* Standard packs (≈ 4.08 MB on disk, 2.33 MB gzipped). Built by `scripts/build_character_pack.py` /
  `make models`; sources, modifications and credits: [`retina/models/CREDITS.md`](retina/models/CREDITS.md).
- **Full asset-source guide**: [`docs/ASSETS.md`](docs/ASSETS.md) — where to get more CC0 PBR textures, models,
  HUD/audio assets (Poly Haven, ambientCG, ShareTextures, 3DTextures, OpenGameArt, Kenney, Quaternius, Freesound…),
  a Poly Haven audit (why each bundled texture set won, CC0 model references and per-realm **HDRI** picks such as
  `the_sky_is_on_fire`, `cape_hill`, `kiara_1_dawn`, `goegap`, `snowy_field` and `spruit_sunrise`) and the licensing
  rules for contributing them. Paid libraries such as **GameTextures.com** and
  **Textures.com/library** are quality references only and cannot be redistributed in an open-source repo — use the
  CC0 equivalents above.
- Everything else (geometry, shaders, textures generated at startup, HUD, procedural audio/voices, procedural
  villagers and FX, the glTF loader) is original MIT code. **No audio or voice files are bundled** (all sound, barks
  and dialogue are generated at runtime from Blood and WebGL2), and the character pack is optional — `?nomodels=1`
  removes it and the procedural cast returns.

## Status & honest limits

This is a serious, complete engine foundation and a genuinely playable world showcase — not a finished AAA title.
It already delivers deterministic procedural worlds, clustered forests and plains, a full swamp realm, villages,
roads, rivers, snow, deserts, wildflowers, a solar day cycle, horizon-accurate low sun, dusk lighting, water
reflections, effects, an animated sunset-over-water hero, a deterministic gameplay loop (herb gathering, bounties,
bramble-slime melee combat, villagers with contextual dialogue, procedural audio and ichor splatter) and 60–120 fps at
full resolution.
The art direction is **stylised-realistic procedural with real CC0 PBR materials and skinned CC0 characters**:
trees, rocks, buildings, birds and props are still original generated geometry and painted sprites, so it is not
photoreal AAA. Reaching that last mile needs hero environment meshes, 4K texture sets, more enemy/creature models,
recorded or TTS voice packs, deeper quests and netcode — the dual-core split is designed so each can be added without
touching the simulation or renderer core.

## Roadmap
- [ ] Cascaded sun shadows + screen-space global illumination / reflections for buildings
- [x] Procedural audio cues, seamless ambience/music loops, formant voice barks and subtitle settings (zero files)
- [x] Deterministic villagers, contextual dialogue, trail/attention states and ichor splatter FX
- [x] Role costumes, hierarchical procedural rig, wave/talk gestures, contact shadows, nameplates/health bars/floating text
- [x] First-person arm + blade viewmodel with four original Wardrobe outfit/blade skins
- [x] PUBG/Free Fire-style controls: touch joystick + drag-look + action buttons, WASD/mouse fire/aim/crouch/view, analog movement, 1P/3P shoulder camera & skinned third-person player
- [x] Optional CC0 skinned glTF character pack (4 outfits × 3 colourways, 16 clips, raw-WebGL2 skinning loader, `?nomodels=1` fallback)
- [ ] Recorded/TTS voice pack and additional creature models
- [x] PBR material maps for terrain and buildings + heightfield horizon sun shadows
- [x] Proximity-aware scatter, bent-normal leaf cards, lush grass tufts, fern atlas and feathered bird wings
- [x] Forest/plains clustering, Misty Mire swamp realm, understory props, world-fixed grass and feathered birds
- [x] Moving-sun timelapse in the tour GIF
- [ ] Weather system (rain, wet surfaces, snow accumulation over time)
- [x] Gameplay layer: interaction, inventory, quests, combat prototype
- [ ] Headless deterministic replay + netcode transport

The procedural foundation of **[docs/AUDIO_CHARACTERS.md](docs/AUDIO_CHARACTERS.md)** is implemented: Blood-synthesised
sound, ambience, voices, villagers, dialogue and ichor FX. The document also tracks the next layers — optional CC0
recorded sound packs, TTS/recorded voice lines, rigged skeletal characters, weather, gamepad and replay/netcode — with
sources, licensing and delivery order.

## Contributing

Issues and PRs are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). Keep the dual-core rule: simulation truth lives
in Blood, presentation in `retina`; third-party binary assets must be CC0/CC-BY, documented in `docs/ASSETS.md`, and
optional (the `?notex=1` procedural path must always work).

## License

MIT © VESPERA Engine contributors — see [LICENSE](LICENSE).

<div align="center">

**If you find this interesting, a ⭐ helps more people discover it.**

</div>
