# rofi-monitor-selector (Blood)

A rofi menu to switch XRandR outputs on and off: pick an output, pick an action, and the matching `xrandr` command runs.

This is a port of the Python version at [qboileau/rofi-monitor-selector](https://github.com/qboileau/rofi-monitor-selector) (`monitor-switcher.py`) to [Blood](https://github.com/anomalyco/blood). It keeps `rofi` and `xrandr` as external tools.

## Usage

1. **Select output** lists the connected outputs. The primary one is marked with `*`.
2. **Select Action** offers the actions for that output:
   - `Disable` turns the output off.
   - `Alone` keeps only this output on and makes it primary.
   - `Primary` makes this output primary (active outputs that are not primary).
   - `Left of`, `Right of`, `Above of`, `Below of` place the output relative to another active output.

Cancelling either menu prints `Cancel` and exits with status 1.

## Differences from the Python version

- Outputs are read from `xrandr --query` instead of the X server through `python-xlib`, so Python is not needed.
- Text typed into rofi that matches no entry cancels. The Python version crashed.
- When `xrandr` fails, its error message is printed and the program exits with status 1.

## Requirements

- `rofi` with a Nerd Font (the theme uses NotoSansMono Nerd Font) for the icons
- `xrandr`
- The rofi theme at `~/.config/rofi/monitor-switcher.rasi` (from the `rofi-theme` directory of the original project)
- Blood 0.0.21 to build

## Build and run

```bash
blood build                 # produces ./rofi_monitor_selector_blood
./rofi_monitor_selector_blood
```

## Development

```bash
blood check
blood test
blood lint
```

Do not run `blood run` without a fake `rofi` first on `PATH`: it opens a real rofi window that waits for input.
