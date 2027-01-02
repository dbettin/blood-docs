---
title: Files, processes and sockets
description: A Blood program reaches the disk, other programs and the network through services in std.sys. Tests can swap those for versions that run in memory.
---

The services in `std.sys` are:

- `Fs` for files
- `Process` for other programs
- `Net` for sockets
- `Stdio` for the terminal

A service is a set of calls. Any function that uses one has to list it in `needs`. The caller then picks an implementation, called a layer, with [`provide`](provide).

`main` provides the real layers. The file examples here provide an in-memory layer instead, so they never touch your disk.

Any of these calls can fail with `std.sys.IoError`. Its `kind` is one of `NotFound`, `Denied`, `Exists`, `IsDir`, `NotEmpty`, `TimedOut`, `BrokenPipe` and a few more. The error also holds the `path`, program or address the call was about.

## Reading and writing files

```blood
test "save and load settings" {
    provide { std.sys.MemFs } {
        std.sys.Fs.make_dir_all("app/data")?
        std.sys.write_text("app/data/settings.txt", "theme = dark\n")?
        assert std.sys.Fs.exists("app/data/settings.txt")?
        let text = std.sys.Fs.read_text("app/data/settings.txt")?
        assert text.trim() == "theme = dark"
        let names = std.sys.Fs.list("app/data")?
        assert names.len() == 1 && names[0].name == "settings.txt"
        assert std.sys.Fs.stat("app/data/settings.txt")?.len == 13
        std.sys.Fs.remove_tree("app")?
        assert !std.sys.Fs.exists("app")?
    }
}
```

| Call | Does |
|---|---|
| `Fs.read_text(path)`, `Fs.read(path)` | The whole file as `str` (fails with `std.Malformed` on bad UTF-8) or as bytes |
| `std.sys.write_text(path, s)`, `Fs.write(path, bytes)` | Replace the file, creating it if needed. On a real disk this writes a temporary file, flushes it and renames it over the old one |
| `Fs.write_atomic(path, bytes)` | The same rename without the flush. Readers still never see half a file, but a power cut can lose the write |
| `Fs.write_durable(path, bytes, mode)` | Like `Fs.write`, with a `std.os.SyncMode` that picks how hard to flush |
| `Fs.list(dir)` | `DirEntry` values with `name`, `kind` and `hidden` |
| `Fs.stat(path)` | `Stat` with `kind`, `len`, `modified`, `mode` and more. A symlink reports itself, with `kind` `.Symlink`, not the file it points to |
| `Fs.exists`, `make_dir_all`, `create_dir`, `remove`, `remove_tree`, `rename`, `copy_file` | What their names say |
| `Fs.read_regular_bounded(path, max)` | Read a regular file, refusing one larger than `max` bytes or that isn't a regular file |

If the program crashes, none of these write calls leaves a half-written file behind. `write_atomic` skips the flush, which saves time on files you rewrite often, such as caches. Use it only where losing the last write in a power cut doesn't matter.

For a file name that may not be valid UTF-8, use the `_os` calls, such as `Fs.read_os` and `Fs.open_os`. They take a `std.path.OsPath` instead of a `str`.

## Working with paths

A path is a plain `str`, and `std.path` takes it apart and puts it back together. These calls split on `/` on every system, Windows included:

```blood
test "take a path apart" {
    let p = std.path.join("logs/2027", "app.log.gz")
    assert p == "logs/2027/app.log.gz"
    assert std.path.parent(p)? == "logs/2027"
    assert std.path.file_name(p)? == "app.log.gz"
    assert std.path.extension(p)? == "gz"
    assert std.path.with_extension(p, "txt")? == "logs/2027/app.log.txt"
    assert std.path.with_extension(p, "")? == "logs/2027/app.log"
    assert std.path.normalize("src/./lib/../main.blood") == "src/main.blood"
    assert std.path.relative("/repo/docs", "/repo/src/a.blood") == "../src/a.blood"
}
```

| Call | Returns | Fails with `std.NotFound` when |
|---|---|---|
| `join(a, b)` | `a/b`. If `b` starts with `/`, only `b` | Never |
| `parent(p)` | Everything before the last `/`. A bare name such as `notes.txt` gives `""` | `p` is empty or `/` |
| `file_name(p)` | The last part of `p` | `p` is empty or `/`, or ends in `.` or `..` |
| `extension(p)` | The text after the last `.` in the file name. A dotfile such as `.bashrc` has none | There's no extension |
| `with_extension(p, ext)` | `p` with its extension swapped for `ext`. An empty `ext` removes it | `p` has no file name |
| `normalize(p)` | `p` with each `.` removed and each `..` folded into the part before it | Never |
| `relative(base, p)` | The path from the folder `base` to `p`. Equal paths give `"."` | Never |
| `is_abs(p)` | `true` if `p` starts with `/` | Never |

