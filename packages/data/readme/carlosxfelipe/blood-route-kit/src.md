<p align="center">
  <img src="assets/splash-icon.png" alt="Blood Route Kit" width="120" />
</p>

# Blood Route Kit

Mobile starter kit built with [Blood](https://blood-lang.org) and [Blood Native](https://github.com/erkamyaman/blood-native) (real native iOS and Android views inside Expo).

## Preview

### Light Mode

![Blood Route Kit — Light Mode (Home, Explore, Profile)](preview/screens-light.png)

### Dark Mode

![Blood Route Kit — Dark Mode (Home, Explore, Profile)](preview/screens-dark.png)

## Clone

```sh
git clone https://github.com/carlosxfelipe/blood-route-kit.git
cd blood-route-kit
```

## Install `node_modules`

```sh
npm install
```

Make sure the Blood toolchain and native dependencies are ready:

```sh
npm run doctor
```

## Run (iOS, Android & Web)

```sh
npm start
```

- Scan the QR code with **Expo Go**, or press `i` (iOS) / `a` (Android) to open the app.
- Edit `src/main.blood` (or any file under `src/`) and save — the screen updates while keeping app state.
- You can also launch a target directly:

```sh
npm run ios
npm run android
npm run web
```

## Test & Check

Run the headless native test suite (`src/**/*_tests.blood`, no phone or simulator needed):

```sh
npm test
```

Run Blood type and ownership checks:

```sh
blood check
```

## Build Android APK

Using the `package.json` script (prebuilds `android/`, builds the release APK, and copies it to `apk/blood-route-kit-v1.0.0.apk`):

```sh
npm run build:android
```

Or directly via Expo (also supports iOS):

```sh
npx expo run:ios --configuration Release
npx expo run:android --variant release
```

Update the app name, icons (`assets/`), and `com.example.bloodroutekit` identifiers in `app.json` before publishing.

## Notes

- **Architecture (`src/`):** State, messages, update logic (`on`), and view rendering (`draw`) live in `src/main.blood`, centralized colors and light/dark helpers in `src/theme.blood`, screens in `src/screens/` (`home.blood`, `explore.blood`, `profile.blood`), reusable UI pieces in `src/components/` (`button.blood`, `counter.blood`, `tab_bar.blood`, `blood_animation.blood`), and co-located tests in matching `*_tests.blood` files across `src/`.
- **Explore & Button component (`src/components/button.blood`, `src/components/blood_animation.blood`, `src/screens/explore.blood`):** `button` supports `Filled`, `Tonal`, `Outlined`, and `Text` variants (`ButtonVariant`), `left_icon` / `right_icon`, `disabled`, `loading` (with native `v.spinner`), `full_width`, `height`, and `radius` via `ButtonOptions`. The **Explore** tab wraps this showcase inside a native navigation stack (`v.stack` + `v.screen`) with an `"Explore"` header themed to the active light/dark palette.
- **Profile & Theme switching (`src/screens/profile.blood`, `src/theme.blood`, `src/main.blood`):** The **Profile** tab displays user stats, a native `v.switch` notifications toggle, and an **Appearance** selector (`Light`, `Dark`, `System`) backed by `ThemeMode` in `State` (updating surfaces, text, buttons, tab bar, and `v.status_bar`).
- **Agent guide:** See `AGENTS.md` for Blood and Blood Native conventions used in this project.
