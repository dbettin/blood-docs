# Keyper

One desktop app to remap a ZSA Moonlander and a wired Kinesis Advantage360, on Windows and Mac.

Both keyboards can type Danish or English without changing the computer's keyboard setting. Pick what the keys should type and what the computer is set to. Keyper then sends the strokes that computer needs, for example Shift+`,` for `;` on Danish Windows.

**Leave the computer on Danish.** The English (US) setting on Windows has no way to type `æ`, `ø` or `å`, so a keyboard cannot add them. A computer set to Danish can type everything on both layouts.

## Advantage360

Keyper supports the wired model with the SmartSet engine. The Pro runs ZMK and is a different keyboard inside.

1. Press SmartSet + Hotkey 3. A drive called ADV360 opens and Keyper loads all nine profiles.
2. Click a key, then what it should do.
3. Click **Save to keyboard**, then press SmartSet + Hotkey 3 again.

Keyper only rewrites the lines of keys you change.

**Try typing** simulates the keyboard, so you can check a layout before saving it. It works without the keyboard too, from the last backup. The simulation follows Kinesis's guide; it cannot tell what the keyboard refuses to load.

**Keyper refuses to save anything the keyboard has not been seen to load.** One full conversion with 84 macros left a real keyboard with stuck keys until a hard reset. For now a profile can have plain remaps and up to 27 macros that press one key with left Shift, Ctrl or Alt. That rules out most of an English layout on a Danish computer. The list is in `app/safety.blood`; add to it only after a test on a real keyboard.

**Backups** lists copies of the whole drive, made before every change, and puts one back. They are in `%APPDATA%\Keyper\backups`, or `~/Library/Application Support/Keyper/backups` on a Mac. If the keyboard freezes: unplug it, hold SmartSet + Hotkey 4 while plugging it in, open the drive and restore.

## Moonlander

ZSA's firmware can only be changed by flashing. Keyper has its own, built on Vial and QMK, which you flash once with ZSA's Keymapp. After that, changes apply the moment you save. Flashing replaces the current layout; flash that again from Oryx to go back.

The firmware is only for the first hardware revision (USB `3297:1969`). **Do not flash it on a newer Moonlander** (`3297:1972`).

## Develop

The app is written in [Blood](https://github.com/anomalyco/blood) 0.0.20 with its `ui` package.

```sh
blood test                         # layouts, both keyboard formats, app behaviour
tools/build.sh windows|mac|linux   # into dist/
firmware/moonlander/build.sh       # the Moonlander firmware; `test` runs its tests
```

Set `KEYPER_DRIVE` to a folder with a copy of the drive to run the whole app, saves included, without a keyboard.

On Linux, set `BLOOD_CC` to a clang-19 wrapper like the one in `tools/build.sh` before `blood test`.

## Credits

The Advantage360 drawing and default layers come from [bengous/adv360](https://github.com/bengous/adv360) (MIT, see `licenses/adv360.txt`). USB access uses [hidapi](https://github.com/libusb/hidapi) under its BSD licence. The Moonlander firmware in `firmware/moonlander` builds on [vial-qmk](https://github.com/vial-kb/vial-qmk) and is GPL-2.0-or-later.