`normalize` and `relative` work on the text alone and never read the disk. If `lib` in `src/lib/..` is a symlink, the folder the real path leads to can differ from the one `normalize` returns.

Windows paths with `\` and drive letters need the `_in` version of a call, with `std.path.host_flavor()` as the first argument. It's `.Windows` when you build for Windows and `.Posix` everywhere else. `std.path.join_in(.Windows, "C:\\data", "x")` is `C:\data\x`, while plain `join` gives `C:\data/x`.

## Handling a missing file

Catch the kind of failure you expect and pass the rest on:

```blood
fn load_or_default(path: str) -> str needs { std.sys.Fs } fails { std.Malformed, std.sys.IoError } {
    try { std.sys.Fs.read_text(path)? } catch {
        std.sys.IoError { kind: .NotFound, .. } => "theme = light"
        _ => ?
    }
}

test "a missing file falls back" {
    provide { std.sys.MemFs } {
        assert load_or_default("nope.txt")? == "theme = light"
    }
}
```

When any failure should give the default, `std.sys.Fs.read_text(path) ?? "theme = light"` is shorter.

## Reading a file in pieces

`Fs.open` returns a `std.os.Fd`. It's a [linear](linear-types) handle, which means the compiler won't accept code that might forget to close it. Put the close in a `defer` and it runs however the block ends, including on a failure:

```blood
test "read a file in pieces" {
    provide { std.sys.MemFs } {
        std.sys.write_text("big.log", "abcdefghij")?
        let fd = std.sys.Fs.open("big.log", .Read)?
        defer { std.sys.Fs.close_quiet(move fd) }
        let buf = std.bytes.Bytes.with_capacity(4)
        let total: u64 = 0
        loop {
            buf.clear()
            let n = std.sys.Fs.read_some(fd, mut buf)?
            if n == 0 { break }
            total += n
        }
        assert total == 10
    }
}
```

The second argument to `open` is a `std.sys.OpenHow`. It can be `.Read`, `.WriteOnly`, `.Truncate`, `.Append`, `.CreateNew` (fails with `Exists` if the file is there), `.ReadWrite` or one of a few others. Some of them have a `NoFollow` form that refuses a symlink.

Once you have a handle, you can also call:

- `read_at` and `write_at`, to work at a given position
- `size`, `truncate` and `sync`

`Fs.mmap_ro_os` maps a file read-only into memory.

## Locking a file

If two copies of a program update the same file, they need a lock. `Fs.with_lock` takes an advisory lock, runs the block, and releases the lock however the block exits:

```blood
test "lock a file while you change it" {
    provide { std.sys.MemFs } {
        let n = std.sys.Fs.with_lock("counter.lock", .Exclusive) {
            std.sys.write_text("counter", "1")?
            1u64
        }?
        assert n == 1
    }
}
```

To release the lock yourself, use one of these. Each returns a linear `Fs.Lock`:

- `Fs.lock_path(path)` waits for the lock.
- `try_lock_path` returns `.None` instead of waiting.
- `lock_path_within` waits, but gives up after a timeout.

The in-memory layers never wait for a lock: in a test, asking for one that's already held gets `WouldBlock`.

## Walking a directory tree

`std.fs_ops.walk_dir(root)` returns every entry below `root` as a `WalkEntry` with `path`, `is_dir` and `depth` (1 for a direct child).

The order is fixed: depth first, a directory before its contents, and each directory's children by name. `root` itself isn't an entry. Symlinks are listed but never followed, so a link back up the tree can't make the walk loop.

```blood
test "walk a tree" {
    provide { std.sys.MemFs } {
        std.sys.Fs.make_dir_all("site/posts")?
        std.sys.write_text("site/index.md", "home")?
        std.sys.write_text("site/posts/one.md", "1")?
        let report = std.fs_ops.walk_dir_report("site")?
        let lines: Vec<str> = []
        for e in report.entries { lines.push("${e.depth} ${e.path} ${e.is_dir}") }
        assert lines == ["1 site/index.md false", "1 site/posts true", "2 site/posts/one.md false"]
        assert report.skipped.len() == 0
    }
}
```

If `root` can't be listed, the walk fails with `IoError`. A directory further down that can't be listed (no permission, or deleted mid-walk) is skipped instead.

`walk_dir` drops those silently. `walk_dir_report` returns a `WalkReport` whose `skipped` names them, so you can tell the user which parts of the tree went unread.

## Temporary files

`std.fs_ops.TempFile.create(prefix)` creates an empty file in the system's temporary directory (`TMPDIR`, else `/tmp`). It needs `Env` to find that directory.

The file is named `.<prefix>.blood-tmp-` plus the process ID and a random number. Only you can read or write it.

A `TempFile` is linear, so you end it with one of two calls:

- `remove` closes the file and deletes it.
- `close` keeps the file at `path()`.

`write_all` appends bytes.

```blood
test "a scratch file that cleans up after itself" {
    provide { std.sys.Env.Empty, std.sys.MemFs } {
        std.sys.Fs.make_dir_all(std.sys.temp_dir())?
        let path = {
            let t = std.fs_ops.TempFile.create("report")?
            defer std.fs_ops.TempFile.remove(move t)
            t.write_all("draft")?
            assert std.sys.Fs.read_text(t.path())? == "draft"
            t.path()
        }
        assert path.starts_with("/tmp/.report.")
        assert !std.sys.Fs.exists(path)?
    }
}
```

A `prefix` containing `/`, `\` or NUL fails with `Invalid`. `remove` ignores errors, so it's safe in a `defer`.

`std.fs_ops.ensure_parent(path)` creates the missing directories above `path`, but it calls the OS directly: it needs `std.os.Libc` rather than `Fs`, so an in-memory layer doesn't apply to it. Prefer `Fs.make_dir_all` in code you want to test in memory.

## Walking with .gitignore rules

The `walk` package is the walker behind Blood's own `bgrep` and `bfd` tools. Its README is `pkg/walk/README.md` in the Blood repository.

- It skips what `.ignore` files exclude. Inside a Git repository it also skips what `.gitignore` and `.git/info/exclude` exclude.
- It skips hidden entries unless you set `hidden: true`.
- It records a directory it can't read in `all_errors()` instead of stopping.

Its `package.blood` asks for `.Env` and `.Fs`, and it uses one foreign function on macOS. Your dependency needs `Dep { name: "walk", caps: [.Env, .Fs], allow_ffi: true }`.

```blood show
fn count_files(root: str) -> u64 needs { std.sys.Fs, std.sys.Stdio } {
    let w = walk.Walk.new(walk.Options.from_strs([root.clone()]))
    let n: u64 = 0
    loop {
        match w.next() {
            .Some(e) => if e.kind is .File { n += 1 },
            .None => break,
        }
    }
    for bad in w.all_errors() { std.sys.Stdio.eprintln("could not read $bad") }
    n
}
```

`Walk.next` works through `Fs` and leaves out names that aren't valid UTF-8. `Walk.next_raw` reads the directories itself, keeps those names, and also needs `std.os.Libc`. Don't mix the two on one `Walk`.

In 0.0.26, `RawWalk` was merged into `Walk`. If you used `RawWalk.next()`, call `next_raw()` now: `next()` still compiles, but it's the `Fs` version.

## Watching files for changes

The `watch` package reports what changes under a directory tree. It uses inotify on Linux, FSEvents on macOS and `ReadDirectoryChangesW` on Windows. Its README is `pkg/watch/README.md`.

Your dependency needs `caps: [.Clock, .Env, .Fs]` and `allow_ffi: true`. `next_batch` also needs `std.os.Libc`.

- A `Watch` is linear: you have to close it exactly once. Close it in a `defer`.
- `next_batch` waits up to the number of milliseconds you give it. It fills a list of `Event` values, each with a `path` and a `kind` of `Create`, `Update` or `Delete`.
- By default, changes to one path within 50 ms merge into one event, which keeps the last kind.
- `Config.ignore` takes `.gitignore`-style rules.

```blood show
fn watch_tree(root: str) needs { std.os.Libc, std.sys.Fs, std.sys.Clock, std.sys.Stdio } fails { std.sys.IoError } {
    let cfg = watch.Config { ignore: ["target", "*.tmp"], ..watch.Config.new() }
    let w = watch.Watch.open(move cfg)?
    defer watch.Watch.close(move w)
    let _ = w.attach(root)
    let batch: Vec<watch.Event> = []
    loop {
        let _ = w.next_batch(mut batch, 1000)?
        for e in batch {
            match e.kind {
                .Create => std.sys.Stdio.write_out("created ${e.path}\n")?,
                .Update => std.sys.Stdio.write_out("changed ${e.path}\n")?,
                .Delete => std.sys.Stdio.write_out("deleted ${e.path}\n")?,
            }
        }
        batch.clear()
    }
}
```

When the operating system drops events, `take_overflow` hands you the affected roots, and you have to rescan them yourself.

## Running other programs

`std.sys.command(program)` makes a `std.sys.Command`. By default it captures the program's standard output and standard error.

Add arguments one at a time with `std.sys.arg`. Nothing goes through a shell, so spaces in an argument are safe. `Process.run` waits for the program to finish and returns its `Output`:

```blood
test "run a program" {
    provide { std.sys.SystemProcess } {
        let cmd = std.sys.command("echo")
        std.sys.arg(mut cmd, "hello")
        let out = std.sys.Process.run(cmd)?
        assert out.stdout == "hello\n"
    }
}

