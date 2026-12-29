<p align="center"><img src="docs/capa.jpg" alt="Bloodify: the vinyl player and the home screen" width="100%"></p>

<p align="center">
  <a href="https://blood-lang.org"><img src="docs/selos/blood.svg" alt="Blood 0.0.23"></a>
  <a href="https://github.com/erkamyaman/blood-native"><img src="docs/selos/blood-native.svg" alt="Blood Native, main branch of December 25"></a>
  <img src="docs/selos/expo.svg" alt="Expo 58">
  <a href="LICENSE"><img src="docs/selos/license.svg" alt="MIT license"></a>
</p>

<p align="center"><a href="https://caionunes.vercel.app/en-US/blog/blood-native-react-native"><img src="docs/artigo.svg" alt="Read the article: Blood Native vs React Native, the blood test" height="48"></a></p>

<p align="center"><b>English</b> · <a href="README.pt-BR.md">Português</a></p>

Bloodify is a music app written in [Blood](https://blood-lang.org), a young compiled language, and drawn with real iOS and Android views by [Blood Native](https://github.com/erkamyaman/blood-native). I built it to compare Blood Native with React Native, so I also wrote [the same app in React Native](react-native) and measured both on the same phone.

<p align="center"><img src="docs/bloodify.gif" alt="Home, player and search running on a Galaxy A07" width="100%"></p>

## The blood test

Release builds on a Samsung Galaxy A07, React Native 0.88.2, December 2026. Medians of 8 to 10 runs. Blood Native is the `main` branch of December 25.

<p align="center"><img src="docs/numeros.svg" alt="Bar charts: search, time to the new list, animated player and start, also in the table below" width="100%"></p>

- **Search goes to Blood.** The code that filters and builds the list is compiled to machine code, and uses 5 times less CPU than JavaScript on Hermes, or 2.9 times counting the whole app.
- **Animation goes to React Native.** Its native driver animates on the UI thread, while Blood Native still runs `draw` and the diff on every frame. Without the native driver, the two are close.

<details>
<summary><b>All the numbers</b></summary>

| | Blood Native | React Native | React Native without the native driver |
|---|---:|---:|---:|
| Search in 10,000 songs, app code thread, per letter | **14.2 ms** | 70.5 ms | |
| Search in 10,000 songs, whole app, per letter | **55.8 ms** | 159.7 ms | |
| From the letter on screen to the new list | **48 ms** | 148 ms | |
| Start until Home shows | 1.07 s | **0.92 s** | |
| Player with the video, CPU | 116% | **102%** | 121% |
| Player with the vinyl, CPU | 114% | **94%** | 116% |
| Memory (PSS) | 388 MB | **343 MB** | 341 MB |

100% of CPU is one full core. Both apps hold 60 fps.

</details>

<table>
  <tr>
    <td><img src="docs/vinil.gif" alt="The vinyl player in Blood Native, on the left, and in React Native, on the right"></td>
    <td><img src="docs/busca.gif" alt="The same search in Blood Native, on the left, and in React Native, on the right"></td>
  </tr>
</table>

Blood Native on the left, React Native on the right. In the search, both type the same word with the same typo. The scripts, the raw data and what still differs between the two apps are in [`bench/`](bench/README.md).

## What it does

<p align="center"><img src="docs/telas.jpg" alt="Playlist, search, library and sound deck" width="100%"></p>

| | |
|---|---|
| **Player** | Looping video, vinyl, cover or synced lyrics |
| **Search** | About 10,000 Brazilian songs on the phone. It forgives accents and one wrong letter |
| **Library** | Playlists, queue and likes |
| **Sound deck** | Changes the speed, from 0.75x to 1.5x |
| **Widget** | On the Android home screen |
| **Languages** | English and Portuguese |

## Run it

You need [Blood 0.0.23](https://github.com/anomalyco/blood/releases/tag/v0.0.23), Node 22.13 or newer, and the NDK from Android Studio. It has to be 0.0.23: newer versions of Blood refuse the project.

Blood Native comes in `vendor/`, so there is nothing else to install. It is the same build that was measured. The newest release on npm, 0.2.2, doesn't have the Windows support of `main` yet, and Bloodify doesn't build with it on Windows.

```sh
npm install
npm run web        # in the browser, on port 4800
npm start          # on the phone, with Expo Go
npm test
npm run doctor     # checks what this computer needs
```

The browser version has no video and only 32 songs in the local list. The widget and the full list need the phone.

The Android release:

```sh
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

The React Native app builds the same way, inside `react-native/`, after its own `npm install`.

> [!WARNING]
> The widget was written by hand inside `android/`, in both apps, so don't run `expo prebuild --clean`: it deletes it.

> [!NOTE]
> On Windows, `npm test` needs the Visual Studio C++ tools, `lld-link` in the `PATH`, and the "x64 Native Tools" prompt. Without them it stops at `program not executable`.

## How the code is organized

```
src/
  main.blood          State, Msg, on and draw
  main_tests.blood
  features/
    home/             home, playlist
    player/           player, queue, deck, lyrics
    search.blood
    collection.blood  the Library tab
  ui/                 theme, icons, cover, mini player and tab bar
  data/               songs, playlists, search and the iTunes replies
react-native/         the same app in React Native
bench/                scripts and data of the measurements
```

What only one screen uses stays with it. What a second screen needs moves to `ui/` or `data/`. Folders only organize: every file shares the `app` namespace.

## Where the songs come from

The list of songs comes from [MusicBrainz](https://musicbrainz.org) (CC0), covers and 30-second previews from the iTunes Search API, and lyrics from [LRCLIB](https://lrclib.net). This is a study project, with no commercial use.

## License

The code is under the [MIT license](LICENSE). The Anton font has its own, the [SIL Open Font License](assets/Anton-OFL.txt). Songs, covers and lyrics belong to their owners and are not covered by either.

Made by [Caio Nunes](https://caionunes.vercel.app).
