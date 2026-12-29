# biopsy

Looks inside an APK, fast. biopsy has the output of `apkanalyzer` from the Android SDK and all but
three of its commands, but it is one small program that starts at once and needs no Java. Where it
differs, [the list below](#the-same-output) says so. It is written in
[Blood](https://github.com/anomalyco/blood).

It also has a command of its own, which says what changed from one APK to the next, as Markdown for
a pull request:

```sh
biopsy apk diff NewPipe_v0.29.1.apk NewPipe_v0.29.2.apk
```

> ## APK size: +5.2 MB (11 MB → 16.2 MB, +47.6%)
>
> Largest growth: **native libraries +4.6 MB**, above all `lib/*/libsqliteJni.so` (new). Download: +2.9 MB.
>
> | | Before | After | Change |
> |---|--:|--:|--:|
> | Version | `0.29.1 (1015)` | `0.29.2 (1016)` | |
> | APK file | 11 MB | 16.2 MB | +5.2 MB |
> | Download (estimate) | 7.1 MB | 10 MB | +2.9 MB |
> | Methods defined | 65,538 | 68,599 | +3,061 |
> | Method references | 75,742 | 79,633 | +3,891 |
>
> ### Where
>
> | Part | Before | After | Change |
> |---|--:|--:|--:|
> | Native libraries | 36.5 KB | 4.7 MB | +4.6 MB |
> | Code | 4.8 MB | 5.2 MB | +448.6 KB |
> | Assets | 173.4 KB | 288 KB | +114.5 KB |
> | Signature and zip data | 195.6 KB | 235.3 KB | +39.7 KB |
> | Resources | 5.6 MB | 5.6 MB | -10 KB |
> | Other files | 222.5 KB | 222.4 KB | -121 B |

The report goes on with permissions, code by package, and files.

## Install

Each [release](https://github.com/AhmetSIRIM/biopsy/releases) has the program for Macs with Apple silicon
(`macos-arm64`, macOS 15 or later) and for Linux (`linux-x64` and `linux-arm64`, tested on Ubuntu 22.04):

```sh
curl -fsSL https://github.com/AhmetSIRIM/biopsy/releases/latest/download/biopsy-macos-arm64.tar.gz | tar -xz
./biopsy-macos-arm64/biopsy --help
```

On Linux it needs a processor with AVX2 (x64) or with the ARMv8.2 instructions (arm64), which most have since
about 2015 and 2018.

To build it yourself, install [Blood](https://github.com/anomalyco/blood) in the version that
`package.blood` names, then:

```sh
blood build biopsy.main -o biopsy
```

## Commands

`biopsy --help` lists the commands with their options. These commands of apkanalyzer are not there
yet: `apk features`, `apk compare` and `dex reference-tree`.

`apk diff` puts classes with very short names into one row, because R8 names them anew in every build.
Give it the mapping files to see the real packages:

```sh
biopsy apk diff --old-mapping old/mapping.txt --new-mapping new/mapping.txt old.apk new.apk
```

## Speed

| APK | Command | biopsy | apkanalyzer | Faster | Memory | Cores |
|---|---|--:|--:|--:|--:|--:|
| Aegis, 7 MB | `files list` | 4.5 ms | 397 ms | 89x | 3 MB / 138 MB | 0.5 / 2.6 |
| Aegis, 7 MB | `manifest print` | 3.6 ms | 397 ms | 109x | 2 MB / 132 MB | 0.5 / 2.6 |
| Aegis, 7 MB | `dex packages` | 21 ms | 720 ms | 35x | 19 MB / 393 MB | 0.9 / 3.2 |
| Aegis, 7 MB | `apk download-size` | 78 ms | 718 ms | 9x | 36 MB / 128 MB | 3.4 / 1.8 |
| Jellyfin debug build, 33 MB | `files list` | 4.4 ms | 418 ms | 94x | 3 MB / 137 MB | 0.5 / 2.6 |
| Jellyfin debug build, 33 MB | `manifest print` | 3.5 ms | 387 ms | 112x | 3 MB / 143 MB | 0.5 / 2.6 |
| Jellyfin debug build, 33 MB | `dex packages` | 95 ms | 2.94 s | 31x | 178 MB / 955 MB | 1.7 / 2.1 |
| Jellyfin debug build, 33 MB | `apk download-size` | 158 ms | 1.22 s | 8x | 70 MB / 130 MB | 5.2 / 1.5 |
| Element X, 117 MB | `files list` | 3.6 ms | 398 ms | 109x | 3 MB / 138 MB | 0.5 / 2.7 |
| Element X, 117 MB | `manifest print` | 3.6 ms | 383 ms | 106x | 3 MB / 132 MB | 0.5 / 2.6 |
| Element X, 117 MB | `dex packages` | 62 ms | 1.51 s | 24x | 86 MB / 730 MB | 1.3 / 3.0 |
| Element X, 117 MB | `apk download-size` | 859 ms | 5.87 s | 7x | 70 MB / 131 MB | 6.1 / 1.1 |

Memory and cores are those of biopsy / apkanalyzer: the peak memory, and the processor time divided
by the time that passed. Every time is the median of 10 runs after one that is not counted, on a
MacBook with an M4 Max (14 cores) without other heavy work, with apkanalyzer 24.0 on Java 17. Both
programs give the same output.

- Most of the time of a short command goes into loading apkanalyzer, before it reads the APK:
  `apkanalyzer --help` takes about as long.
- `apk download-size` is the smallest gain. It packs the whole APK once more, and most of the gain for
  a large APK comes from using more cores. Counted in processor time, biopsy needs about a fifth of
  apkanalyzer's for Aegis, but about four fifths for Element X. With few cores, expect a smaller gain
  than the table shows.
- `files list --raw-size --download-size` takes more memory than apkanalyzer for a large APK: 240 MB
  against 218 MB for Element X.

To measure it yourself after building biopsy:

```sh
scripts/fetch-apks.sh apks
go run ./cmd/measure -apkanalyzer "$ANDROID_HOME/cmdline-tools/latest/bin/apkanalyzer" \
  apks/aegis.apk apks/jellyfin-debug.apk apks/element-x.apk
```

## The same output

`scripts/compare.sh` runs the commands of `scripts/commands.txt` with both programs on real apps
and fails if one byte or an exit status differs. Run it with Java 19 or later, because older versions
write some numbers of `dex code` in another way:

```sh
scripts/fetch-apks.sh apks
scripts/compare.sh ./biopsy "$ANDROID_HOME/cmdline-tools/latest/bin/apkanalyzer" apks/*.apk
```

Different on purpose:

- Error messages have their own words. Scripts should look at the exit status.
- An unknown command ends with status 1. apkanalyzer prints its help and ends with 0.
- A missing file is an error for `apk file-size` and `apk download-size`. apkanalyzer prints `-1`
  and ends with 0.
- `files list --download-size` fails if a file in the APK cannot be unpacked. apkanalyzer prints
  `-1` for every file and ends with 0.
- A file whose sizes in the archive contradict each other is an error. apkanalyzer reads it anyway.
- `apk download-size` takes files up to 4 GiB.
- There are limits for archives inside archives, for the length of all paths and for the work of
  unpacking, because a small file can unfold without end. Past them you get an error, or an error
  line in place of the content of an inner archive.
- Global options may be repeated and may end with `--`.
- An APK that Java refuses, for example for its file names or for bytes around it, may still be
  read. The same goes for an archive inside it, which apkanalyzer then shows with an error line. The
  sizes of such files can differ.
- An APK with encrypted entries or unknown packing methods can still be listed.
- An entry that cannot be unpacked does not stop the `dex` commands, unless its name ends in `.dex`.
- `dex list` and `dex references` read only the start of a dex file that has an entry of its own, so
  damage behind it goes unnoticed.
- `dex packages` refuses types with impossible names, very long names and very many packages inside
  each other.
- `dex code` writes numbers with a point as Java does since version 19, for example `1.0E11f`. If
  apkanalyzer runs on an older Java, some of them get more digits there, such as `9.9999998E10f`.
- `dex code` refuses names with a line break in them, types with impossible names, and methods with
  more than a million labels, lines and variables. Some damaged classes and methods are still written
  that apkanalyzer refuses. If a class declares a member twice, both are shown, also with a mapping file.
- The `dex` commands stop with an error, maybe after a part of the output, once they have done far
  more work than real dex files of that size need. A small file could otherwise take endless time,
  memory and output.
- The decimal sign is always a point, in sizes, values and XML. apkanalyzer uses the one of your language.
- A decimal value above 10^19 can, in rare cases, end in another digit, because Java's own
  arithmetic overflows there.
- `manifest permissions` needs no `aapt`. It also answers for some manifests that `aapt` refuses, such
  as one whose version code is a reference.
- `resources xml` does not care what the APK is called. apkanalyzer wants a name that ends in `.apk`.
- Damage in a part that a command does not need is not noticed, and permission names are printed
  with odd characters such as NUL.
- What no real file has is refused: XML longer than 64 MiB as text or with more than 256 namespaces,
  a manifest with elements inside elements over more than 4096 levels, more than 16 MiB of names behind
  `manifest permissions`, a resource table with more than 65536 packages, a value longer than 64 MiB, a
  list of names or values longer than 1 GiB, and a type whose resources share their values so often
  that more than 1 GiB would be read.
- For the manifest commands, some rare mistakes in the XML text that Java notices are not noticed, such
  as a second prefix for the same address.
- If a ProGuard folder has several files of one kind without the usual names, biopsy takes the first
  by name. apkanalyzer takes the one that the file system lists first.
- ProGuard files have to be regular files. Lines in them that neither ProGuard nor R8 writes may be
  read in another way than by apkanalyzer.

## License

[MIT](LICENSE)
