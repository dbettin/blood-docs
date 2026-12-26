---
title: Files, processes and sockets
description: Everything a Blood program does with the disk, other programs or the network goes through a service in std.sys, so tests can run it in memory.
---

Blood reaches the outside world through services in `std.sys`: `Fs` for files, `Process` for other programs, `Net` for sockets and `Stdio` for the terminal. A function names the ones it uses in `needs`, `main` gets the real ones, and a test can [provide](effects) an in-memory layer instead, so every example on this page runs without touching your disk.

Each call can fail with `std.sys.IoError`, which has a `kind` (`NotFound`, `Denied`, `Exists`, `IsDir`, `NotEmpty`, `TimedOut`, `BrokenPipe` and a few more) and the `path`, program or address it was about.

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

None of the three leaves a half-written file behind if the program crashes. Use `write_atomic` for files you rewrite often, such as caches, where losing the last write in a power cut doesn't matter and the flush would cost time.

Paths are `str`, and `std.path.join(a, b)` puts them together with the right separator. A name that may not be valid UTF-8 has an `_os` version of each call that takes a `std.path.OsPath`.

## When a file isn't there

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

## Large files, a piece at a time

`Fs.open` returns a `std.os.Fd`, a [linear](linear-types) handle the compiler makes you close. `defer` closes it on every way out of the block, failures included:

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

The second argument to `open` is a `std.sys.OpenHow`: `.Read`, `.WriteOnly`, `.Truncate`, `.Append`, `.CreateNew` (fails with `Exists` if the file is there), `.ReadWrite` and others, some with a `NoFollow` form that refuses a symlink. With a handle you also get `read_at` and `write_at` for positions, `size`, `truncate` and `sync`. `Fs.mmap_ro_os` maps a file read-only into memory.

## Locking a file

Two copies of a program that update the same file need a lock. `Fs.with_lock` takes an advisory lock, runs the block and releases it on every exit:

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

`Fs.lock_path(path)` returns a linear `Fs.Lock` to release yourself, `try_lock_path` returns `.None` instead of waiting, and `lock_path_within` gives up after a timeout. The in-memory layers don't wait for a lock, so a test that contends for one gets `WouldBlock`.

## Running other programs

`std.sys.command(program)` makes a `std.sys.Command`, which captures standard output and error by default. `std.sys.arg` adds one argument at a time, so nothing goes through a shell and spaces in an argument are safe. `Process.run` waits for the program and returns its `Output`:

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

`run` fails with `std.sys.Nonzero` when the exit code isn't 0, and that failure keeps the whole `Output` with `stdout`, `stderr` and `status`. A program that can't be found fails with `IoError`.

`Command` is a struct, so set the other fields when you make it:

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

`env: .Some(...)` replaces the whole environment, and `.None` keeps yours. A program still running after `timeout_ns` is killed and the run fails with `TimedOut`. In a Blood string, `$$` is a literal `$`.

To run many programs, `std.sys.run_batch(cmds, width)` keeps up to `width` of them going at once and returns the outputs in the order you gave:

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

In a test that shouldn't start real programs, provide `std.sys.Process.Test`. Every command then succeeds with empty output, and you check what your code did with it:

```blood
test "a fake process layer" {
    provide { std.sys.Process.Test } {
        let out = std.sys.Process.run(std.sys.command("rm"))?
        assert out.stdout == "" && out.status is .Code(0)
    }
}
```

`Process.self_path()` is the path of the running program, `pid()` its process ID, and `exit(code)` ends it. Most programs return an exit code from `main` instead, as described in [Errors](errors#main-and-exit-codes).

## Standard input and output

`Stdio.read_in` appends what's available to a buffer and returns how many bytes it read, 0 at the end. `write_out` writes text, and `eprintln` writes a line to standard error. `Stdio.Capture` lets a test feed input and read the output:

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

`std.sys.Env.var(name)` reads an environment variable as an `Option`, and `std.os.args()` returns the command line. For anything more than a couple of arguments, use [the `cli` library](command-line-apps).

## Sockets

`std.sys.Net` has TCP and UDP. `listen` returns a listening socket, `accept` waits for a client, `connect` opens a connection, and `send` and `recv_upto` move bytes. Every socket is a linear `std.os.Fd`, closed with `Net.close` or `close_quiet`.

`std.sim.NetEnv` runs the same calls on a simulated network inside the test, so a client and a server can talk without opening a port:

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

Port 0 asks for any free port, and `local_port` says which one you got. `ListenOptions` sets `backlog`, `reuse_addr`, `reuse_port` and `v6_only`. For UDP, make a socket with `Net.socket(family, .Datagram)`, `bind` it, and use `send_to` and `recv_from`. Name lookup is its own service, `std.sys.Dns`.

To wait on many sockets in one thread, `std.sys.Poll` registers descriptors under tokens and `wait` returns the ones that are ready, using epoll on Linux and kqueue on macOS. Most programs are better served by the [`http`](http-sql) package, or by [tasks](structured-concurrency) that each block on one connection.

## In main

`main` provides the real layers with `std.sys.Host`, which covers the file system, processes, the network, standard I/O, the environment, the clock and randomness:

```blood show
fn main() -> u8 {
    provide { std.sys.Host } {
        try { run()?; 0 } catch { _ => 1 }
    }
}
```

The functions below `main` keep their own `needs` lists, so each one says what it touches and a test can provide just that.
