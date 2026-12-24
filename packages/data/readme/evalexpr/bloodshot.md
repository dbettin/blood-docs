# ![Bloodshot](assets/header.svg)

Terminal recordings from a script: a port of Charmbracelet's
[VHS](https://github.com/charmbracelet/vhs) to
[Blood](https://github.com/anomalyco/blood). Write what to type in a `.tape`
file, and `shot` runs it in a real shell and makes a GIF, a video, screenshots
or text. It reads the same tapes as VHS.

![A terminal that prints a short tape, then plays it with shot](examples/demo.gif)

That is `shot` recording itself, from
[examples/demo.tape](examples/demo.tape).

## Build and try it

Needs Blood 0.0.19, Pango, libssh and FFmpeg. Tested on macOS only.

```sh
brew install pango libssh ffmpeg

git clone https://github.com/evalexpr/bloodshot.git
cd bloodshot
blood build bloodshot.main -o shot

./shot examples/demo.tape
open examples/demo.gif
```

This makes the recording above again. The linker may warn that Homebrew's
libraries were built for another macOS version, which is harmless.

## Use it

```sh
./shot new demo                      # write a demo.tape to start from
./shot demo.tape                     # play it and make its outputs
./shot demo.tape -o demo.mp4         # make this video instead of the tape's
./shot -q < demo.tape                # from standard input, printing only errors
./shot record > demo.tape            # write a tape of what you do in a shell
./shot validate *.tape               # check tapes without running them
./shot themes                        # list the 348 color themes
./shot manual                        # everything else
```

A tape runs real commands with your permissions, so read one before you play
it.

`./shot completion zsh` writes completions, also for bash and fish.

### Publish a GIF

```sh
./shot publish demo.gif              # upload it and print its address
./shot --publish demo.tape           # play a tape, then upload its GIF
```

This uses Charm's own service, vhs.charm.sh. Anyone with the address can see the
GIF.

### Play tapes over SSH

```sh
VHS_AUTHORIZED_KEYS_PATH=~/.ssh/authorized_keys ./shot serve

# In another terminal
ssh -p 1976 localhost < demo.tape > demo.gif
```

A tape can run any command, so this gives a shell to everyone it lets in.
Without `VHS_AUTHORIZED_KEYS_PATH` that is anyone who can connect. It listens on
localhost unless `VHS_HOST` says otherwise; the manual lists the other
variables, which are those of VHS.

## Write a tape

```elixir
Output demo.gif                 # or .mp4, .webm, .txt, or a directory/ of frames
Set FontSize 28
Set Width 1000
Set Height 400
Set Theme "Dracula"

Hide                            # set up without showing it
Type "cd $(mktemp -d); clear" Enter
Show

Type "sleep 1; echo done" Enter
Wait+Screen /(?m)^done/         # or just Wait, until the prompt is back
Screenshot done.png
Sleep 2s
```

| | |
|---|---|
| `Type "ls"`, `Type@10ms "ls"` | Type text, at a speed of its own if you like |
| `Enter`, `Tab`, `Backspace 5`, `Up@50ms 3` | Press a key, repeatedly |
| `Ctrl+C`, `Alt+.`, `Shift+Tab` | Press keys together |
| `Sleep 500ms` | Keep recording for a while |
| `Wait`, `Wait+Screen@10s /regex/` | Keep recording until the last line or the screen matches |
| `Hide`, `Show` | Stop and resume recording |
| `Screenshot a.png` | Save the current picture |
| `Copy "text"`, `Paste` | Use the clipboard (yours, so it is overwritten) |
| `Env NAME "value"` | Set an environment variable |
| `Require git` | Stop at once if a program is missing |
| `Source setup.tape` | Include another tape |
| `Set WindowBar Colorful` | Change a setting; settings go before the first command |

The [VHS command reference](https://github.com/charmbracelet/vhs#vhs-command-reference)
describes all of them, with every setting for fonts, themes, margins, window
bars, speed and shells.

## Tests

```sh
blood test
```

This needs bash and FFmpeg. The tests type a few harmless commands of their own
into a shell. One plays a whole tape and checks the pixels of the GIF, video
and screenshot that come out. Others publish to an SSH server inside the test,
so nothing is uploaded.

Bloodshot was also compared by hand with VHS at commit `7952ba1` (2.0.1), on a
handful of tapes written for it:

- **Parsing:** the same verdict, valid or not, on all 109 tapes in the VHS
  repository. These were only checked, not played.
- **Size:** the same image size, rows and columns.
- **Keys:** the same bytes for about 40 key presses.
- **Pictures:** in five of six screenshots, under 0.2% of pixels were visibly
  different. The sixth had Chinese text drawn in another fallback font.

## Differences from VHS

Different on purpose:

- A missing shell or margin image is an error, and so are numbers that make no
  sense, such as `Set Framerate 0`.
- Frames follow a fixed clock. Recordings ran 2 to 5% longer than those of VHS
  in the comparison.
- `shot new` does not overwrite a tape.
- `shot record` also understands Home, End, Shift+Tab, Alt and Ctrl with arrows,
  and the arrow keys as zsh sends them.
- `shot serve` stops a tape when its client hangs up. Lines with options in an
  `authorized_keys` file, such as `command="..."`, are ignored.
- There is no reminder about vhs.charm.sh after each recording.

Not quite the same:

- Characters missing from your font can come from another fallback font.

Not supported:

- Completions for PowerShell.
- Windows. Linux has not been tried, nor have shells other than bash and zsh,
  though the ones VHS knows are set up the same way.

## License and credit

VHS is by [Charmbracelet](https://charm.land), and this port follows its source
closely. Bloodshot is not affiliated with them. It is under the
[MIT license](LICENSE), like VHS. [THIRD_PARTY.md](THIRD_PARTY.md) covers
xterm.js and the libraries, and [THEME_CREDITS.md](THEME_CREDITS.md) the authors
of the themes.

[Logo](assets/mark.svg) lettering in
[Anton](https://fonts.google.com/specimen/Anton).
