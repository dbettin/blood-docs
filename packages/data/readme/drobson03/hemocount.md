# Hemocount

Counts your code, quickly: a port of [tokei](https://github.com/XAMPPRocky/tokei) 15.0.0 to [Blood](https://blood-lang.org) 0.0.22. It has the same options, configuration files, ignore files and output, and its version number follows upstream's.

```sh
nix run github:drobson03/hemocount -- hiredis
```

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 Language              Files        Lines         Code     Comments       Blanks
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 Autoconf                  4           54           41            0           13
 C                        26        10114         7416         1420         1278
 C Header                 27         3569         2265          768          536
 CMake                     2          298          244            5           49
 C++                       1           46           30            0           16
 Makefile                  1          354          273           18           63
 MSBuild                   1           11           11            0            0
 Shell                     1          112           92            7           13
 YAML                      1           24           17            3            4
─────────────────────────────────────────────────────────────────────────────────
 Markdown                  2         1202            0          924          278
 |- C                      1          198          146           39           13
 (Total)                             1400          146          963          291
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 Total                    66        15982        10535         3184         2263
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

It reads the same `tokei.toml`, `.tokeirc` and `.tokeignore` files, so it can take tokei's place in a project. `hemocount --help` lists the options.

To work on it:

```sh
nix develop
blood test
blood build . -o hemocount
```

Only x86_64 Linux is set up.

## How it works

Everything is in Blood. It uses the `toml`, `yaml` and `cbor` packages from Blood's repository to read files; the output and the parts of tokei's libraries that matter, like the globs and the rules of ignore files, are in here.

In `src`:

1. `main.blood`, `options.blood` and `config.blood` read the arguments and configuration files. `input.blood` checks earlier results for `--input`.
2. `walk.blood` finds the files and has them counted right away, directory by directory. Every thread does the directory it found last first, and gives work away when another has none, so there's never much to remember. `ignore.blood` and `glob.blood` decide what to leave out, and `languages.blood` recognizes languages by name or shebang.
3. `source.blood` reads the files, 64 KiB at a time where possible. `scan.blood` looks at 64 bytes at once, and counts all lines that can't begin or end a comment or string. `count.blood` goes through the others. `embedding.blood` finds other languages in Markdown, HTML, Rust's doc comments and others. `notebook.blood` is for Jupyter.
4. `report.blood` adds up the results, with those of each file only for `--files` and `--output`, and sorts them for `printer.blood` (the table) and `serialize.blood` (JSON, YAML and CBOR).

`language_table.blood` is generated from upstream's list of languages, and `syntax.blood` prepares it for counting. To update it:

```sh
python3 tools/languages.py path/to/tokei/languages.json > src/language_table.blood
```

`tests` has upstream's samples, which `blood test` counts. Hemocount was also compared with the original on more than a hundred source trees, on tens of thousands of randomly damaged samples, and on thousands of random directories with ignore files.

## Performance

The time and peak memory to count some repositories, with tokei 15.0.0 from nixpkgs next to Hemocount. The output was identical in all of them. On average (geometric mean), Hemocount is 5.2× faster, uses 6.0× less processor time, and 5.2× less memory.

| Counted | Lines | tokei | Hemocount | Faster | tokei memory | Hemocount memory | Less memory |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Redis 7.2.0 | 0.4 M | 46 ms | 12 ms | **4.0×** | 9 MiB | 4 MiB | **2.0×** |
| CPython 3.13.0 | 2.5 M | 181 ms | 28 ms | **6.5×** | 14 MiB | 4 MiB | **3.5×** |
| VS Code 1.90.0 | 2.1 M | 248 ms | 45 ms | **5.5×** | 23 MiB | 8 MiB | **2.7×** |
| Rust 1.80.0 | 2.8 M | 470 ms | 115 ms | **4.1×** | 39 MiB | 6 MiB | **6.9×** |
| Linux 6.12 | 39 M | 2.33 s | 0.35 s | **6.6×** | 129 MiB | 4 MiB | **29×** |

These are medians of 40 runs (12 for Linux, 5 for memory), alternating between the two, with the files in the page cache. The machine was a virtual one with 4 cores of a Ryzen 5 5600. It was busy with other things, so the ratios say more than the times. At least half of the processor time that's left is the system opening and reading files.

The package needs a processor with AVX2 (`x86-64-v3`), like Blood itself. It's built twice: the first build counts the samples in `tests`, and the second is optimized for what that did.

## Differences from upstream

- The command is `hemocount` instead of `tokei`, also in messages, and there is no library.
- With `--files`, upstream crashes if the path of a file with embedded languages doesn't fit in the table. This prints it anyway.
- With several paths, upstream sometimes applies the ignore files above them to the first one only. Here they always apply to all of them.
- Files are sorted by path, unless `--sort` says otherwise. Upstream's order varies between runs in JSON, YAML and CBOR, for files that `--sort` finds equal, and with `--streaming`.
- `--verbose` shows unknown file extensions. Upstream has further levels to debug tokei itself.
- The help has no colors and no link to sponsor tokei, which you can do [here](https://github.com/sponsors/XAMPPRocky). When `--input` can't be read, there's no advice on how to compile tokei.
- A path that isn't UTF-8 gets replacement characters in JSON, YAML and CBOR. Upstream crashes.

`--input` accepts earlier results, but doesn't add them to the new ones. That's not a difference: upstream 15.0.0 ignores them too.

## License

MIT, like tokei: see `LICENSE`. The samples in `tests` are tokei's.
