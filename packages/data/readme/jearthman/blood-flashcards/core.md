# Blood Flashcards

A local-first, offline-friendly spaced-repetition (FSRS-4.5) flashcard player built **entirely in Anomaly's [Blood](https://github.com/anomalyco/blood) programming language** (pinned to `0.0.20`), using Blood's built-in native UI (`pkg/ui`, `pkg/ui/kit`, `pkg/ui/desktop`) and built-in HTTP server (`pkg/http`). No Rust, no Rune, no external FFI, and no LLM API calls.

You generate atomic flashcard decks in separate AI chat sessions using [`DECK_GENERATOR_PROMPT.md`](./DECK_GENERATOR_PROMPT.md) and [`deck-schema-v1.json`](./deck-schema-v1.json), export a `.json` file, and import it cleanly—re-importing updates card content while preserving your FSRS review history.

---

## Architecture & Blood Strengths

The repository is a 3-member Blood workspace (`workspace.blood`):

| Package | Path | Responsibility | Capabilities / Effects |
| --- | --- | --- | --- |
| `flashcore` | `core/` | Refinement types, strict Schema v1 validator, upsert differ, FSRS-4.5 scheduler, separated persistence service (`DeckStore`) | Pure domain logic (`needs {}`); I/O isolated behind `DeckStore` (`DeckStore.File` / `DeckStore.Memory`) and `std.sys.Clock` |
| `flashdesktop` | `desktop/` | Native GPU desktop UI (`pkg/ui`, `pkg/ui/kit`, `pkg/ui/desktop`) + SSH-friendly CLI (`--import`, `--list`) | `ui.WindowHost`, `ui.desktop.Host`, `DeckStore`, `std.sys.Clock` |
| `flashserver` | `server/` | Pure-Blood HTTP/1.1 + offline-capable iPhone PWA companion over Tailscale (`pkg/http`) | `http.App`, `DeckStore`, `std.sys.Clock` |

### How Blood features are used
- **Refinement types & runtime contracts (`core/types.blood`, `core/fsrs.blood`):**
  - `pub type Grade = u8 where self >= 1 && self <= 4`
  - `pub type DifficultyMilli = u64 where self >= 1000 && self <= 10000`
  - `pub type StabilityMilli = u64 where self >= 100 && self <= 36_500_000`
  - `requires` / `ensures` clauses on FSRS retrievability, stability, difficulty, and interval functions.
- **Typed effects & zero-I/O testing (`core/store.blood`):**
  - Schema validation, upsert diffing, and FSRS math have **zero** `needs` clauses.
  - Persistence is abstracted behind `pub shareable service DeckStore` with `DeckStore.File` (atomic writes via `std.sys.Fs.write_atomic`) and `DeckStore.Memory` for fast, deterministic unit, property, headless UI, and loopback HTTP tests.
- **Separated local persistence:**
  - Deck content lives at `<data-dir>/decks/<deck.id>.json` (replaceable artifacts).
  - Review state lives separately at `<data-dir>/reviews.json`, keyed strictly by `card.id` with FSRS fields (`dueAt`, `stability`, `difficulty`, `reps`, `lapses`, `lastReviewedAt`).

---

## Core Features

1. **Deck Library View**: Lists imported decks with total card counts, due-today counts, and topic/tag filtering.
2. **Strict Import Deck Flow (Schema v1.0.0)**:
   - Native file picker via `ui.desktop.open_files` (macOS/Windows), local file path & direct JSON paste in-app, drag-and-drop / iOS Files picker in the Tailscale PWA, and `--import` over SSH.
   - Strictly validates `schemaVersion == "1.0.0"`, rejects unknown/duplicate keys, validates card types (`qa | cloze | code-diff | cli-flag | tradeoff`), checks unique deterministic `card.id`s, and collects **all** field/card errors with exact JSON paths (e.g. `$.cards[2].code.snippet`) ready to paste back into an AI chat session.
   - On success: displays `"X cards added · Y updated · 0 errors"`.
   - On re-import of an existing `deck.id`: upserts added/edited cards while preserving FSRS history for matching `card.id`s.
