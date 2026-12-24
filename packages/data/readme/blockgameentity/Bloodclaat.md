# Bloodclaat

Translates Rust crates into [Blood](https://github.com/anomalyco/blood), written in Blood.
The goal is whole codebases with all their external crates, as readable Blood with no Rust left behind an FFI.

## Status

One crate goes through completely: `victory-isa-ref` from Bloody (no dependencies, no `unsafe`), 199 of 199 items.
The result type-checks and gives Rust's answers on every opcode, apart from the sign and payload of NaNs.

The test build is the whole workspace of Bloody with what it reaches of its external crates: 186 crates with 154,648 items.
Measured at ded91872 (2026-12-24):

| | Items without a reported gap | Left |
|---|---|---|
| Bloody's own 26 crates | 29,920 of 31,431 (95.2%) | 1,511 |
| 160 external crates | 119,605 of 123,217 (97.1%) | 3,612 |
| All | 149,525 of 154,648 (96.7%) | 5,123 |

Not in the count: 40,545 items of external crates that the program does not reach (`--all` translates them too), generic
items that nothing uses, and the mapped crates below. So the figures are not to be compared with those of before 2026-12-24,
which counted those too: 222,798 of 247,218 (90.1%) at 2241558.
Counted since ded91872: the impls that derive macros other than std's write (`serde`, `clap`, `thiserror`). They were left out before, and not reported.

It is an upper bound for what works. The type check of the build as one package has not run to its end yet, and
crates checked with only their own dependencies still have type errors. A crate counts as finished only when it also behaves as in Rust.
Thirty-two crates have no gap; eight of those hold no code.

Like `std`, these crates are not translated but mapped onto Blood's parallel loops, channels, cells, locks, maps and runtime:
`rayon`, `rayon_core`, `crossbeam_channel`, `arc_swap`, `once_cell`'s `Lazy`, `lock_api`, `parking_lot`, `hashbrown`, `smallvec`, `sharded_slab`,
`thread_local`, `dashmap`, `anyhow`, `zerocopy`, `bitvec`, `ahash`, `bytemuck`, `slotmap`, `ringbuf`,
`cpp_demangle`, and `rkyv` with its helper crates. Of `tokio` and `futures`, `block_on`, `#[tokio::main]`,
`tokio::spawn`, its handles, `sleep`, `mpsc`, `oneshot`, `Mutex`, `timeout` of a receive or a handle and `select!` of receives, handles and sleeps are mapped so far.

The largest gaps: generic functions copied for a type Blood has no name for, temporaries and calls that may drop a value with drop
work, raw addresses, and writes through a `&mut` that a struct holds.
Anything unsupported is listed with its file and line, and that function's body becomes a stub that panics.

## Use

Needs Blood, clang and lld (`nix develop` gives the last two), and a nightly Rust toolchain on `PATH`.

    tools/translate MANIFEST_DIR OUT_DIR      # a crate and what it reaches of its dependencies -> one Blood package
    tools/closure DUMPS TARGET OUT PATTERN    # the same from dumps tools/rustc-dump already made
    tests/isa_ref/compare PATH_TO_CRATE       # run victory-isa-ref in Rust and Blood, compare
    blood test                                # the translator's own tests
    tests/run [PATTERN]                       # small Rust cases, run in both languages and compared
    tools/whole DUMPS TARGET OUT [PATTERN]     # a whole dumped build as one package, with a summary per crate
    tools/unpack DUMPS                        # unpack the dumps once for all later runs, instead of each for itself

Of a dependency only what the program reaches is translated; `--all`, given last to `tools/translate` or
`tools/whole`, translates the whole of every crate.
`--force`: see Blood versions below.

The dumps rely on unstable compiler output (`-Zunpretty=thir-flat`, rustdoc JSON), so a different nightly may
need changes in `thir/`. Last used with 1.102.0-nightly (2026-12-13).

## Blood versions

Bloodclaat is written for Blood 0.0.22, and so are the packages it writes: each is pinned with
`toolchain` in its `package.blood`. Blood promises nothing between versions: 0.0.22 refuses a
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
- `krate.blood`, `krate_read.blood`, `krate_types.blood`: read rustdoc JSON (items, docs, visibility)
- `crates.blood`: several crates into one package, and which item a path names
- `emit/`: writes Blood
- `runtime/`: helpers joined into the `rt` namespace of every translated package
- `migrate/`: the manifest, writing over an earlier translation, and `bloodclaat migrate`
- `tools/rustc-dump`, `tools/census`: dump every crate of a cargo build, and count which constructs it uses
- `tools/coverage`: translate every dumped crate, run `blood check` on each and group its errors by kind
- `tools/next-blood`: what breaks with another Blood version
- `runs.blood`: what a run keeps for the next one, its times, and the layout of generated code
- `tests/cases/`: one small Rust crate per feature; `tests/all` runs every check, `tests/sizes` the rule that a file has 400 to 600 lines
- `tests/migrations/`: small Blood packages before and after `migrate` (`tests/migrate`)
- `docs/design.md`: how each Rust feature maps to Blood

## License

GPL-3.0, see `LICENSE`. Code translated from another project keeps that project's license.
