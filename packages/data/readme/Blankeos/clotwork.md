# Clotwork

A pomodoro timer for your Mac that bleeds.

<img src="assets/clotwork.gif" width="330" alt="The time, in glossy blood, drips into a rising pool. At zero the window floods, then drains for a break on cool paper.">

The time is written in blood. While you focus it drips, and the pool rises until it nearly fills the window. At zero it floods. On a break it runs the other way: the blood goes dull, the drops climb back up and the pool drains.

- **Shows progress without the numbers.** How full it is, is how far along you are.
- **You can play with it.** Pull at the blood, poke it, shake the window.
- **Keeps time when you are not looking.** Sleep, a hidden window or a changed clock do not throw it off.
- **Quiet when you want it.** One key mutes it, and with Reduce Motion on, the liquid holds still.

| Focus | Halfway | Time's up | Break |
|---|---|---|---|
| ![24:55, dripping into a low pool](assets/focus.jpg) | ![12:44, half under the surface](assets/halfway.jpg) | ![04:59 in bone, the window flooded](assets/flood.jpg) | ![02:17 on cool paper, drops rising](assets/break.jpg) |

## Run it

You need an Apple silicon Mac with macOS 15 or later, the Xcode Command Line Tools and [Blood](https://github.com/anomalyco/blood) 0.0.20. Then:

```sh
git clone https://github.com/Blankeos/clotwork && cd clotwork
scripts/bundle.sh && open build/Clotwork.app
```

With [just](https://github.com/casey/just), that second line is `just run`. To keep the app, drag `build/Clotwork.app` into Applications.

## Use it

25 minutes of focus, 5 of break, and 15 after every fourth. Breaks start by themselves. The next focus waits for you.

| | |
|---|---|
| Start or pause | **Space** |
| Start this one over | **R** |
| Skip to the next | **S** |
| Mute | **M** |
| Lengths, sound, keep on top | **⌘,** |

It asks once to send notifications, so it can tell you when time is up behind other windows.

In a hurry? `just rehearse` makes every minute last a second.

## How it works

One shader draws the digits, the drips and the pool as a single surface, so they melt into each other the way a liquid does. Only the few numbers that move it are worked out on the CPU. The sounds are made from scratch when the app opens; there are no recordings.

On the Mac it was made on, a frame takes about 1 ms of GPU and a running timer uses 4 to 7% of one core. Paused or hidden, it draws nothing and uses about 0.1%.

## Written in Blood

[Blood](https://github.com/anomalyco/blood) is a young language, still pre-alpha, so expect it to change. `package.blood` pins the compiler version this was built with.

The window, buttons and text are Blood's `ui` library, and the shader is compiled by its `shader` package. Two small Objective-C files in `mac/` run it on the GPU and reach the parts of macOS that `ui` does not cover.

## License

[MIT](LICENSE)
