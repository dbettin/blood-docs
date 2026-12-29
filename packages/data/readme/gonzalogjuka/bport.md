# bport

See which program is using a port on Windows, and free it. Written in [Blood](https://github.com/anomalyco/blood).

```
> bport
PORT   TYPE  PID     OPEN TO           PROGRAM
135    TCP   1412    all networks      svchost.exe
445    TCP   4       all networks      System
3000   TCP   4924    this PC only      node.exe

> bport kill 3000
Port 3000 is used by node.exe (PID 4924)
  C:\Program Files\nodejs\node.exe
Close it? Unsaved work in it will be lost. [y/N] y
Closed node.exe (PID 4924).
Port 3000 is free.
```

## Use

Download `bport.exe` from [Releases](https://github.com/gonzalogjuka/bport/releases). It is one file for 64-bit Windows.
If Windows says `VCRUNTIME140.dll` is missing, install Microsoft's
[Visual C++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe); most PCs already have it.

```
bport                 list the TCP ports in use
bport --all           also list UDP ports
bport 3000            show what is using port 3000
bport kill 3000       close the program that is using it, after asking
bport kill 3000 -y    the same, without asking
```

Exit codes: 0 done, 1 nothing uses the port or it could not be freed, 2 wrong arguments.

## Before it closes anything

- It asks first, unless you add `-y`. No answer means no.
- It refuses to close programs in the Windows folder and processes Windows marks as critical.
- After you answer, it checks again that the same program still holds the port.
- It closes the program at once, like "End task" in Task Manager, so unsaved work is lost.
- Programs that run as administrator can only be closed from an administrator terminal.

## Build

With Blood 0.0.26 ([bloodup](https://github.com/gonzalogjuka/bloodup) installs it on Windows):

```
blood test --engine vm
blood build --release -o bport.exe
python tests\real.py bport.exe
```

The last one opens its own servers, closes them with `bport`, and compares the full list with `netstat`.

MIT license.
