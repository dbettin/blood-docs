<div align="center">

<img src="assets/logo.png" width="340" alt="Tarot MCP: a tarot card with a red gem in the shape of a drop of blood">

# Tarot MCP in Blood

**A complete tarot deck for your AI.**

Shuffle it, draw from it, lay out spreads, look up any card, and see the artwork.<br>
A Model Context Protocol server in one 0.8 MB program, written in Blood.

[What's in it](#whats-in-it) · [Quick start](#quick-start) · [Connect it](#connect-it) · [Tools](#tools) · [Docker](#docker) · [Configuration](#configuration) · [Development](#development)

<br>

<img src="assets/images/major_arcana_fool.png" width="104" alt="The Fool">
<img src="assets/images/major_arcana_priestess.png" width="104" alt="The High Priestess">
<img src="assets/images/minor_arcana_cups_ace.png" width="104" alt="Ace of Cups">
<img src="assets/images/minor_arcana_swords_queen.png" width="104" alt="Queen of Swords">
<img src="assets/images/major_arcana_star.png" width="104" alt="The Star">
<img src="assets/images/major_arcana_world.png" width="104" alt="The World">

</div>

---

## What's in it

**The whole deck.** All 78 Rider–Waite–Smith cards, 22 Major and 56 Minor Arcana. Each has a name, an address of its own and its original artwork, both upright and reversed: 156 pictures in all.

**Four tools** for the AI to use:

| Ask your AI | Tool | What comes back |
| --- | --- | --- |
| *"Draw me five cards."* | [`draw_cards`](#draw_cards) | Any number of cards from a fresh shuffle |
| *"Lay out a horseshoe spread."* | [`draw_spread`](#draw_spread) | One of seven spreads, with positions and pictures |
| *"Show me the Queen of Swords."* | [`fetch_images`](#fetch_images) | The artwork of up to 10 cards |
| *"Which cards are in the deck?"* | [`get_full_deck`](#get_full_deck) | All 78 cards with their names and addresses |

**Two ways to connect.** Over stdio, your AI client starts the program itself. Over HTTP, it runs as a service that several clients can share, with a health check and protection against DNS rebinding.

**Made to be trusted**

- Every draw is a fair shuffle from the system's cryptographic random source.
- It runs on your computer, needs no account and keeps nothing.
- It starts and answers in about 5 ms, and rests at about 2 MB of memory.
- It holds no opinions: it deals the cards, and what they mean belongs to whoever is reading.

---

## Quick start

**With Docker**, nothing else to install:

```bash
git clone https://github.com/Traves-Theberge/Tarot-Mcp-Blood.git
cd Tarot-Mcp-Blood
docker compose up -d
```

The first run compiles the server, which takes a few minutes. It then answers at `http://127.0.0.1:8787/mcp`, reachable from your computer only.

**From source**, with Blood 0.0.21 on Linux, or in WSL on Windows:

```bash
git clone https://github.com/Traves-Theberge/Tarot-Mcp-Blood.git
cd Tarot-Mcp-Blood
blood build tarot.main -o out/tarot
```

In WSL, clone onto the Linux disk: Blood does not work on `/mnt/c`. The program finds `assets/images` beside itself or in any folder above it. To install it elsewhere, copy that folder along.

## Connect it

**Claude Code**

```bash
# the Docker service
claude mcp add --scope user --transport http tarot http://127.0.0.1:8787/mcp

# or the program you built
claude mcp add --scope user tarot -- /path/to/Tarot-Mcp-Blood/out/tarot
```

**Other clients**, in their MCP settings:

```jsonc
// the Docker service
{ "mcpServers": { "tarot": { "type": "http", "url": "http://127.0.0.1:8787/mcp" } } }

// or the program you built
{ "mcpServers": { "tarot": { "command": "/path/to/Tarot-Mcp-Blood/out/tarot" } } }
```

Then ask: *"Deal me a past, present, future spread and show me the cards."*

<details>
<summary><b>Windows client, server in WSL</b></summary>

```json
{ "mcpServers": { "tarot": { "command": "wsl.exe", "args": ["-d", "Ubuntu", "-e", "/path/to/Tarot-Mcp-Blood/out/tarot"] } } }
```

Put the name of your own distribution in place of `Ubuntu`; `wsl -l` lists them. For Claude Code, run this in PowerShell, because Git Bash rewrites the path:

```powershell
claude mcp add --scope user tarot -- wsl.exe -d Ubuntu -e /path/to/Tarot-Mcp-Blood/out/tarot
```

</details>

<details>
<summary><b>Docker on demand</b>, no service left running</summary>

```json
{ "mcpServers": { "tarot": { "command": "docker", "args": ["run", "-i", "--rm", "tarot-mcp-blood"] } } }
```

`-i` is required: the messages travel over the container's standard input. Build the image first with `docker compose build`.

</details>

<details>
<summary><b>HTTP without Docker</b></summary>

```bash
MCP_TRANSPORT=http out/tarot
```

The address is the same: `http://127.0.0.1:8787/mcp`.

</details>

---

## Tools

### `draw_cards`

Draws cards from a freshly shuffled deck.

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| `count` | integer, 1–78 | `1` | Anything else is refused |
| `reversals` | boolean | `true` | Whether cards can fall reversed, at even odds |

```jsonc
// draw_cards({ "count": 3 })
[
  { "name": "The Tower (reversed)", "uri": "tarot://card/major/16/reversed", "reversed": true },
  { "name": "Three of Cups",        "uri": "tarot://card/minor/cups/3",      "reversed": false },
  { "name": "Ace of Wands",         "uri": "tarot://card/minor/wands/ace",   "reversed": false }
]
```

Draw everything you need in **one call**: every call shuffles the full deck, so three calls can deal the same card twice.

### `draw_spread`

Deals a named spread and shows it: a list of the cards, then each card's position and name with its picture.

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| `spread` | string | required | One of the names below |
| `reversals` | boolean | `true` | Whether cards can fall reversed, at even odds |
| `images` | boolean | `true` | `false` leaves out the pictures, for a much smaller reply |

| Name | Cards | Positions |
| --- | :---: | --- |
| `single_card` | 1 | The card |
| `past_present_future` | 3 | Past · Present · Future |
| `situation_action_outcome` | 3 | Situation · Action · Outcome |
| `mind_body_spirit` | 3 | Mind · Body · Spirit |
| `relationship` | 5 | You · The other person · The connection · The challenge · Where it may lead |
| `horseshoe` | 7 | Past · Present · Hidden influences · Obstacles · Surroundings · Advice · Outcome |
| `celtic_cross` | 10 | Present · Challenge · Foundation · Recent past · Possible outcome · Near future · Self · Surroundings · Hopes and fears · Outcome |

<table>
<tr>
<td align="center" valign="top"><img src="assets/images/minor_arcana_cups_2.png" width="120" alt="Two of Cups"><br><sub><b>Past</b><br>Two of Cups</sub></td>
<td align="center" valign="top"><img src="assets/images/minor_arcana_swords_3_reversed.png" width="120" alt="Three of Swords (reversed)"><br><sub><b>Present</b><br>Three of Swords (reversed)</sub></td>
<td align="center" valign="top"><img src="assets/images/major_arcana_temperance.png" width="120" alt="Temperance"><br><sub><b>Future</b><br>Temperance</sub></td>
</tr>
</table>

### `fetch_images`

Returns the artwork of cards as PNG pictures.

| Parameter | Type | Notes |
| --- | --- | --- |
| `uris` | string[], 1–10 | Card addresses exactly as another tool returned them |

If one address fails, the other pictures still come back, with the problem as text beside them and `isError` set.

### `get_full_deck`

Lists all 78 cards, upright, with their names and addresses. It takes no parameters.

### Card addresses

```
tarot://card/major/{0-21}             tarot://card/major/0
tarot://card/minor/{suit}/{value}     tarot://card/minor/cups/ace
                      …/reversed      tarot://card/major/16/reversed
```

Suits are `wands`, `pentacles`, `swords` and `cups`. Values are `ace`, `2` to `10`, `page`, `knight`, `queen` and `king`.

---

## Docker

The Dockerfile compiles one static program and puts it in an empty image with the pictures: no shell, no system, no package manager. It is tested on 64-bit Intel and AMD; the steps for ARM are there but untested.

```bash
docker compose up -d                       # as a service, on 127.0.0.1:8787
curl http://127.0.0.1:8787/health          # {"status":"ok","transport":"http","endpoint":"/mcp"}
docker run -i --rm tarot-mcp-blood         # over stdio, for as long as a client is connected
```

The service runs without root, with a read-only file system and no extra privileges, and Docker checks its health every 30 seconds. If port 8787 is taken, choose another and use it in the client's address too:

```bash
TAROT_PORT=9000 docker compose up -d
```

## Configuration

| Variable | Default | Meaning |
| --- | --- | --- |
| `MCP_TRANSPORT` | `stdio` | `stdio` or `http` |
| `MCP_HTTP_HOST` | `127.0.0.1` | Address to listen on. The image sets `0.0.0.0` |
| `MCP_HTTP_PORT` | `8787` | Port to listen on |
| `MCP_HTTP_PATH` | `/mcp` | Path of the MCP endpoint |
| `MCP_ALLOWED_HOSTS` | loopback names with the port | `Host` headers to accept, separated by commas, as protection against DNS rebinding. Empty accepts all: only safe behind a trusted proxy |

`tarot --health` asks a running server with the same settings whether it is well, and exits with 0 if so.

---

## Limits

The HTTP service protects itself from clients that ask for too much:

| What | Limit |
| --- | --- |
| Size of a request | 10 MB, then it answers 413 |
| Connections at once | 900; more wait their turn |
| Requests waiting on one connection | 16 |
| Input and unsent replies in memory | 64 MB in all, then new requests get 503 and pictures wait |
| A client that takes nothing of its reply | disconnected after 30 seconds |

`MCP_HTTP_HOST` takes IP addresses and names from `/etc/hosts`; other names are not looked up.

## Development

```
src/
├── cards/              The deck, names, addresses, fair draws and spreads
├── mcp/                JSON, message checks, the protocol and the four tools
├── transport/          stdio, HTTP and the health check
├── config.blood        Settings from the environment
├── main.blood          Entry point
└── tarot_tests.blood   Tests that span several parts
assets/images/          156 pictures: 78 cards, both ways up
Dockerfile              Compiles the server and packs it with the pictures
docker-compose.yml      Runs it as a local service
```

```bash
blood check && blood test && blood lint
```

The tests cover the deck, every spread and its pictures, the fairness of draws, settings, HTTP parsing, and thousands of randomly damaged messages.

> Blood is pre-alpha, and this project is pinned to 0.0.21.

## License

[MIT](LICENSE)

<div align="center">
<br>
<sub>Artwork: Rider–Waite–Smith, 1909, drawn by Pamela Colman Smith. Public domain.</sub>
</div>
