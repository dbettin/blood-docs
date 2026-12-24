# blood-winshells

**Shell discovery for Blood, on Windows and Linux.** On Windows it finds PowerShell 7, Windows PowerShell, Command Prompt, Git Bash and WSL. On Linux, the user's shell and those in `/etc/shells`.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "winshells", source: .Git { url: "https://github.com/msalexms/blood-winshells", tag: "v0.2.0" }, caps: [.Env, .Fs] }
]
```

Then run `blood pkg lock`.

## Use

```blood
provide { std.sys.Host } {
    for shell in winshells.detect_shells() {
        std.sys.Stdio.write_out(std.bytes.of_str("${shell.label}: ${shell.program}\n"))?
    }
}
```

## API

| API | What it does |
| --- | --- |
| `detect_shells` | Id, label, full program path and default arguments of each shell |
| `default_shell` | PowerShell 7, else Windows PowerShell, else `cmd.exe`. On Linux `$SHELL`, else bash, else `sh` |
| `parse_wsl_distros` | Names from the UTF-16 output of `wsl -l -q` |

## Limits

- `detect_shells` offers WSL as one entry; run `wsl -l -q` yourself and use `parse_wsl_distros` to list distributions.
- On Linux a shell that is installed but isn't in `/etc/shells` nor in `$SHELL` isn't found.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
