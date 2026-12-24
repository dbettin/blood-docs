<p align="center">
  <a href="https://github.com/Adolanium/the-last-elevator/releases/latest">
    <img src="docs/preview.webp" width="100%" alt="Nine seconds of the film: a bearded man rides an elevator out of the building, off the planet and into a very large duck">
  </a>
</p>

<h1 align="center">THE LAST ELEVATOR</h1>

<p align="center">
  A 45-second film about a man, a red button and a cup of coffee.<br>
  Every frame is computed by a path tracer written in <a href="https://blood-lang.org">Blood</a>.
</p>

<p align="center">
  <a href="https://github.com/Adolanium/the-last-elevator/releases/latest"><b>Watch the film</b></a>
  &nbsp;·&nbsp; <a href="#run-it">Run it</a>
  &nbsp;·&nbsp; <a href="#how-a-frame-is-made">How a frame is made</a>
  &nbsp;·&nbsp; <a href="#what-is-not-blood">What is not Blood</a>
</p>

<br>

There is no game engine, no 3D package, no imported model, no texture file, no font file and no footage in
this repository. The lobby, the city, the clouds, the planets, the black holes and the duck are all code.

<table>
  <tr>
    <td width="50%"><img src="docs/lobby.jpg" alt="A bald, bearded man in a marble lobby under a glowing sign"><br><sub><b>Floor 1.</b> Monday.</sub></td>
    <td width="50%"><img src="docs/rooftop.jpg" alt="The roof of an office tower bursting open behind a pigeon"><br><sub><b>Roof.</b> The pigeon was here first.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/orbit.jpg" alt="An elevator car glowing red above the clouds at the edge of space"><br><sub><b>Leaving Earth.</b> Still no coffee.</sub></td>
    <td><img src="docs/court.jpg" alt="Elevator doors opening on a cosmic courtroom, the floor sign reads 404"><br><sub><b>Floor 404.</b> A court with jurisdiction over everything.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/recursion.jpg" alt="A spiral of elevators inside elevators, each with a man in it"><br><sub><b>Recursion.</b> No base case.</sub></td>
    <td><img src="docs/billiards.jpg" alt="The planets racked like billiard balls with the moon as the cue ball"><br><sub><b>The break.</b> Eleven bodies, elastic collisions.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/holes.jpg" alt="Two black holes with glowing discs, one pulling matter from the other"><br><sub><b>Two black holes.</b> Light bent along integrated geodesics.</sub></td>
    <td><img src="docs/duck.jpg" alt="A planet-sized rubber duck coming out of a tear in space"><br><sub><b>Unhandled exception.</b></sub></td>
  </tr>
</table>

## The passenger

<img src="docs/gerald.jpg" width="100%" alt="Character sheet: the passenger from the front, three-quarter, side, and standing with his hands in his pockets">

He is a set of distance fields with 56,000 strands of beard. He has one facial expression and a budget of three
millimetres of eyebrow, which the film spends all at once. The film never says his name. The code calls him Gerald.

| | |
|---|---|
| Picture | 1920×1080, 24 fps, 2.39:1 inside black bars, 1,080 frames |
| Sound | 48 kHz stereo, mixed to −16 LUFS, true peak below −1 dBTP |
| Code | 8,800 lines of Blood, 18 tests |
| Render time | About four hours on an M4, CPU only |

## Run it

You need Blood 0.0.19, Clang 16 or newer (Blood links with it) and `ffmpeg`.

```sh
./make_film.sh draft     # 640×268, for timing and staging
./make_film.sh preview   # 960×540
./make_film.sh final     # 1920×1080, about four hours on an M4
```

