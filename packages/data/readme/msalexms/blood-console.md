# blood-console

**The terminal your program runs in, for Blood.** Raw mode, its size and what is typed, the same on Windows and Linux. No dependencies.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "console", source: .Git { url: "https://github.com/msalexms/blood-console", tag: "v0.1.1" }, caps: [.Stdio, .Tty], allow_ffi: true }
]
```

Your own package also has to declare that it uses FFI, or `provide` of `ConsoleSys` is refused:

```blood
ffi: Ffi {}
```

Then run `blood pkg lock`.

## Use

This shows the bytes of each key until you press `q`:

```blood
namespace app

pub fn main() -> u8 {
    provide { std.sys.Host, console.ConsoleSys } {
        let c = console.Console.enter()
        let (cols, rows) = c.size()
        say("$cols by $rows. Press keys, and q to end.\r\n")
        let keys = std.bytes.Bytes.new()
        loop {
            keys.clear()
            if !c.read(100, mut keys) { break }
            let end: bool = false
            for b in keys.view_of() {
                say("$b ")
                if b == 113 { end = true }
            }
            if end { break }
        }
        say("\r\n")
        c.leave()
    }
    0
}

fn say(text: str) needs { std.sys.Stdio } {
    let _ = try { std.sys.Stdio.write_out(std.bytes.of_str(text))?; true } catch { _ => false }
}
```

## API

| Function | What it does |
| --- | --- |
| `Console.enter` | raw mode: keys come as they are typed, without echo, also Ctrl+C |
| `Console.look` | leaves the keys as they are: to ask for a line, or only to know the size |
| `Console.leave` | puts everything back; call it before the program ends |
| `Console.size` | columns and rows, or 80 by 24 when the output isn't a terminal |
| `Console.read` | waits up to some milliseconds and adds what was typed; false when there is no more |
| `input_is_terminal`, `output_is_terminal` | false for a file or a pipe |

Ask for `size` again now and then: there is no event when the window changes.

## On each system

| | |
| --- | --- |
| Windows | the console functions of Win32. Keys arrive as UTF-8 and VT sequences, and the output takes both. |
| Linux | `termios` through Blood's `std.sys.Tty`, and `poll`. The terminal already speaks UTF-8 and VT. |

It should work on macOS as on Linux, but nobody has tried it.

In raw mode on Linux `\n` only goes down a line: write `\r\n`, which is right everywhere.

## Limits

- It gives bytes, not named keys: an arrow is `ESC [ A`.
- On Windows, `read` from a pipe or a file waits as long as it takes, whatever time you give it.
- If the program ends without `leave`, the terminal stays in raw mode; `reset` fixes it on Linux.
- The mouse stays with the terminal until your program writes `ESC [ ? 1000 h` and the like; then its
  clicks come among the keys as escape sequences.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