test "a failing program" {
    provide { std.sys.SystemProcess } {
        let code: u64 = try { std.sys.Process.run(std.sys.command("false"))?; 0 } catch {
            std.sys.Nonzero { output } => 1
            _ => 2
        }
        assert code == 1
    }
}
```

If the exit code isn't 0, `run` fails with `std.sys.Nonzero`. That failure keeps the whole `Output`, so you still have `stdout`, `stderr` and `status`. A program that can't be found fails with `IoError`.

The working directory, environment and time limit are fields you set when you make the `Command`:

```blood
test "a working directory, an environment and a time limit" {
    provide { std.sys.SystemProcess } {
        let cmd = std.sys.Command {
            cwd: "/tmp",
            env: .Some(["GREETING=hi"]),
            timeout_ns: 5_000_000_000,
            ..std.sys.command("sh")
        }
        std.sys.arg(mut cmd, "-c")
        std.sys.arg(mut cmd, "echo $$GREETING from $$(pwd)")
        let out = std.sys.Process.run(cmd)?
        assert out.stdout == "hi from /tmp\n"
    }
}
```

`env: .Some(...)` replaces the whole environment; `.None` keeps yours. If the program is still running after `timeout_ns`, it's killed and `run` fails with `TimedOut`. (In a Blood string, `$$` is a literal `$`.)

`std.sys.run_batch(cmds, width)` runs a list of commands, up to `width` at a time, and returns their outputs in the order of the list:

```blood
test "several programs at once" {
    provide { std.sys.SystemProcess } {
        let cmds: Vec<std.sys.Command> = []
        for word in ["a", "b", "c"] {
            let c = std.sys.command("echo")
            std.sys.arg(mut c, word)
            cmds.push(move c)
        }
        let outs = std.sys.run_batch(cmds, 2)?
        assert outs.len() == 3 && outs[2].stdout == "c\n"
    }
}
```

In a test that shouldn't start real programs, provide `std.sys.Process.Test`. Every command then succeeds with empty output:

```blood
test "a fake process layer" {
    provide { std.sys.Process.Test } {
        let out = std.sys.Process.run(std.sys.command("rm"))?
        assert out.stdout == "" && out.status is .Code(0)
    }
}
```

`Process.self_path()` returns the path of the running program, and `pid()` returns its process ID. `exit(code)` ends the program, though most programs return an exit code from `main` instead ([Errors](errors#main-and-exit-codes) shows how).

## Running interactive programs

Some programs behave differently when their output isn't a terminal. A shell shows no prompt, and a program that asks for a password wants a terminal to ask on.

The `pty` package runs a program behind a pseudo-terminal, so it sees a real terminal. It works on Linux, macOS and Windows (through ConPTY). Its README is `pkg/pty/README.md`.

It ships C code for Linux and macOS, so it needs some setup:

1. Add the dependency as `Dep { name: "pty", allow_ffi: true }`.
2. Declare `ffi: Ffi {}` in your package.
3. Provide `pty.PtySys` and `std.os.Libc` in `main`.

```blood show
fn ask_shell() -> str needs { pty.PtySys, std.os.Libc } fails { std.sys.IoError, std.Malformed } {
    let p = pty.Pty.spawn("sh", [], pty.SpawnOptions.new(pty.WinSize.new(24, 80)))?
    defer { let _ = pty.Pty.close(move p) }
    p.write_all("echo hi from a terminal; exit\n")?
    let out = std.bytes.Bytes.new()
    while p.read_within(mut out, std.time.seconds(2))? > 0 {}
    out.to_str()?.clone()
}
```

`Pty.spawn` returns a linear `Pty`, which you end with `close` or `kill_and_close`. Both return an `ExitStatus`.

| Method | What it does |
|---|---|
| `read_within` | Appends what the program printed, including the echo of what you typed. It returns 0 once the program has exited, and fails with `TimedOut` if nothing arrives in time. |
| `resize` | Changes the window size. |
| `signal` | Sends `Interrupt` and the like. |
| `line_mode` | Tells you when the program has turned echo off to read a password. |

## Standard input and output

`Stdio.read_in` appends whatever input is available to a buffer and returns how many bytes it read. At the end of the input it returns 0.

`write_out` writes text to standard output, while `eprintln` writes a line to standard error. In a test, provide `Stdio.Capture` to feed in input and read back the output:

```blood
fn shout() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed } {
    let buf = std.bytes.Bytes.new()
    while std.sys.Stdio.read_in(mut buf)? > 0 {}
    std.sys.Stdio.write_out(buf.to_str()?.upper())?
}