3. **Study Session View**:
   - Keyboard (`Space`/`Enter` reveal, `1`–`4` Again/Hard/Good/Easy, `H` hints, `Esc` back) and touch/pointer controls.
   - Monospace rendering (`ui.FACE_MONO` in native UI; monospace CSS in PWA) for `code-diff` and `cli-flag` cards plus optional `code.snippet` panels.
   - FSRS interval previews on all four grade buttons (`5m`, `1d`, `3d`, `14d`, ...) and a Session Completion Summary with grade breakdown and next due time.
4. **Ready-to-use Deliverables**:
   - [`sample-deck.json`](./sample-deck.json) — 8 atomic tech cards covering all 5 card types.
   - [`deck-schema-v1.json`](./deck-schema-v1.json) — standalone JSON Schema (Draft 2020-12).
   - [`DECK_GENERATOR_PROMPT.md`](./DECK_GENERATOR_PROMPT.md) — copy-paste prompt for AI chat sessions.

---

## Reproducible Build & Verification (SSH / Tailscale)

All commands below run headlessly over SSH without requiring a desktop GUI on the build host.

### 1. Install prerequisites (Linux x86-64 / arm64)
- **Clang 16+** (Clang 19+ recommended for `pkg/ui` native builds)
- **Blood 0.0.20** via the official installer:
```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

### 2. Verify (`blood check`, `blood lint`, `blood test`)
```sh
./scripts/verify.sh
```
This runs:
- `blood check` across all 3 workspace packages
- `blood lint core/ desktop/ server/` (zero workspace lint warnings)
- `blood test`:
  - Pure domain unit tests (refinement types, Schema v1 valid & invalid cases, upsert history preservation, FSRS monotonicity, `sample-deck.json` fixture check)
  - Blood tape-backed **property test** on FSRS invariants
  - **Headless end-to-end native UI test** (`ui.Scene.open` + `ui.FakeShell` + `ui.OutlineText`) clicking buttons, triggering validation errors, importing from `MemFs`, filtering by topic, pressing `H`/`Space`/`3`/`4`, and verifying the Session Summary
  - **Loopback HTTP test** (`http.call`) testing every PWA route and JSON API endpoint without opening a socket

### 3. Build native binaries
```sh
./scripts/build.sh
```
Produces reproducible artifacts and checksums in `dist/`:
- `dist/blood-flashcards` — Native GPU desktop app + CLI (`--import`, `--list`, `--data-dir`)
- `dist/blood-flashcards-server` — Pure-Blood HTTP/1.1 + offline-capable PWA server
- `dist/SHA256SUMS.txt`

### 4. Quick CLI / Desktop usage
```sh
# Import the included 8-card sample deck over SSH
./dist/blood-flashcards --import sample-deck.json

# Inspect deck library & due-today counts over SSH
./dist/blood-flashcards --list

