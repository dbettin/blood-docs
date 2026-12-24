# rex-blood

A desktop client for [Rex](https://www.superlogical.com/rex), the terminal multiplexer, on Linux. It is written in
[Blood](https://github.com/anomalyco/blood).

**This is an unofficial project.** It is not made, checked or supported by Superlogical, who make Rex and its official apps.

rex-blood shows the hosts, sessions, tabs and panes of your Rex servers in a native window. The servers keep
everything: closing rex-blood detaches, and all programs run on.

![Three panes with an editor, a test run and a server. In the sidebar an agent on another host needs input.](docs/pictures/dark.png)

It is young, and so is the language it is written in. Expect rough edges, and see [what is missing](#compared-with-the-official-client).

## Install

You need x86-64 Linux with Wayland or X11, a Vulkan driver, a CPU with AVX2, and a server of Rex 1.0.1 or
later. It was mostly tried in Hyprland and Sway, and only briefly on X11. The package brings the fonts it uses by default.

Try it with Nix:

```sh
nix run git+https://tangled.org/maximilian.pw/rex-blood
```

The first build compiles Blood's packages and takes a few minutes.

With Home Manager, add the flake as an input and import its module:

```nix
{
  inputs.rex-blood.url = "git+https://tangled.org/maximilian.pw/rex-blood";
}
```

```nix
{
  imports = [ inputs.rex-blood.homeModules.default ];
  programs.rex-blood = {
    enable = true;
    settings.appearance.mode = "system";
  };
}
```

The same repository is on [GitHub](https://github.com/maximilianpw/rex-blood) as a mirror.

## Use

```sh
rex-blood                                 # this computer's Rex server
rex-blood --server http://desk:7297       # another one
rex-blood attach                          # one terminal of a session, in the terminal you are in
```

Add more hosts with **Add host** at the bottom of the sidebar, or in the config. A host is the address of a Unix
socket or of a server that listens on plain HTTP. HTTP is not encrypted, so use it only inside a network that is, such as
a tailnet. HTTPS and SSH addresses are not supported.

Alt takes the place of Cmd in the shortcuts of the official client, and Ctrl+Alt that of Option+Cmd. No shortcut
uses Super.

| Keys | |
|---|---|
| `Alt+Shift+P` | Command palette |
| `Alt+P`, `Alt+K` | Go to anything, change session |
| `Alt+N`, `Alt+T`, `Alt+W` | New session, new tab, close |
| `Alt+Shift+T` | Undo close |
| `Alt+D`, `Alt+Shift+D` | Split to the right, split down |
| `Ctrl+Alt` with an arrow | Go to the pane on that side |
| `Alt+Shift+Enter`, `Ctrl+Alt+Enter` | Zoom a pane, float it |
| `Alt+1` to `Alt+8`, `Alt+9` | Go to a tab, to the last one |
| `Alt+F`, `Alt+Shift+C` | Find, copy mode |
| `Alt+,` | Settings, with all shortcuts |

[docs/config.md](docs/config.md#rex-bloods-own-shortcuts) has the whole list. Shortcuts, key modes and actions from Rex's `init.lua` work as they do in the official client.
[Decision 3](docs/decisions/0003-keymap-precedence.md) says which one wins when two have the same keys.

## Configure

Everything has a default. [docs/config.md](docs/config.md) describes `~/.config/rex-blood/config.toml`, which can be a read-only file from
Nix. rex-blood reads it again when it changes, and keeps the last good value of a setting with a mistake in it.

You can also write the config [in Lua](docs/config.md#the-config-in-lua), in `~/.config/rex-blood/init.lua`, with the functions
that you know from Rex's own `init.lua`:

```lua
rex.set("font.size", 13)
rex.bind("ctrl+b>c", "client.tab.new")
rex.host{ label = "Desk", endpoint = "http://desk:7297" }
```

By default the window follows the light or dark look of your desktop, and the terminals follow the window:

![The same window in the light look](docs/pictures/light.png)

If you come from [Rex Rune](https://github.com/shuv1337/rex-rune), `rex-blood import-rune` makes a config from its settings and shortcuts.

## Compared with the official client

The state is measured against the documentation of Rex 1.0.1 for the Mac. [docs/parity.md](docs/parity.md) goes through
all 380 entries one by one, and names the tests that cover them. "Looked at" means tried in the running window against a real
Rex 1.0.1 server.

| Feature | State | Evidence | What is missing |
|---|---|---|---|
| Hosts over Unix sockets and plain HTTP, several at once | done | [worker](rex/link/worker_tests.blood), [shown](rex/client/shown_tests.blood); looked at | |
| Hosts over HTTPS or SSH | missing | | Left out on purpose |
| Reconnecting, with input paused and a clear offline state | done | [machine](rex/link/machine_tests.blood), [app](rex/app/app_tests.blood); looked at | |
| Sessions, tabs, splits, zoom, floating panes, in step with other clients | done | [commands](rex/client/commands_tests.blood), [other clients](rex/client/shown_tests.blood), [panes](rex/app/panes_tests.blood); looked at | |
| Sidebar with folding, filter, order by dragging, menus | done | [sidebar](rex/app/sidebar_tests.blood), [menus](rex/panels/menus_tests.blood); looked at | |
| Tabs in the sidebar or on top, dragging them, icons, names | partial | [view](rex/chrome/view_tests.blood), [dragging](rex/app/activity_tests.blood); looked at | Tabs below or on the right, an icon for each agent |
| Dragging a pane by its header to another place | done | [carrying](rex/app/carry_tests.blood), [landing](rex/chrome/carry_tests.blood); looked at | |
| Closing with a question, and undoing it | done | [closing](rex/client/closing_tests.blood); looked at | |
| Status of programs (OSC 7501, OSC 9;4) on tabs and sessions, "needs you" count, activity view | done | [status](rex/model/status_tests.blood), [status](rex/client/status_tests.blood); looked at | |
| Desktop notifications that lead to the pane | partial | [status](rex/model/status_tests.blood), [app](rex/app/app_tests.blood), [attention](rex/client/attention_tests.blood); looked at | Sounds, a notification for the bell |
| Command palette, Go to Anything, list of sessions | done | [palette](rex/panels/palette_tests.blood), [anywhere](rex/panels/anywhere_tests.blood), [switcher](rex/panels/switcher_tests.blood); looked at | |
| Shortcuts, key sequences and modes from `init.lua` and the config | done | [table](rex/keys/table_tests.blood), [matcher](rex/keys/matcher_tests.blood), [keymaps](rex/client/keymaps_tests.blood); looked at | |
| Changing shortcuts in the app | done | [recording](rex/panels/recording_tests.blood); looked at | |
| Actions written in Lua, their questions, `rex do` | done | [actions](rex/client/actions_tests.blood), [questions](rex/panels/questions_tests.blood); looked at | |
| Settings in the app and in a file, in TOML or Lua | partial | [settings](rex/panels/settings_tests.blood), [config](rex/config/config_tests.blood), [Lua](rex/app/lua_config_tests.blood); looked at | About half of the Mac's settings, among them animations and cursor shaders |
| Themes, following the desktop's light and dark | partial | [themes](rex/panels/themes_tests.blood), [theme files](rex/app/theme_files_tests.blood); looked at | An editor for themes |
| Fonts, weights, ligatures, fallbacks, line height | partial | [fonts](rex/app/fonts_tests.blood); looked at | Faces by name, letter spacing |
| Search in the history | done | [search](rex/screen/search_tests.blood); looked at | |
| Copy mode with the Mac's keys | partial | [copy mode](rex/screen/copy_mode_tests.blood); looked at | Changing its keys, running its steps as actions |
| Selection, clipboard, programs that use the clipboard (OSC 52) | done | [pointer](rex/screen/pointer_tests.blood), [clipboard](rex/app/clipboard_tests.blood); looked at | |
| Links to pages and files | partial | [links](rex/screen/links_tests.blood); looked at | A list of trusted links |
| Images | partial | [images](rex/screen/images_tests.blood), [pictures](rex/native/pictures_tests.blood); Kitty graphics looked at | Sixel |
| Pasting and dropping files, uploads and downloads | partial | [transfers](rex/app/transfers_tests.blood), [haul](rex/transfer/haul_tests.blood); looked at | Folders for other hosts, downloading by path |
| Forwarding ports of another host | done | [forwards](rex/client/forwards_tests.blood), [tunnel](rex/link/tunnel_tests.blood); looked at | |
| Compose key, dead keys and input methods | done | [keyboard](rex/app/keyboard_tests.blood), [input methods](rex/app/pointer_tests.blood); looked at with fcitx5 | |
| Opening where you were | partial | [state](rex/config/state_tests.blood), [shown](rex/client/shown_tests.blood); looked at | The font size changed with keys |
| Drop-down terminal | partial | [docs/desktop.md](docs/desktop.md); looked at in Hyprland and Sway | The compositor shows and hides it, not the app |
| Several windows | partial | looked at | Moving a tab into a window of its own |
| Smooth scrolling, animations, touchpad gestures | missing | | |
| Screen readers | missing | | The window library's bridge is switched off |
| Managing the server: updates, pairing, Tailscale | missing | | Use the `rex` command |

## On your desktop

[docs/desktop.md](docs/desktop.md) says how to let a clicked notification bring the window forward, and how to make a
drop-down terminal in Hyprland and Sway.

## Work on it

- [docs/development.md](docs/development.md): build, test, change
- [docs/architecture.md](docs/architecture.md): how it is put together
- [docs/decisions](docs/decisions): what was decided, and the best argument against it

## Licence

[MIT](LICENSE). It contains work by others, listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
