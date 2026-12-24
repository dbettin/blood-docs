# blood-termstream

**Terminal stream tools for Blood.** Small pure tools for the byte stream of a terminal: strip ANSI/VT escapes, keep a bounded scrollback ring that can be read incrementally, and hide the sentinel wrapper of an automated command. No dependencies, no I/O.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "termstream", source: .Git { url: "https://github.com/msalexms/blood-termstream", tag: "v0.4.0" } }
]
```

Then run `blood pkg lock`.

## Use

```blood
let text = termstream.strip_ansi(std.bytes.of_str("\x1b[32mok\x1b[0m\r\n"))   // "ok\n"

let ring = termstream.OutputRing.new(1048576)
ring.push(std.bytes.of_str("hello"))
let slice = ring.read_since(0, 4096, true)     // slice.text, slice.next_seq
```

## API

| API | What it does |
| --- | --- |
| `strip_ansi` | Removes CSI, OSC, DCS and control characters; normalizes CRLF |
| `whole_lines` | How much of a stream is whole lines, for recording it to a file as it arrives |
| `OutputRing` | `push`, `read_since`, `tail_text`, sequence numbers that survive wrapping |
| `EchoFilter` | Hides `__AMS_S_<token>__` / `__AMS_E_<token>__` wrappers from what is painted |

## Standards

`strip_ansi` follows ECMA-48 for the shape of control sequences and
[xterm](https://invisible-island.net/xterm/ctlseqs/ctlseqs.html) for unfinished ones. It removes
sequences without obeying them: text a program moved around with the cursor comes out in the order
it was sent. The one exception is moving to the first column of a row (CUP, HVP, CNL, CPL), which ends
the line, because ConPTY sends that where a program printed a newline.

## Limits

- `EchoFilter` is for streams that arrive in order (SSH), not for ConPTY, which repaints with cursor moves.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