The recordings on the soundtrack are licensed and not in this repository. Without them the script takes the
sound from the finished film, so put `the_last_elevator.mp4` from the
[releases page](https://github.com/Adolanium/the-last-elevator/releases/latest) in this folder first.

The script builds the program, mixes the sound, renders the frames and encodes the film. Stop it whenever
you like: a frame is written under a temporary name and renamed when it is whole, finished frames are
skipped, and the next run carries on.

The parts on their own:

```sh
blood build -o out/elevator --opt 3

./out/elevator render final 0:1080 out/film_final   # a range of frames, into a folder
./out/elevator render preview 583:613 out/look      # one shot
./out/elevator frames still out/stills 60 490 760   # single pictures in 4K, if you want them
./out/elevator sound out/sound.wav 16               # the mix, at -16 LUFS (needs the recordings)
./out/elevator sound out/band.wav 16 band           # only the band (needs the recordings)
./out/elevator gerald face                          # the character turntable

./encode.sh out/film_final out/sound.wav the_last_elevator.mp4
```

Checks:

```sh
blood test --release    # 18 tests
blood check
blood lint
```

## How a frame is made

A shot is a pure function from its own clock to a `Stage`: instances, lights, a camera and a grade.
Nothing is carried over from one frame to the next, so any frame can be rendered alone, in any order, and
comes out the same bytes every time.

This is a whole shot, the one where he notices the button:

```rust
priv fn shot_eyes(mut w: World, mut k: Kit, mut st: Stage, mut g: Grade, t: f32, gl: f32) {
    let c = CarPose { front: false, ..CarPose.idle(k.car) }
    let p = Pose.stand(move_by(0.0, 0.0, -0.10), gl)
    let a = smooth(0.22, 0.34, t)
    p.look_x = 0.42 * a
    p.look_y = -0.20 * a
    p.yaw = 0.05 * smooth(0.25, 0.8, t)
    inside(mut w, mut k, mut st, c, p)
    st.lights.push(rect_light(v3(0.7, 1.45, 1.6), v3(0.4, 0.0, 0.2), v3(0.0, 0.4, 0.0), v3(1.0, 0.9, 0.8) * sp(6.0), false))
    st.lights.push(rect_light(v3(-0.25, 1.62, 1.1), v3(0.10, 0.0, 0.0), v3(0.0, 0.16, 0.0), v3(1.0, 0.95, 0.9) * sp(7.0), false))
    face_lights(mut st, v3(0.0, 1.7, 0.0))
    st.cam = camera(v3(0.02, 1.715, 0.62), v3(0.0, 1.712, 0.0), 26.0)
    st.cam.lens = 0.004
    st.cam.focus = 0.62
    g.exposure = 1.5
}
```

And this is the way from there to a picture:

```
film/shots.blood      the cut: which shot owns which frame
      |
film/act_*.blood      the shot: poses, camera, light, physics at time t
      |
render/scene.blood    a Stage of instances over a World of meshes and paints
      |
render/path.blood     paths through it, 8 to 24 a pixel
      |
render/film.blood     denoise, focus, bloom, tone curve, grain, captions
      |
f00000.png
```

| Folder | What is in it |
|---|---|
| `core/` | Vectors on `simd<f32, 4>`, transforms, hashing, Owen-scrambled Sobol samples, noise |
| `geo/` | Distance-field sculpting, surface nets, mesh generators, strands, a four-wide SIMD ray tree |
| `render/` | Materials, light sampling, the path tracer, denoiser, film development, the stroke typeface |
| `cast/` | The passenger (sculpt, skin, eyes, hair, rig, cloth), one pigeon feather by feather, one duck |
| `sets/` | Elevator car, lobby, office, tower and city, atmosphere and cosmos, courtroom, kitchen |
| `film/` | The shots, act by act, and the cut |
| `sound/` | Mixing desk, synthesizers and the cue sheet |
| `docs/` | Pictures for this page, all of them frames from the program |

### Renderer

<img src="docs/views.jpg" width="100%" alt="The same elevator as a wireframe, as surface normals, as an untextured build, and finished">

- Unidirectional path tracing with light sampling and multiple importance sampling. A coarse scouting pass
  first finds which lights each part of the picture can see, so hidden ones cost nothing.
- Anisotropic GGX metal, clear coat, sheen, diffusion under skin, fibre scattering for hair, thin glass.
- Motion blur from moving instances, depth of field from a real lens, single-scattering haze.
- Volumetric clouds and atmosphere, fire, dust and plasma. Black holes bend camera rays, by integrated
  geodesics for the pair and by the thin-lens equation for the last one.
- Adaptive sampling, then an edge-aware wavelet filter that leaves texture alone because it works on light,
  not on colour. Outlines are averaged after the tone curve, so a dark sleeve against a bright wall
  stays smooth.
- Filmic tone curve, bloom, anamorphic streaks, lens fringing, vignette and grain.
- The wireframe, the untextured build and the recompile wipe are real views of the same scene.

### Animation and physics

<img src="docs/pigeon.jpg" width="100%" alt="A colossal pigeon with iridescent feathers looking into the elevator from open space">

Poses are curves over time. The beard hinges at the chin and ripples toward its tip, the planets are an elastic
collision simulation of 11 bodies, and debris follows ballistic paths with drag and spin. The camera shakes
with the same noise that bends the walls.

### Sound

Cues are placed against shots, not against the clock, so the mix follows the cut when it moves. Chimes,
notification, floor blips, sub-bass impacts, wind, engine roar, voids and the recompile are synthesized.
The desk gives the tune a perspective for each place (a ceiling speaker, open air, vacuum), and keeps it
audible: while the band plays, the effects give up the melody's frequency range within 70 ms of an impact.

## What is not Blood

Stated plainly, so that nobody has to guess:

- **ffmpeg** encodes the finished frames and the finished mix. It was also used once, to trim and
  resample the recordings.
- **Clang** is the linker and back end the Blood toolchain needs.
- **`image` and `audio`**, from the Blood repository and written in Blood, provide PNG encoding, WAV reading and
  writing, filters, the phase vocoder and loudness metering. Versions are pinned in `package.lock`.
- **Recordings.** The tune, the voice of the court and the recorded effects come from Higgsfield: its Epidemic
  Sound library and its audio generators. They remain under those services' terms, so the files are not in this
  repository. The program expects them in `sound/samples/`, under the names in `sound/cues.blood`. Pitching,
  layering, timing, rooms and mixing are done here.

## Limits

- It is a CPU renderer. There is no GPU path.
- Light bounces at most four times.
- The program is built for this film: shots are code, and there is no scene file format.
- Determinism was tested on one machine. Another CPU may round differently in the last bit.

## License

[MIT](LICENSE), for everything in this repository. The film's soundtrack is not covered: its recordings stay under
the terms described in [What is not Blood](#what-is-not-blood).

---

<p align="center"><sub>An independent project, not affiliated with Anomaly, who make Blood and lent the lobby its name without being asked.</sub></p>