# Launch the native Blood GPU window (macOS, Windows, or Linux desktop with Vulkan + wgpu-native v29)
./dist/blood-flashcards
```
> **Note on Linux desktop rendering:** Blood's `pkg/ui` compiles and passes all headless tests on stock Linux, while opening a live GPU window on Linux requires Vulkan, `wgpu-native` v29 in `/usr/local`, and Wayland/XCB/FreeType/HarfBuzz/Fontconfig dev packages (see `anomalyco/blood/pkg/ui/README.md`). On macOS 15+ Apple Silicon, Xcode Command Line Tools 16.3+ suffices out of the box.

---

## iPhone Deployment Strategy (From a Linux Tailscale Builder)

### 1. Investigation: Does Blood 0.0.20 support compiling for `ios-arm64`?

**Partially—Blood supports `ios-arm64` (`arm64-apple-ios17.0`), but ONLY from a macOS host with Xcode installed.**

Empirical findings verified against Blood `0.0.20` (`docs/targets.md`, `pkg/ui/ios/`):
- **What Blood supports today:**
  - Targets `ios-arm64` (`arm64-apple-ios17.0`) and `ios-sim-arm64` (`arm64-apple-ios17.0-simulator`).
  - Emits `--emit staticlib` (`.a` archive + `--emit-header BloodApp.h`) and `--emit ir` only (Blood does **not** emit a standalone Mach-O `.app` or signed `.ipa`).
  - Ships `pkg/ui/ios/surface.blood` (`ui.ios.Surface<Msg>`) and Objective-C UIKit/Metal bridge `pkg/ui/ios/BloodViewController.{h,m}` (paired with `pkg/ui/mac/metal_mac.m`).
- **Exact limitation on a Linux Tailscale build machine:**
  - Running `blood build flashcore --target ios-arm64 --emit staticlib` (or even `--emit ir`) on Linux fails closed with:
    ```text
    error: no iphoneos SDK found; install Xcode or set BLOOD_IOS_SDK
    ```
  - Compiling UIKit/Metal Objective-C glue (`BloodViewController.m`, `metal_mac.m`), bundling an `.app`, and codesigning an `.ipa` for TestFlight/AltStore/SideStore all require Apple's proprietary `iPhoneOS.sdk` and macOS Xcode signing toolchain (`xcrun`, `codesign`, provisioning profiles).

### 2. Recommended Practical Path from a Linux Tailscale Machine (Works Today)

Because the Tailscale build host is Linux, the cleanest zero-compromise stopgap that keeps **100% of the domain logic, schema validation, FSRS scheduling, and separated persistence in pure Blood** is `flashserver` exposed privately over Tailscale HTTPS (`tailscale serve`) and installed as an offline-capable **iPhone Safari PWA**:

1. **Start the pure-Blood server and publish it over Tailscale HTTPS** (on your Linux Tailscale builder):
   ```sh
   TAILSCALE_SERVE=1 ./scripts/serve-tailscale.sh
   ```
   *(Or manually run `./dist/blood-flashcards-server --port 8765` in one session and `tailscale serve --bg 8765` in another. Note: if you prefer direct tailnet HTTP without `tailscale serve`, run `BIND=0.0.0.0 ./scripts/serve-tailscale.sh` and open `http://<tailscale-ip>:8765`.)*
2. **Open on iPhone Safari**:
   - Visit your private MagicDNS HTTPS URL printed by `tailscale serve status` (for example `https://agentbox.<your-tailnet>.ts.net/`).
   - Tap the Safari **Share** button -> **Add to Home Screen** -> **Add**.
3. **Study offline & import decks on iPhone**:
   - Launches full-screen like a native iOS app.
   - Import `.json` decks directly from the iPhone **Files** app or paste JSON from any mobile AI chat app.
   - Decks and study queues are cached locally (`ServiceWorker` + `localStorage`) so you can study on a plane or offline; offline grades queue locally and sync automatically to Blood's `reviews.json` when your iPhone reconnects to Tailscale.
   - Shares the exact same `.flashcards-data/` directory (`decks/<id>.json` + `reviews.json`) with the desktop app and SSH CLI.

### 3. Native iOS App Path (When Building on a Mac on Your Tailnet)

If you build on a macOS machine (e.g., a Mac connected to the same Tailscale network):
1. Install Blood `0.0.20` and Xcode (iOS 17.0+ SDK) on the Mac.
2. Wrap `flashdesktop.draw` / `flashdesktop.update` over `ui.ios.Surface<Msg>` exporting `blood_ios_open`, `blood_ios_close`, `blood_ios_event`, and `blood_ios_snapshot`.
3. Run `./scripts/build-ios-macos.sh` to compile the `ios-arm64` static archive (`libblood_flashcards.a`) and generated `BloodApp.h`.
4. Link `libblood_flashcards.a`, Blood's `pkg/ui/ios/BloodViewController.m`, and `pkg/ui/mac/metal_mac.m` in an Xcode iOS 17.0+ app target with UIKit/Metal/CoreText/QuartzCore frameworks.
5. Sign & deploy via:
   - **TestFlight**: Xcode Archive -> Distribute App -> App Store Connect -> TestFlight (requires paid Apple Developer account).
   - **AltStore / SideStore**: Export unsigned/ad-hoc `.ipa`, stage it via `tailscale serve` (or a GitHub Release asset on this repo), and install on iPhone over Wi-Fi/Tailscale with SideStore/AltStore (works with a free Apple ID; 7-day refresh).

---

## License

MIT — see [`LICENSE`](./LICENSE).