test "standard input and output" {
    provide { std.sys.Stdio.Capture } {
        std.sys.Stdio.Capture.feed_text("hi\n")
        shout()?
        assert std.sys.Stdio.Capture.stdout_text()? == "HI\n"
    }
}
```

`std.sys.Env.var(name)` reads an environment variable as an `Option`.

`std.os.args()` returns the program's arguments as a `Vec<str>`. The program's own name isn't in it, so index 0 is the first argument (`std.sys.Env.arg(i)` reads one as an `Option`). A built program and `blood run` get the same list from a `main` that prints `"args: ${std.os.args()}"`:

```sh
$ ./report --since 2027-01-01
args: [--since, 2027-01-01]
$ blood run -- --since 2027-01-01
args: [--since, 2027-01-01]
```

For the program's own path, call `std.sys.Process.self_path()`. For anything more than a couple of arguments, use [the `cli` library](command-line-apps).

### Reading lines

`std.io.StdinLineReader` reads standard input one line at a time and needs only `Stdio`. `next_line` returns the line without its `\n`, or `.None` at the end of the input.

It also drops a `\r` just before the `\n`, so Windows line endings read the same as Unix ones. A last line with no `\n` still comes back as a line.

Every reader has a limit on line length, so a huge or broken input can't fill your memory:

- `Options.default()` allows 1 MiB.
- `Options.bounded(max)` allows `max` bytes, not counting the line ending.

A longer line fails with `std.io.TooLong { max }`. After that the reader stays failed and every later call fails the same way. Stop reading at the first failure.

`line()` gives the number of the line it would read next. After a failure, that's the bad line:

```blood
fn number_lines() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed } {
    let r = std.io.StdinLineReader.new(std.io.Options.bounded(8))
    try {
        loop {
            match r.next_line()? {
                .Some(line) => std.sys.Stdio.write_out("${r.line() - 1}: $line\n")?,
                .None => break,
            }
        }
    } catch {
        std.io.TooLong { max } => std.sys.Stdio.eprintln("line ${r.line()} is longer than $max bytes"),
        _ => ?
    }
}

