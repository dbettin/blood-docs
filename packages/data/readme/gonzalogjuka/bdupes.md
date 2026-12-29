# bdupes

Finds files with the same content on Windows. A small [Blood](https://github.com/anomalyco/blood) rewrite of the
"Contents" scan of [dupeGuru](https://github.com/arsenetar/dupeguru), for the terminal.

**It only reads.** It has no option to delete, and the Windows calls it is allowed to use
([package.blood](package.blood)) include none that can write, move or delete a file.

![bdupes listing equal files](docs/screenshot.png)

## Compared with dupeGuru

Same folder, same groups found by both, on every row:

| Folder | dupeGuru | bdupes | Memory (dupeGuru / bdupes) |
|---|---|---|---|
| Python's library: 28,270 small files, 1,607 groups | 32.7 s | **2.7 s** | 88 MB / 10 MB |
| 1,500 small files, only 3 different contents | 82.3 s | **0.3 s** | 100 MB / 6 MB |
| The same, with dupeGuru's "existence check" turned off | 5.3 s | **0.8 s** | 100 MB / 6 MB |
| 180 photo-sized files, 888 MB, already in Windows' cache | 0.68 s | **0.34 s** | 31 MB / 5 MB |
| 45 photo-sized files, 230 MB, read from a hard disk | 7.5 s | **6.4 s** | 30 MB / 5 MB |

What to make of it:

- The big wins come with **many small files** or **many copies of the same file**, because dupeGuru compares copies in pairs.
- With a few large files on a hard disk the disk sets the pace, and the difference is small.
- This runs dupeGuru's engine from source (commit `7466154`) without its window and with an empty cache.
  dupeGuru remembers what it read, so its second scan of a folder is faster than these numbers. bdupes remembers nothing.
- One PC, Windows 11, a 5400 rpm hard disk (Python's library is on another drive). Medians of 3 to 7 runs, except the two 1,500-file rows, which are one run each.
  Repeat it with [bench/compare.py](bench/compare.py).

dupeGuru does much more: a window, similar names, music, pictures that look alike, and deleting. Use it if you need any of that.

## Use

Download `bdupes.exe` from [Releases](https://github.com/gonzalogjuka/bdupes/releases). It is one file for 64-bit Windows.
If Windows says `VCRUNTIME140.dll` is missing, install Microsoft's
[Visual C++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe); most PCs already have it.

```
bdupes C:\Users\me\Pictures          list the equal files, biggest waste first
bdupes D:\ E:\Backup --min 1MB       several folders, only files of 1 MB or more
bdupes . --summary                   just the totals
bdupes . --json                      for other programs
```

- Links and junctions are not followed. Hard links count as one file, because they take space once.
- Files that are only in the cloud (OneDrive and similar) are not downloaded; it tells you how many there were.
- Files it can't read are listed at the end, and the rest is still checked.
- Empty files are left out.

## How it works

1. Lists the folders. Windows gives names and sizes together, so no file is opened yet.
2. Files with a unique size can't have a copy: they are never read.
3. Reads the first 64 KB of the rest and compares a BLAKE3 hash of it.
4. Only the ones that still match are read whole.

## Build

With Blood 0.0.26 ([bloodup](https://github.com/gonzalogjuka/bloodup) installs it on Windows):

```
blood test --engine vm
blood build --release -o bdupes.exe
python tests\real.py bdupes.exe
```

MIT license. No code was taken from dupeGuru.
