# drive

Drive a running game or app by asking it what's on screen, then compare its frame with the real thing.

> [!NOTE]
> ## The idea is Marrow's
> **[Marrow](https://marrowmc.com)** ([source](https://github.com/MarrowMC/marrow)), by Luke Parker ([Hona](https://github.com/Hona)) and contributors, is where this pattern comes from: ask the game for a semantic UI tree, act on it with `drive`, and check the picture with a 5× amplified pixel diff. Marrow builds all of that into a Minecraft mod loader written in Blood, over local HTTP and MCP. **If you are testing Minecraft mods, use Marrow.**
>
> This repository is a small take on their idea for things that aren't Marrow: a standalone command-line client and a plain protocol that any game or app can answer. It contains no Marrow code.

**Early:** this is the client, the protocol and the image diff. Your app has to implement the protocol.

## Try it

Needs [Blood](https://github.com/anomalyco/blood) `v0.0.19`, and Python 3 for the example app.

```sh
blood build drive.main -o drive

./drive --app "python3 examples/counter.py" tree
./drive --app "python3 examples/counter.py" run examples/click.drive
```

## Commands

```text
drive tree                          widgets: id, role, bounds, text, visible, enabled
drive state                         what the app says is true right now
drive act click <id> | <x> <y>      also: key, transfer, equip, craft, use, move
drive step [N]                      advance N frames
drive capture <out.png>             save the current frame
drive diff --real <ref.png>         capture, then compare with a reference
drive diff --real a.png --blood b.png --out sheet.png      compare two images you already have
drive run <script>                  several verbs over one session
```

Reach the app with `--app "<command>"` (stdin and stdout) or `--port <n>` (TCP on `127.0.0.1`). The full contract is in [docs/protocol.md](docs/protocol.md).

## The image diff

`drive diff` writes a `REAL | BLOOD | DIFF` sheet ("BLOOD" is your render: the tool was made for rewrites in Blood) and reports structural similarity, edge overlap and colour drift in words, such as `too white +18 RGB`. The heatmap is amplified 5×; the scores are not.

## Rules that make it worth anything

An `act` must run the same code a player's input runs. No granting items, no teleporting, no test-only shortcuts. `tree` and `state` must come from the live objects the frame is drawn from.

## Licence

[MIT](LICENSE).
