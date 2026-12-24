# Bloodclaat

Translates Rust crates into [Blood](https://github.com/anomalyco/blood), written in Blood.
The goal is whole codebases with all their external crates, as readable Blood with no Rust left behind an FFI.

## Status

One crate goes through completely: `victory-isa-ref` from Bloody (no dependencies, no `unsafe`), 199 of 199 items.
The result type-checks and gives Rust's answers on every opcode, apart from the sign and payload of NaNs.

The test build is the whole workspace of Bloody with all its external crates: 239 crates with 247,218 items. Measured at 2241558
(2026-12-23; figures before that day's evening were of a smaller build of 209 crates):

| | Items without a reported gap |
|---|---|
| Bloody's own 26 crates | 27,452 of 30,907 (88.8%) |
| 213 external crates | 195,346 of 216,311 (90.3%) |
| All | 222,798 of 247,218 (90.1%) |

That is an upper bound for what works. Taken with only its own dependencies, 35 of the 212 crates passed `blood check` at 1cc3dc1; the
build as one package still has 38 errors in names and syntax, so its types have not been checked yet. A crate counts as finished only when it also behaves as in Rust.
Twenty-seven crates have no gap; nine of those hold no code.

`rayon`, `rayon_core` and `crossbeam_channel` are not translated: like `std` they are mapped, onto Blood's parallel loops and
channels, so their items are not in the count. Neither are about 9,900 generic items that nothing in the build uses.

The largest gaps: generic code over values with drop work, closures and unnamed types in copies made per type, reading a shared
value that holds an atomic, and `ash`'s methods that reinterpret a generic type through raw pointers.
Anything unsupported is listed with its file and line, and that function's body becomes a stub that panics.

## Use

Needs Blood, clang and lld (`nix develop` gives the last two), and a nightly Rust toolchain on `PATH`.

    tools/translate MANIFEST_DIR OUT_DIR      # a crate and what it reaches of its dependencies -> one Blood package
    tools/closure DUMPS TARGET OUT PATTERN    # the same from dumps tools/rustc-dump already made
    tests/isa_ref/compare PATH_TO_CRATE       # run victory-isa-ref in Rust and Blood, compare
    blood test                                # the translator's own tests
    tests/run [PATTERN]                       # small Rust cases, run in both languages and compared
    tools/whole DUMPS TARGET OUT [PATTERN]     # a whole dumped build as one package, with a summary per crate

Of a dependency only what the program reaches is translated; `--all`, given last to `tools/translate` or
`tools/whole`, translates the whole of every crate.
`--force`: see Blood versions below.

The dumps rely on unstable compiler output (`-Zunpretty=thir-flat`, rustdoc JSON), so a different nightly may
need changes in `thir/`. Last used with 1.102.0-nightly (2026-12-13).

## Blood versions

Bloodclaat is written for Blood 0.0.19, and so are the packages it writes: each is pinned with
`toolchain` in its `package.blood`. Blood promises nothing between versions, and 0.0.20 refuses a
package pinned to 0.0.19; `BLOOD_TOOLCHAIN=0.0.19` runs it all the same.

    bloodclaat migrate DIR [--to X.Y.Z] [--check]     # any Blood package, translated or not

moves a package to a later Blood: it renames what was renamed, moves the pin, and lists with file
and line what it leaves to you. `--check` only says. It works on tokens, so strings and comments
stay. It writes all files or none, and not over changes git has not committed (`--force` does).

Each translated package also holds `bloodclaat.json`: what made it, from what, and a hash of each
generated file. Translating again into the same folder leaves files with the same text alone; if
someone has changed one, it names them and writes nothing unless `--force` is given. A package nobody
changed is better translated again by a newer Bloodclaat than migrated. `bloodclaat` here is the
translator: `blood build -o bloodclaat`.

## Layout

- `thir/`: reads rustc's typed, macro-expanded function bodies
- `krate.blood`: reads rustdoc JSON (items, docs, visibility)
- `crates.blood`, `names.blood`: several crates into one package, and which item a path names
- `emit/`: writes Blood
- `runtime/`: helpers joined into the `rt` namespace of every translated package
- `migrate/`: the manifest, writing over an earlier translation, and `bloodclaat migrate`
- `tools/rustc-dump`, `tools/census`: dump every crate of a cargo build, and count which constructs it uses
- `tools/coverage`: translate every dumped crate, run `blood check` on each and group its errors by kind
- `tools/next-blood`: what breaks with another Blood version
- `tests/cases/`: one small Rust crate per feature; `tests/all` runs every check
- `tests/migrations/`: small Blood packages before and after `migrate` (`tests/migrate`)
- `docs/design.md`: how each Rust feature maps to Blood

## License

GPL-3.0, see `LICENSE`. Code translated from another project keeps that project's license.