test "read lines until the end of the input" {
    provide { std.sys.Stdio.Capture } {
        std.sys.Stdio.Capture.feed_text("one\r\ntwo\nthree")
        number_lines()?
        assert std.sys.Stdio.Capture.stdout_text()? == "1: one\n2: two\n3: three\n"
    }
}

test "a line past the limit stops the reader" {
    provide { std.sys.Stdio.Capture } {
        std.sys.Stdio.Capture.feed_text("ok\nmuch too long\nok\n")
        number_lines()?
        assert std.sys.Stdio.Capture.stdout_text()? == "1: ok\n"
        assert std.sys.Stdio.Capture.stderr_text()? == "line 2 is longer than 8 bytes\n"
    }
}
```

A line that isn't valid UTF-8 fails `next_line` with `std.Malformed`, but the reader moves past it and the next call reads the next line. `next_line_bytes` returns the raw bytes instead and never checks them.

To read lines from a file or a pipe, `std.io.FdLineReader.new(fd, label, opts)` does the same over a `std.os.Fd`. It needs `Fs` instead of `Stdio`. It's linear, because it owns the descriptor: close it with `close` or `close_quiet`.

For a descriptor you've made non-blocking, `try_next_line_bytes` returns a `std.io.LineRead`:

- `.Line { bytes }` holds the next line.
- `.NeedMore` means nothing is ready yet. The reader keeps the partial line for the next call.
- `.Eof` means the input has ended.

### Buffered output

Each `Stdio.write_out` is one write to the operating system. When a program prints many short lines, those writes cost more than the work. `std.io.StdoutWriter` collects the text in a buffer and writes it out in 64 KiB pieces.

Use it for output in a loop, such as a filter that prints a line for every line it reads. Use plain `write_out` for a few lines, or for progress a person waits to see. Buffered text doesn't appear until the buffer fills or you flush it.

| Method | What it does |
|---|---|
| `write_str` | Adds text. |
| `write_with` | Hands you the buffer itself, so you can build a line in place without making a `str` first. It has calls such as `push_u64` and `push_byte`. |
| `flush` | Writes out what's buffered. |
| `finish` | Flushes and uses up the writer. |

> [!WARNING]
> A `StdoutWriter` isn't linear, so the compiler won't remind you to finish it. Call `finish` before you return, or the end of your output is lost.

```blood
fn squares(n: u64) needs { std.sys.Stdio } fails { std.sys.IoError } {
    let out = std.io.StdoutWriter.new()
    for i in 1..=n {
        out.write_with(|mut b: std.bytes.Bytes| { b.push_u64(i * i); b.push_byte('\n') })?
    }
    out.write_str("done\n")?
    out.finish()?
}

