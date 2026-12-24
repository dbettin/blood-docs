# pnkt-tui

pnkt in the terminal, written in [Blood](https://blood-lang.org/). It does what
[pnkt-web](https://github.com/ocricci/pnkt-web) does, against the same pnkt-api.

```sh
blood build pnkt_tui.main -o pnkt-tui     # Blood 0.0.19, Clang 16+ and lld
./pnkt-tui                                # the first board
./pnkt-tui boards                         # all boards
./pnkt-tui tickets/9                      # a ticket, like the web address
./pnkt-tui --api-url http://localhost:8080/api
```

The API defaults to `$PNKT_API_URL`, or `http://127.0.0.1:8000/api` (where `laravel dev` serves it).
The day/night choice is kept in `~/.config/pnkt/tui-theme`.

## With Docker

The API and web app come from pnkt-web's compose file, and the TUI has its own image:

```sh
docker compose -f ../pnkt-web/compose.yaml up -d --build   # API + web on :8080
docker build -t pnkt-tui .
docker run -it --rm --network host -e COLORTERM=truecolor \
  -v /etc/localtime:/etc/localtime:ro -v pnkt-tui-config:/config \
  pnkt-tui --api-url http://localhost:8080/api
```

Stop the stack with `docker compose -f ../pnkt-web/compose.yaml stop`. The data stays in the
`pnkt-web_pnkt-data` volume.

## Keys

Everything that can be clicked can also be reached from the keyboard. `?` shows this list in the app.

| Key | Does |
| --- | --- |
| Arrows, `hjkl`, Tab | Move between things |
| Enter | Open, press, edit |
| Esc | Cancel, or back to the board |
| Shift+←/→ | Move the chosen ticket (the mouse can drag it) |
| `n` / `b` | New ticket / all boards |
| Ctrl+S or Ctrl+Enter | Save a description or comment |
| Alt+← | Back |
| `t` / `r` | Day or night / reload |
| `q`, Ctrl+Q | Quit |

## Where it differs from the web

A terminal has one text size and no fades, so:

- A resting card shows more of its description instead of growing its text.
- Tooltips appear on the bottom line.
- Addresses are command arguments, and Alt+← stands in for the back button.
- The theme switch and sheet transitions are instant.

## Code

| File | Holds |
| --- | --- |
| `app.blood` | State, and what every action and key does (no I/O) |
| `api.blood` | HTTP calls and the queued commands |
| `view*.blood`, `paint.blood` | Drawing, click targets, keyboard movement |
| `field.blood` | Text editing and tag autocomplete |
| `main.blood` | Arguments, the event loop, the mouse |

```sh
blood check && blood test
```
