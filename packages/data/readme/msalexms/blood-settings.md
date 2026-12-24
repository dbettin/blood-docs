# blood-settings

**ams-term settings and themes for Blood.** Reads the text of [ams-term](https://github.com/msalexms/ams-term)'s `settings.toml` and gives the colours of its 21 themes, so another terminal can look and behave the same. Pure functions: no file access.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "settings", source: .Git { url: "https://github.com/msalexms/blood-settings", tag: "v0.2.0" } }
]
```

Then run `blood pkg lock`.

## Use

```blood
let s = settings.parse(text)
let t = settings.theme(s.theme)

let background = t.bg_terminal.hex()   // "#070707" for Mono Ice
let red = t.ansi[1]                    // Rgb { r, g, b }
let orange = t.indexed(208u8)          // xterm 256-colour palette
```

## API

| API | What it does |
| --- | --- |
| `parse`, `defaults` | Settings from the file's text, or the app's defaults |
| `Settings.editor_rule_for`, `default_editor_rules` | Tab width, wrapping and so on for a file name |
| `theme`, `theme_names` | A `Theme`; every `ThemeName` in the app's order |
| `ThemeName.key`, `.label`, `.from_key` | Name in the file (older aliases accepted) and name on screen |
| `Theme.indexed`, `Theme.on_accent`, `Rgb.dim`, `Rgb.hex`, `rgb` | The terminal's colour rules |
| `CursorStyle.key`, `.from_key` | `bar`, `block`, `underline` |

A theme's `bg_terminal` is the background, `term_fg` the foreground, `accent` the accent and `ansi` the 16 colours. It also carries the cursor, selection (with straight alpha) and window colours.

## Reading rules

- `icon_pack`, `dock_mode` and `backdrop_style` come as written, also when the app would not know them.
- `parse` never fails. Text that is not TOML gives the defaults.
- Unknown keys are ignored. An unusable value keeps its default and costs nothing else.
- In `editor_rules`, `keybindings` and `sftp_bookmarks` only the bad entry is dropped.
- Numbers are returned as written; the app limits some of them when you change them (font size 9–32, dim strength 0.05–0.6).
- When the file states an old `appearance_version`, the app's upgrades to `theme` and `font_family` are applied. A file without that key is read as written (ams-term itself would upgrade it).

## Not read

- Window layout and decoration: sidebar, opacity, gaps and minimap.
- Saved tabs and workspace, editor positions, "What's new" state.
- `agent_token`.
- There is no padding or line height setting in ams-term.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