test "many lines through one buffer" {
    provide { std.sys.Stdio.Capture } {
        squares(1000)?
        let text = std.sys.Stdio.Capture.stdout_text()?
        assert text.starts_with("1\n4\n9\n") && text.ends_with("1000000\ndone\n")
    }
}
```

`StdoutWriter.with_capacity(cap)` sets a different buffer size; with 0 every write goes straight out. Call `flush` yourself when the output must appear now, for example before you ask the user a question.

## Sockets

`std.sys.Net` has TCP and UDP:

- A server calls `listen` to get a listening socket and `accept` to wait for a client.
- A client opens a connection with `connect`.
- Both sides move bytes with `send` and `recv_upto`.

Every socket is a linear `std.os.Fd`, so you have to close it with `Net.close` or `close_quiet`.

In a test, `std.sim.NetEnv` runs the same calls on a simulated network without opening a port:

```blood
fn answer(move client: std.os.Fd) needs { std.sys.Net } fails { std.sys.IoError } {
    defer std.sys.Net.close_quiet(move client)
    let rx = std.bytes.Bytes.with_capacity(64)
    let _ = std.sys.Net.recv_upto(client, mut rx, 64)?
    std.sys.Net.send(client, "pong")?
}

test "a client and a server on the in-memory network" {
    provide { std.sim.SimTapeStore, std.sim.SimClockStore, std.sim.SimNetStore, std.sim.NetEnv } {
        let listener = std.sys.Net.listen(std.sys.SocketAddr.localhost(0), std.sys.ListenOptions {})?
        defer std.sys.Net.close_quiet(move listener)
        let port = std.sys.Net.local_port(listener)?

        let client = std.sys.Net.connect(std.sys.SocketAddr.localhost(port), .None)?
        defer std.sys.Net.close_quiet(move client)
        std.sys.Net.send(client, "ping")?
        answer(std.sys.Net.accept(listener)?)?

        let reply = std.bytes.Bytes.new()
        let _ = std.sys.Net.recv_upto(client, mut reply, 64)?
        assert reply.to_str()? == "pong"
    }
}
```

Listening on port 0 picks any free port, and `local_port` returns its number. `ListenOptions` sets `backlog`, `reuse_addr`, `reuse_port` and `v6_only`.

For UDP, make a socket with `Net.socket(family, .Datagram)`, `bind` it, and use `send_to` and `recv_from`. DNS lookups go through a separate service, `std.sys.Dns`.

To wait on many sockets in one thread, register each one's descriptor with `std.sys.Poll` under a token. `wait` then returns the ones that are ready. It uses epoll on Linux and kqueue on macOS.

Most programs don't need this. They're better served by the [`http`](http) package, or by [tasks](structured-concurrency) that each block on one connection.

## Unix-domain sockets

For programs on the same machine, `std.sys.Unix` opens sockets named by a file path instead of a port.

- `listen(path, backlog)`, `connect(path)` and `accept(listener)` work like their `Net` versions. The sockets they return are ordinary `std.os.Fd` values that you `send`, `recv_upto` and close through `std.sys.Net`.
- `pair()` gives you two sockets already connected to each other, with no path at all.
- `peer(fd)` returns the user and group IDs of the program at the other end, and on Linux its process ID. A server can use them to check who's connecting.

`std.sys.Host` includes the real layer, `std.sys.Unix.Live`. It works on Linux and macOS. On Windows and WebAssembly, every call fails.

```blood
test "a connected pair of sockets" {
    provide { std.sys.Unix.Live, std.sys.Net.Live } {
        let (a, b) = std.sys.Unix.pair()?
        defer std.sys.Net.close_quiet(move a)
        defer std.sys.Net.close_quiet(move b)
        std.sys.Net.send(a, "ping")?
        let rx = std.bytes.Bytes.with_capacity(16)
        let _ = std.sys.Net.recv_upto(b, mut rx, 16)?
        assert rx.to_str()? == "ping"
        let who = std.sys.Unix.peer(b)?
        assert std.os.current_euid() == .Some(who.uid())
    }
}

