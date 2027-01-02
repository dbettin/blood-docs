---
title: System services
description: Every way a Blood program reaches the machine goes through a service in std. Each one has a real layer, and most have layers for tests.
---

A Blood program reaches files, the clock, the network and the terminal only through the services below. `main` gets the real layer of each service it lists in `needs`. A test picks one with `provide`.

## The services

| Service | Covers | Real layer | Test layers |
|---|---|---|---|
| `std.sys.Fs` | Files and folders | `std.sys.SystemFs` | `std.sys.MemFs`, `std.sys.Fs.Empty`, `std.sys.SimFs` ([simulation](simulation)) |
| `std.sys.Clock` | Wall and monotonic time | `std.sys.Clock.Live` | `Clock.Fixed` (always 0), `Clock.Test` (you move time) |
| `std.sys.Stdio` | stdin, stdout, stderr | `std.sys.SystemStdio` | `Stdio.Capture`, `Stdio.Null`, `Stdio.BrokenPipe`, `Stdio.Full` |
| `std.sys.Env` | Environment variables and arguments | `std.sys.SystemEnv` | `Env.Test`, `Env.Fixed(map)`, `Env.Empty`, and the wrapper `Env.Overlay(patch)` |
| `std.sys.Random` | Random numbers | `std.sys.Random.Live` | `Random.Fixed` |
| `std.sys.Process` | Running other programs ([Files and processes](files-processes)) | `std.sys.SystemProcess` | `Process.Test` |
| `std.sys.Net` | Sockets | `std.sys.Net.Live` | `std.sim.NetEnv` ([Files and processes](files-processes)) |
| `std.sys.Dns` | Name lookup | `std.sys.Dns.Live` | `Dns.Memory` |
| `std.sys.Poll` | Waiting for sockets to be ready | `std.sys.Poll.Live` | `Poll.Test` |
| `std.sys.Unix` | Unix-domain sockets | `std.sys.Unix.Live` | None |
| `std.sys.Tty` | Terminal size and raw mode | `std.sys.Tty.Live` | None |
| `std.sys.Signals` | Ctrl-C and other signals | `std.sys.Signals.Live` | `Signals.Test` |
| `std.sys.TlsRoots` | The certificates HTTPS trusts | `std.sys.TlsRoots.Live` | `TlsRoots.Empty`, `TlsRoots.Test` |
| `std.sys.Caps` | Which optional OS features this machine has | `std.sys.Caps.Live` | `Caps.Empty` (none), `Caps.Denied` |
| `std.Log` | Log events and spans ([Logging](logging)) | `std.Log.Null`, which drops everything | `std.Log.Sim` |
| `std.tasks.Tasks` | Running tasks ([Tasks](structured-concurrency#running-tasks)) | None: provide `std.tasks.PoolTasks` | `std.tasks.Tasks.Deterministic` |
| `std.sys.Threads` | OS threads outside the task pool | `std.sys.Threads.Live` | `Threads.Denied` |

Test layers are written short in the table: `Clock.Fixed` is `std.sys.Clock.Fixed`. [Testing with fakes](fake-layers#test-layers-in-std) shows the common ones in use.

The test below builds with every layer it names, so the names in the table are current:

```blood
test "some test layers" {
    provide { std.sys.MemFs, std.sys.Clock.Test, std.sys.Stdio.Capture, std.sys.Env.Empty, std.sys.Random.Fixed } { assert true }
    provide { std.sys.Dns.Memory, std.sys.Signals.Test, std.sys.Caps.Empty, std.Log.Sim, std.tasks.Tasks.Deterministic } { assert true }
}
```

## std.sys.Host

`std.sys.Host` is a composite layer of the real layers of the `std.sys` services, from `SystemFs` to `TlsRoots.Live`. `std.sys.Threads` isn't in it. `provide { std.sys.Host }` in `main` builds only the services the body uses.

Only a program root and a test may provide `std.sys.Host`. [Providing layers](provide#which-main-gets-the-system-services) explains what counts as a program root.

In a signature, list the narrowest services that work. `needs { std.sys.Fs }` tells a reader far more than `needs { std.sys.Host }`, and it keeps the function's tests small.

## Packages grant services too

A package you depend on reaches these services only with your permission. The capability `.Fs` covers `std.sys.Fs`, `.Net` covers sockets and DNS, and so on. [Capabilities](capabilities) has the full list.
