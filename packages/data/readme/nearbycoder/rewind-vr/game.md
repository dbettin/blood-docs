<img src="assets/icon.svg" width="72" height="72" alt="">

# Be Kind, Rewind

[![A regular waits at the counter while a gloved hand holds up her movie](public/images/cover.png)](https://nearbycoder.github.io/rewind-vr/play.html)

[Play now](https://nearbycoder.github.io/rewind-vr/play.html) · [Browse the catalog](https://nearbycoder.github.io/rewind-vr/) · [Tour the store](https://nearbycoder.github.io/rewind-vr/play.html?tour=1) · [Watch the trailer](https://nearbycoder.github.io/rewind-vr/trailer.mp4)

**Run the last good video store in town.** An open-source retail game built with [Blood](https://blood-lang.org) and [Blood XR](https://github.com/nearbycoder/blood-xr).

The rain is coming down sideways. The return slot is jammed. Someone has just brought back a horror tape in a box marked *Aerobics for Seniors*. The shift is yours.

## Inside the shop

- Run a rental counter through the VHS boom, the arrival of DVD and the decline of physical media.
- Pick movies for neighborhood regulars, scan cases, process returns, fix mechanisms and rewind tapes.
- In a headset, work with your own two hands. Customers walk in off the street, lay their picks on the counter and leave with the case under one arm. Everything sounds like it comes from where it stands.
- Stand in a room that feels like 1998. Ceiling tubes hum and strike row by row, neon and CRTs spill onto the carpet, rain runs down the window and the thunder follows the flash.
- Follow twelve regulars. Each has a story that moves on every time they come in, and a keepsake for the shelf behind you.
- Learn the job by doing it. A gold arrow shows a new clerk each step, waits until it’s done, then gets out of the way.
- Browse 384 fictional releases, complete with illustrated covers, hand-written stories, reviews and an original cast.
- Play four original arcade cartridges.
- Investigate a cursed recording in a completely separate horror campaign. The shop goes dark, and you may not be alone in it.

## Development

The game runs the same compiled Blood simulation in the browser and in the integration tests.

Use Node 24, Blood 0.0.19, Clang and LLD with `wasm-ld`. The [Blood installer](https://github.com/anomalyco/blood/tree/HEAD/tools/install) supports Apple silicon macOS and 64-bit Linux.

```sh
tools/install-blood.sh
export PATH="$HOME/.blood/bin:$PATH"
npm ci
blood pkg fetch
npm run build
npm run test:blood
npm test
npm run test:e2e
npm start
```

`node tools/trailer.mjs` records the trailer from the real game in an emulated headset, with its own sound, and `node tools/stills.mjs` takes the pictures on the website. Both need Chrome, and the trailer needs FFmpeg.

## Add to the store

Titles, covers, arcade games and whole campaigns are plain JavaScript. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

[How it works](docs/architecture.md) · [Campaigns, layouts, events and tapes](docs/campaigns.md) · [Catalog](docs/catalog.md) · [Covers](docs/covers.md) · [Previews](docs/trailers.md) · [Regulars](docs/regulars.md) · [Arcade cartridges](docs/arcade.md) · [Sound library](docs/sound.md) · [Native builds](docs/native.md) · [Engine provenance](vendor/blood-xr/README.md)

## In a headset

You are the clerk. There are no floating menus: pick things up, and where you put them down decides what happens.

| To do this | Use your hands like this |
| --- | --- |
| Rent a movie | Case over the scanner, card over the scanner, snack on the mat, cash in the drawer, then hand the case across |
| Take a return | Hold the case and pull the lid with your other hand. Lift out the tape and hold it up to check it |
| Fix a tape | Rub dirt off with a swab. Free a jam with the pencil |
| Rewind | Push the tape into the rewinder and press its REWIND key |
| Put it away | Returns bin, or its own gap on the shelf |
| Call the next customer | Ring the bell |
| Open or close | Flip the sign |
| Order stock, set prices, upgrade | Touch the office PC behind the counter |
| Play an arcade game | Take hold of the cabinet’s joystick |

The left stick walks and the right stick turns or teleports. Some customers send you out to the shelves for a title. The notepad by the till always says what’s next. B, Y or a palm turned to your face holds up a clipboard with pause, settings and shortcuts to each station.

**Settings → Height and reach** fits the shop to you. Sit or stand the way you like to play and press *Fit to me*, or set your height, the counter’s height, your arm length and how far away you can grab things.

On a flat screen the same shop is played with a mouse, keyboard or touch.

## Headset status

The game is playable in WebXR browsers. Controllers, hand tracking and seated play are tested with emulated Quest 3 and Android XR devices. It has not been measured on a physical headset yet, so the 90 FPS target is unconfirmed. If you try it, please [tell us how it went](https://github.com/nearbycoder/rewind-vr/issues/new/choose).

## License

[MIT](LICENSE). The engine and fonts retain their respective licenses. The original stories, art and games are fictional.