fn hello_over(path: str) -> str needs { std.sys.Unix, std.sys.Net } fails { std.sys.IoError, std.Malformed } {
    let listener = std.sys.Unix.listen(path, 4)?
    defer std.sys.Net.close_quiet(move listener)
    let client = std.sys.Unix.connect(path)?
    defer std.sys.Net.close_quiet(move client)
    let server = std.sys.Unix.accept(listener)?
    defer std.sys.Net.close_quiet(move server)
    std.sys.Net.send(client, "hello")?
    let rx = std.bytes.Bytes.with_capacity(16)
    let _ = std.sys.Net.recv_upto(server, mut rx, 16)?
    rx.to_str()?.clone()
}

test "listen on a path" {
    provide { std.sys.Unix.Live, std.sys.Net.Live, std.sys.SystemFs } {
        let path = "/tmp/blood-docs-files.sock"
        std.sys.Fs.remove(path) ?? ()
        let got = hello_over(path)?
        std.sys.Fs.remove(path)?
        assert got == "hello"
    }
}
```

`listen` never deletes anything. If a file already exists at `path`, it fails. Remove the old one first, and remove yours after closing the listener.

`listen_with_mode(path, backlog, mode)` sets the socket file's permissions as it's created. That's how you keep other users out. `pair_nonblocking()` is `pair` with both ends non-blocking.

- `connect` fails with `NotFound` when there's no file.
- `connect` fails with `Other { code: ECONNREFUSED }` when nothing is listening on the file.
- A write to a socket whose other end has closed fails with `BrokenPipe` instead of killing the program.

## Faster file and socket calls

A few calls trade safety or portability for speed. Each has a condition you have to meet:

- On Linux, `std.sys.Uring.open(listener)` sets up io_uring for a listening socket (it takes the `NativeSocketFd` that `Net.native_fd` returns). It returns `.None` on other systems, and also on Linux when seccomp or an old kernel blocks io_uring, so always keep a fallback to `std.sys.Poll`.
- `Net.connect_start(addr)` starts a TCP connection without waiting. It returns `.Connected { fd }` or `.InProgress { fd }`. For `InProgress`, wait until the socket is writable, for example with `Poll`, then call `Net.connect_finish(fd)`.
- `Fs.mmap_ro_os` and `Fs.mmap_ro_fd` are only safe for files nobody else writes while you read them. For a file another process may change, use `Fs.mmap_shm_ro_fd`, which returns a `std.SharedReadMap` that you read through atomic loads.
- `std.os.SyncMode.Ordered` flushes faster than `.Stable`. On Linux it's `fdatasync`. On macOS it only keeps writes in order, so a power cut can still lose the last ones. Use `.Stable` when the data must survive one.

## In main

`main` provides the real layers with `std.sys.Host`, which covers the file system, processes, the network, standard I/O, the environment, the clock and randomness:

```blood show
fn main() -> u8 {
    provide { std.sys.Host } {
        try { run()?; 0 } catch { _ => 1 }
    }
}
```

The functions that `main` calls still list their own `needs`. A test of one of them provides only the services that function lists.
