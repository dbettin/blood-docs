# BLOODSTREAM

**A bloody tower defense, written in Blood.**

[![From the trailer: the fifteen fusions, the words "a bloody tower defense" in letters full of blood, and a fight in the veins](docs/trailer.webp)](https://github.com/rickthegreatest/bloodstream/releases/latest/download/bloodstream.mp4)

**[Watch the trailer](https://github.com/rickthegreatest/bloodstream/releases/latest/download/bloodstream.mp4)** (92 seconds, with sound) ·
**[Download for Mac](https://github.com/rickthegreatest/bloodstream/releases/latest/download/Bloodstream.zip)**

A tower defense inside a human body. Invaders ride the bloodstream towards the heart; the immune
cells you grow along the vessels are all that stands in the way. Only cells fight: there are no
powers and nothing to click on in a fight. The heartbeat drives the blood, the cells and the music.

Every line of the game is [Blood](https://blood-lang.org): simulation, renderer, lettering,
synthesiser, icon, window handling. No shaders, no game engine, no images, no sound files. It
talks to macOS itself for the window, the mouse and the speakers.

The trailer is Blood too: [the game films itself](src/film.blood). Camera, focus, titles and music
are all in there, on one heartbeat from start to end, and every scene washes into the next. The
pictures on this page are frames it saved. Only packing them into a video file is done by another
program.

| | |
|---|---|
| ![The Cut: the veins of an arm, with valves that hold up blood and invaders](docs/cut.jpg) | ![The Lungs: three veins full of viruses at once](docs/lungs.jpg) |
| ![The Heart: veins from the arms, from below and from a lung run into it](docs/heart.jpg) | ![The cell book, with all fifteen fusions](docs/cell-book.jpg) |

## How real is it?

The heart is a 3D model, sculpted in Blood. When a level opens, the model itself is moved through
sixteen moments of a heartbeat and lit anew in each; in play they flow into each other. It follows
measurements in healthy people where they exist, and the tests hold it to them:

- **The beat.** Ventricles, a rest, then the atria: the timing and the way of the valves were followed
  through [an MRI scan of a beating heart](https://commons.wikimedia.org/wiki/File:4-CH_cine_normal.gif)
  (by Doregan, CC BY-SA 4.0). The heart pumps mostly by pulling its valves towards the tip, about
  [14 to 16 mm on the left](https://portal.research.lu.se/en/publications/atrioventricular-plane-displacement-is-the-major-contributor-to-l/)
  and [23 to 24 mm on the right](https://iris.cnr.it/handle/20.500.14243/424021),
  [down, to the left and forwards](https://pubmed.ncbi.nlm.nih.gov/16524092/). Tip and base
  [wring in opposite ways](https://pmc.ncbi.nlm.nih.gov/articles/PMC4310464).
- **The volumes.** The whole heart [shrinks by only some 8%](https://www.scilit.net/publications/8b3b04409c8dc51550aca1fb1bafcce2),
  because the atria fill while the ventricles empty. The right atrium
  [lets go of 56% of its blood](https://pmc.ncbi.nlm.nih.gov/articles/PMC5056480/), and the artery to the
  lungs [grows by some 42% in cross-section](https://pmc.ncbi.nlm.nih.gov/articles/PMC4778312/).
- **The blood.** It enters in [two surges, of about 46 and 27 cm/s, with a little flowing back](https://pubmed.ncbi.nlm.nih.gov/3668102/).
  Blood from the body is dark; [blood from the lungs](https://my.clevelandclinic.org/health/body/23242-pulmonary-veins) is bright.
- **The veins.** The Cut is an arm: the cephalic vein up the thumb side, at the elbow
  [the median cubital vein](https://en.wikipedia.org/wiki/Median_cubital_vein) crossing to
  [the basilic vein](https://www.ncbi.nlm.nih.gov/books/NBK546676/), and the two meeting again near the
  armpit. In The Lungs the veins of the upper and middle lobe
  [only ever join](https://radiopaedia.org/articles/pulmonary-vein?lang=us), into one that leaves for
  the heart. In The Heart the [veins of both sides](https://en.wikipedia.org/wiki/Brachiocephalic_vein)
  meet above it in the superior vena cava, the inferior vena cava comes from below, and a vein of the
  left lung from the side. In all of them blood runs towards the heart.
- **The valves.** Arm veins have them: two flaps that let blood through to the heart and not back. They
  keep the rhythm [filmed in twenty people](https://pubmed.ncbi.nlm.nih.gov/14603200/): 0.27 s opening,
  0.65 s open, 0.41 s closing, 0.45 s shut. A shut valve holds up blood and invaders alike.

And where the game wins: real veins bend far less, a pulse crosses the body far quicker than here,
blood holds far more red cells, valves hold invaders up longer than they would, and nothing in you
shoots lightning.

## Play

[Download it](https://github.com/rickthegreatest/bloodstream/releases/latest/download/Bloodstream.zip),
unzip it and open `Bloodstream.app`. It needs a Mac with Apple silicon and macOS 15 or newer.

The app is not signed with an Apple developer account, so macOS stops it the first time. Close that
message, go to System Settings > Privacy & Security, scroll down and choose Open Anyway. Or build it
yourself (below); then there is no message.

| | |
|---|---|
| 1 to 8, or click a card | pick a cell, then click in the tissue near the stream |
| click a cell | open its panel |
| U, I, O | the choices in that panel: grow, pick a path, fuse |
| T | whom it attacks: first, last, strongest, closest, weak to it |
| X | sell (all your energy back if it has not attacked yet) |
| Enter | send the next wave (early gives extra energy) |
| Space | freeze time; you can keep building |
| Tab | 1x, 2x, 4x speed |
| B | the cell book: every match and every fusion |
| P / M / F | pause / sound / full screen |
| right click, Esc | put the cell back |

## Rules worth knowing

- **Arrows.** Between waves, gold arrows in a vein show where the next one comes in. Red ones warn of
  a new way in, two waves ahead.
- **Valves.** In The Cut they keep shutting, and invaders bunch up behind them: a good place for a cell.
- **Shapes.** Neutrophil and macrophage beat bacteria (triangle), B cell and killer T beat viruses
  (hexagon), platelet and mast cell beat parasites (square): 50% more damage. Each pair is 30%
  weaker against one other shape. Nothing is ever immune.
- **Paths.** The last growth step is a choice between two, and it is final.
- **Fusing.** Put two different cells right beside each other and grow both to three dots. A gold
  plus appears between them: click it, and the two become one of fifteen new cells, with the better
  match of both. With several partners you pick one; a cell fuses only once.
- **Savings.** Unspent energy pays 3% after every wave, up to 45. Marrow pays every wave too.
- **Memory.** After waves 3, 7, 11 and 15 you choose one of three lasting bonuses.
- **Endless.** After wave 20 you can keep your defence and see how far it holds.

## Build

With Blood 0.0.26 installed:

    export PATH="$HOME/.blood/bin:$PATH"
    blood build bloodstream.main --release -o bloodstream-dev
    ./bloodstream-dev pack bloodstream-dev Bloodstream.app
    codesign --force -s - Bloodstream.app

`blood test src/game_tests.blood --release` and the other `src/*_tests.blood` files check the
rules, the buttons, the sound, the pacing and the difficulty.

To film the trailer, let the game write its frames to an encoder and its sound to a file. Add
`quick` after the sound file for a small, fast version:

    ./bloodstream-dev film sound.pcm | ffmpeg -f rawvideo -pix_fmt bgra -s 1920x1080 -r 60 -i - silent.mp4
    ffmpeg -i silent.mp4 -f s16le -ar 48000 -ac 2 -i sound.pcm -c:v copy bloodstream.mp4

What changed between versions is in [CHANGELOG.md](CHANGELOG.md); to report a security problem, see
[SECURITY.md](SECURITY.md).

## Licence

[MIT](LICENSE)
