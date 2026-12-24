<p align="center">
  <img src="assets/icon.png" width="160" alt="Cocaine app icon: a slanted baggie of white powder on black">
</p>

<h1 align="center">Cocaine</h1>

<p align="center">
  <b>Your MacBook doesn't need sleep.</b><br>
  Keep it running with the lid closed, on battery, with no external display.
</p>

<p align="center">
  <a href="https://github.com/Jawkx/cocaine/releases/latest/download/Cocaine.dmg"><b>Download for Mac</b></a><br>
  <sub>Apple silicon, macOS 15 or later. Free and open source.</sub>
</p>

<p align="center">
  <img src="assets/menu-on-dark.png" width="280" alt="The menu while Cocaine is on, turning off in one hour">
  &nbsp;&nbsp;
  <img src="assets/menu-off-light.png" width="280" alt="The menu while Cocaine is off">
</p>

Closing the lid puts a Mac to sleep, and `caffeinate` can't stop that. Cocaine can. Click the baggie,
close the lid, and your build, download or agent keeps going.

## The baggie

It lives in your menu bar and shows what your Mac will do.

| <img src="assets/bag-off.png" width="80" alt="Empty bag"> | <img src="assets/bag-on.png" width="80" alt="Filled bag"> | <img src="assets/bag-battery.png" width="80" alt="Filled bag with a dot"> |
|:---:|:---:|:---:|
| **Empty** | **Filled** | **Filled, with a dot** |
| Sleeps normally | Stays awake | Stays awake, on battery |

**Click** to turn it on or off. **Right-click** (or Control-click) for the menu.

## Features

- **Turns itself off.** After 1 or 2 hours, with a live countdown.
- **Won't drain you flat.** On battery, it stops at a level you pick, from 5% to 50%.
- **Respects Low Power Mode.** It steps aside on battery, unless you turned it on yourself.
- **Opens at login** if you want it to. It never turns itself on.
- **Stays out of the way.** A native menu, no Dock icon, no background helper, under 1 MB.

## Install

1. **[Download Cocaine.dmg](https://github.com/Jawkx/cocaine/releases/latest/download/Cocaine.dmg)**, open
   it and drag Cocaine to Applications.
2. Open Cocaine. macOS blocks it the first time, because it isn't signed with a paid Apple developer
   certificate.
3. Go to **System Settings → Privacy & Security**, scroll down and click **Open Anyway**.
4. Click the baggie in your menu bar. The first time, it asks for your password.

Or install it from Terminal, which skips steps 2 and 3:

```sh
curl -fsSL https://github.com/Jawkx/cocaine/releases/latest/download/Cocaine.zip -o /tmp/Cocaine.zip
ditto -xk /tmp/Cocaine.zip /Applications
open /Applications/Cocaine.app
```

Older versions and checksums are on the [releases page](https://github.com/Jawkx/cocaine/releases).

> [!WARNING]
> A closed Mac under load gets hot. Don't put it in a bag while Cocaine is on.

## FAQ

**Does quitting turn it off?**
No. Your Mac stays awake, and nothing is left to stop it at low battery. Turn Cocaine off before you
quit, and don't count on a restart to do it for you.

**I deleted the app and my Mac still won't sleep.**
Run `sudo pmset -a disablesleep 0`.

**Why does it need my password?**
Lid-close sleep is a protected setting. Your password adds a rule that lets Cocaine run exactly two
commands without asking again: `pmset -a disablesleep 0` and `pmset -a disablesleep 1`.

**How do I uninstall it?**
Run this in Terminal. It restores normal sleep, then removes the app and the rule:

```sh
/Applications/Cocaine.app/Contents/Resources/uninstall.sh
```

## Build it yourself

You need Apple's Command Line Tools (`xcode-select --install`) and [Blood](https://blood-lang.org), the
language Cocaine is written in:

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh
sh install.sh --version 0.0.19
```

Then clone this repo and run `./install.sh`. For anything else:

```sh
blood test            # never touches your sleep settings
./build.sh            # builds build/Cocaine.app
./build.sh --render   # redraws assets/ first; opens the menu briefly
./package.sh          # packs the .dmg and .zip for a release
```

Start with `app.blood` for behaviour, `menu.blood` for the menu, `baggie.blood` for the bag and
`logic.blood` for the rules. Check files one at a time (`blood check app.blood`): checking the whole
package also reports seven errors in Blood's own `objc` package.

## Credits

Cocaine is a rewrite of [Sleepless](https://github.com/Aboudjem/Sleepless) by Adam Boudjemaa, and its
shell scripts are adapted from it. [MIT licensed](LICENSE).
