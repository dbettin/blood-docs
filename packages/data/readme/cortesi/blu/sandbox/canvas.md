# Canvas host

Call `sandbox.canvas.install(mut vm)?` on a new blu VM, then use one
`sandbox.canvas.Canvas.new()` for that VM. Send host calls for
`sandbox.canvas.SERVICE` to `canvas.call(mut vm, function, args)?`.
Luau sees a frozen `canvas` table, also available through
`require("canvas")`.

After the script runs, `canvas.callback(vm)` returns the most recently
registered animation function, if any. Call it with elapsed seconds and
seconds since the last frame. The VM keeps the closure alive during
collection. Reuse the VM across frames. The playground normally gives
each frame a fresh gas budget and keeps a cumulative profile.

`canvas.snapshot()` returns a JSON array for the renderer. Each command is
an array with the operation name followed by its arguments in
[Luau order](api.d.luau), including defaults. Colors are hexadecimal RGB
or RGBA. The drawing surface measures 480 by 360 units. A snapshot keeps
earlier drawing until a successful `canvas.clear` discards it.

One drawing may hold 20,000 commands and 100,000 points. A polyline or
polygon counts each vertex. Other commands count once. The Blood host
also caps retained UTF-8 text at 1 MiB and an input color name at 256 bytes.
It preserves Luau's double precision for coordinates.

After changing `api.d.luau`, run `python3 sandbox/canvas/embed.py` from
the workspace root to update the declaration used by the checker and VM.
Run `./check.sh sandbox/canvas/` for the host tests.

The API declaration, palette and drawing behavior come from Aldo Cortesi's
[Ruau Sandbox canvas](https://github.com/cortesi/ruau-sandbox/blob/97ecfb4/crates/ruau-sandbox/src/canvas.rs),
under the [MIT license](../../LICENSE).
