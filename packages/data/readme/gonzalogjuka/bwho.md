# bwho

"The file is open in another program." Which one? `bwho` tells you, and closes it if you want.
For Windows, written in [Blood](https://github.com/anomalyco/blood).

```
> bwho "C:\work\my project"
node.exe (PID 4924)
  server\data.db
  server\logs\today.log
powershell.exe (PID 17560)
  C:\work\my project

> bwho close "C:\work\my project\server\data.db"
node.exe (PID 4924)
  C:\Program Files\nodejs\node.exe
Close it? It will be ended at once: unsaved work in it will be lost. [y/N] y
Closed node.exe (PID 4924).
Nobody is using it now.
```

## Use

It is one file, `bwho.exe`, for 64-bit Windows. If Windows says `VCRUNTIME140.dll` is missing, install
Microsoft's [Visual C++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe); most PCs already have it.

```
bwho report.docx              show who is using a file
bwho "C:\my project"          show who is using a folder or anything inside it
bwho . --all                  list every file, not just the first ones
bwho close report.docx        close the programs that use it, asking for each one
bwho close report.docx -y     the same, without asking
bwho close report.docx --force   end them at once, even if they have unsaved work
```

To use it without a terminal, add "Who is using this?" to the right-click menu of files and folders:

```
bwho menu on                  add it (on Windows 11 it may be under "Show more options")
bwho menu on "Other text"     the same, with your own words
bwho menu off                 remove it
```

It is added for your user only. It remembers where `bwho.exe` is, so put the file in its final place first.

It also finds terminals whose current folder is the one you want to delete, and programs that are running from it.

Exit codes: 0 done, 1 nobody uses it or it could not be freed, 2 wrong arguments or error.

## Before it closes anything

- It asks first, unless you add `-y`. No answer means no.
- Programs with a window are asked to close, like pressing the X, so they can offer to save.
  If one is still open after ten seconds, `bwho` leaves it open and tells you.
- Programs without a window are ended at once. The question says which of the two it will be.
- It never closes Windows itself, File Explorer, or the terminal you are running it from.
- After you answer, it checks again that the same program still uses the file.

## Limits

- Files on the network: run it on the PC that has the file.
- Closing programs that run as administrator needs an administrator terminal. Seeing them does not.
- Programs (`.exe`, `.dll`...) take about 25 ms each to check, so a folder with thousands of them takes a while.

## Build

With Blood 0.0.26 ([bloodup](https://github.com/gonzalogjuka/bloodup) installs it on Windows):

```
blood test --engine vm
blood build --release -o bwho.exe
python tests\real.py bwho.exe
```

The last one opens its own programs, holds files in six different ways, and checks that `bwho` finds and closes the right ones.

MIT license.
