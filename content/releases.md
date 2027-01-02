---
title: Known bugs and upgrading
description: Expect to change some of your code when you move to a new Blood release.
---

Every example on this site was compiled and tested with Blood {{VERSION}}. The [changelog](changes) has the official notes for each release and what's waiting for the next one.

Blood is pre-alpha. Until 1.0, any release can change the syntax, the APIs or the local cache format. Nothing promises compatibility between releases.

Blood's cryptography and TLS code hasn't been audited. That covers `std.crypto`, BLAKE3 in `std.hash`, and the `bls`, `crypto`, `jwt`, `kzg`, `merkle`, `secp256k1`, `tls`, `tls.io` and `http.tls` packages.

Don't use them in production. For production TLS, put a proxy such as Caddy or nginx in front of a Blood server, or call an audited C library over [FFI](ffi).

## Known bugs

These bugs are still in blood 0.0.30.

If a call passes a value and also changes it in a later argument, as in `f(p, g(mut p))`, `f` can see `p` after `g` changed it. In this example `read` returns 11 where you'd expect 1.

The 0.0.19 notes listed this bug. Later notes dropped it, but it's still there:

```blood show
let p = P { x: 1 }
let got = read(p, bump(mut p))   // got is 11
```

Until it's fixed, copy the value first with `let` or `.clone()`, or save what `f` needs from it:

```blood
@derive(Copy)
struct P { x: u64 }

fn bump(mut p: P) -> u64 { p.x += 10; 0 }
fn read(p: P, _unused: u64) -> u64 { p.x }

test "copy before the call" {
    let p = P { x: 1 }
    let saved = p
    assert read(saved, bump(mut p)) == 1
    assert p.x == 11
}
```

Passing a `view Vec<T>` or `view Bytes` to a function that takes `[T]` is refused with a type mismatch such as ``expected `[u64]`, found `view std.Vec<u64>` ``. The 0.0.20 notes said direct passing would come back in 0.0.21, but it hasn't yet ([#3077](https://github.com/anomalyco/blood/issues/3077)). Pass `v.view_of()` instead, or call a method on it directly.

Passing a slice to a function that clones it is refused too. If `owned` returns `s.clone()`, then `fn first(s: str) -> str { owned(s[..1]) }` fails with `view_escapes`. The fix for [#363](https://github.com/anomalyco/blood/issues/363) isn't released ([#3109](https://github.com/anomalyco/blood/issues/3109)).

For anything else, search the [open issues](https://github.com/anomalyco/blood/issues). Features that are missing by design or not built yet aren't bugs; [Missing features](missing-features) lists them.

## How often Blood releases

Blood's repository and website don't give a release schedule. Each compiler version is published once and never replaced.

If a release is broken, the fix comes in a new version, as 0.0.25 fixed 0.0.24. The [official changelog](https://blood-lang.org/changelog.html) lists every compiler release with its highlights, breaking changes and SHA-256 checksums.

## Downloads

| Archive | Platform |
|---|---|
| `blood-{{VERSION}}-macos-arm64.tar.gz` | macOS 15+, Apple silicon |
| `blood-{{VERSION}}-linux-x86_64.tar.gz` | Linux x86-64 (`x86-64-v3`, with AVX2 and BMI2) |
| `blood-{{VERSION}}-linux-arm64.tar.gz` | Linux arm64 |
| `blood-{{VERSION}}-windows-x86_64.zip` | Windows 10 or 11 x86-64 with AVX2. Experimental |

- On Linux you need glibc 2.27+ and Clang 16+, or Clang 18+ on arm64. musl isn't supported.
- The Mac archive needs Apple Clang 17+ (Xcode 16.3).
- On Windows, the compiler needs Clang 16+, `lld-link` and Visual Studio Build Tools with a Windows SDK. It stops with an illegal-instruction error on a CPU without AVX2 ([#3129](https://github.com/anomalyco/blood/issues/3129)).

The [installer](getting-started#install-blood) picks the right archive. The [GitHub release](https://github.com/anomalyco/blood/releases/tag/v{{VERSION}}) also has `UPGRADE.md`, `api-diff.txt`, `api-sigs.tar.gz` (the `std` and package signatures) and `SHA256SUMS.txt`, with a checksum for each file.

The archives are also on `anoma.ly/release`. They're built by private CI and aren't byte-for-byte reproducible.

## Upgrading

On macOS and Linux, `blood update` gets the newest compiler. It runs only when you ask, and it downloads only from `anoma.ly/release`. On Windows, run the [installer](getting-started#windows) again.

A project can [pin](packages#compiler-version) a compiler version by setting `toolchain: "X.Y.Z"`. It keeps using that version after you update, and on macOS and Linux Blood downloads it if you don't have it. Move the pin when you're ready:

```sh
blood toolchain use {{VERSION}}
```

Caches rebuild on the first run after an upgrade. Work through the changes listed for every release between your old version and the new one, then run `blood check` and `blood test`. A pin older than the compiler is refused, as [Using packages](packages#compiler-version) explains.

Every release ships its notes next to the compiler, so you can read them offline. Look for `UPGRADE.md`, which describes the changes, and `api-diff.txt`, with every `std` and package signature that changed:

```sh
ls ~/.blood/toolchains/v{{VERSION}}/share/migrations/
```

### To 0.0.30

Blood 0.0.30 changes no `std` or package API, and its `blood rewrite` rules only move the pin. As with 0.0.29, the new compiler refuses the old pin, so run the first commands with `BLOOD_TOOLCHAIN=local`:

```sh
BLOOD_TOOLCHAIN=local blood pkg update
BLOOD_TOOLCHAIN=local blood rewrite --to 0.0.30 --from 0.0.29 --apply
blood check && blood test
```

| Change | What to do |
|---|---|
| A pin below 0.0.30 is refused with "older than the minimum allowed checkout pin". | Move the pin to 0.0.30, or run with `BLOOD_TOOLCHAIN=0.0.29` to stay on the old compiler. |
| Building for arm64 Linux or macOS needs Clang 18 or newer, or Apple Clang 17 (Xcode 16.3). Clang 16 and 17 stop the build with "requires Clang/LLVM 18+". | Update Clang. On Debian 12 arm64, install `clang-19` and `lld-19`, or point `BLOOD_CC` at a newer Clang. Windows arm64 and x86-64 still work with Clang 16. |
| Changing a variable in one call argument while an earlier argument still views it is a `live_view` error, as [Ownership rules](ownership-rules#7-calls-like-v-push-v-len) shows. So is returning or storing a `view buf<T>` made from a borrowed local, with `view_escapes`. | Assign the variable before or after the call, bind the new value to a new local, or `.clone()` what has to outlive the change. |
| `grammar` refuses a grammar that needs more than 65,536 tag-dispatch states or 262,144 suffixes, with `BG_ERR_LIMIT`. Very long `excludes` patterns can reach it. | Shorten or split the pattern. |

### To 0.0.29

Blood 0.0.29 refuses to build a project pinned to an older version, so put `BLOOD_TOOLCHAIN=local` in front of the commands you run before the pin moves. If a manifest depends on `crypto.awslc`, add `caps: [.Random]` to that `Dep` before you update. Then run:

```sh
BLOOD_TOOLCHAIN=local blood pkg update
BLOOD_TOOLCHAIN=local blood rewrite --to 0.0.29 --from 0.0.28
BLOOD_TOOLCHAIN=local blood rewrite --to 0.0.29 --from 0.0.28 --apply
blood load .
```

`blood rewrite` makes 103 renames on its own and prints a note for 262 other changes. Commit `package.lock` before `--apply`, or pass `--allow-dirty`. The first `blood load .` rebuilds your local caches.

| Change | What to do |
|---|---|
| A pin below 0.0.29 is refused with "older than the minimum allowed checkout pin". | Move the pin to 0.0.29, or run with `BLOOD_TOOLCHAIN=0.0.28` to stay on the old compiler. |
| `pub impl`, and `pub` or `priv` on an `impl` method or a `layer` operation, fail with `syntax_error`. `priv impl` fails with `privacy_violation` when everything in its head is public. | Delete the `pub` or `priv`. To keep an `impl` private, wrap the type in a `priv` newtype. |
| `@sealed` is a reserved attribute. | Rename your own attribute called `sealed`, or write it with its package, as in `@mypkg.sealed`. |
| `std.os.from_raw` needs `std.os.Libc`. | Add `std.os.Libc` to the function's `needs` and `ffi: Ffi {}` to the package. In tests, use `std.os.Fd.virtual(n)` instead. |
| `std.sys.Poller` can't be cloned. | Move it instead of calling `.clone()`. To wake it from another thread, use `Poller.waker` and `Waker.share`. |
| `SimFs`, `SimNet` and `MemFs` hand out virtual descriptors with a negative `raw_fd()`. | Read the number with `fd.borrow().virtual_id()`. |
| `yaml.parse` and 26 other parse functions are gone. | Call `yaml.Doc.parse(input)`, and pass `yaml.Options { documents: .Stream }` for several documents. [Text formats](text-formats#reading-yaml) has the details. |
| `decimal`, `lz4`, `metrics`, `msgpack`, `tree_sitter`, `trie`, `tui`, `uint` and `arrow` dropped their `*_with`, `*_str` and `*_bytes` twins. | `blood rewrite` renames about half of the calls. For the rest, its note gives the new call, usually with a defaulted argument or an `Option` field. |
| `metrics.Registry` has one `register` instead of 20 `register_*` methods, and `Config.prefix` is an `Option<str>`. | Follow the `blood rewrite` notes. An empty prefix now fails; pass `.None` for none. |
| `pkg/log`'s record types moved to `std.log`. `log.OwnedRecord` is `std.log.Record`. | Change the type names. |
| `jwt.Validation.require_aud` is gone. | Set `audience` to an `AudiencePolicy`. It defaults to `.Absent`. |
| `zip` checks paths on read by default, and `sql.where_all` and friends wrap each clause in parentheses. | Nothing, unless a test compares the SQL text exactly. |
| `blood map --smells` is gone. | Use `blood lint --dead`. |
### To 0.0.28

If a manifest depends on `crypto.openssl` or `tls.openssl`, change those `Dep` lines first. Otherwise `blood pkg update` stops with "official package 'crypto.openssl' not found". Then run:

```sh
blood pkg update
blood rewrite --to 0.0.28 --from 0.0.27
```

`blood rewrite` edits nothing for this release. It prints a note at each use of a removed layer, with the line and column.

| Change | What to do |
|---|---|
| `crypto.openssl` and `tls.openssl` are gone. | Depend on `crypto.awslc` and `tls.awslc` with the same `allow_ffi` and `caps`, and provide `crypto.awslc.Sys, crypto.awslc.Live` and `tls.awslc.Sys, tls.awslc.Live`. The first build downloads AWS-LC. [Security](security#using-aws-lc-instead) has the details. |
| `crypto.awslc` computes Argon2, which `crypto.openssl` refused with `crypto.Error.Unsupported`, and it refuses PBKDF2 above 2,147,483,647 iterations with `InvalidParams`. | Drop any fallback you wrote for the missing Argon2. |
| `std.cli.report` returns 1 when it can't write help, version or completions to stdout, except for a closed pipe. It returned 0. | Nothing, unless a script relied on the 0. |
| `otel.http` and `otel.grpc` send `User-Agent: OTel-OTLP-Exporter-blood/0.0.28` when you don't set one. | Set your own `User-Agent` header to send something else. |
| `ui.Input.Wheel` has two new fields, `notch` and `page`, both `false` by default. | Nothing: existing `Wheel { ... }` literals and patterns still compile. |
| Under `"lexicon": true`, `banned_knob_name` also flags names ending in `Ctx`, `Ctrl` and `Err`, and checks private types, services and traits too. | Spell the names out: `Context`, `Control`, `Error`. |

### To 0.0.27

Every `Grant` now needs a `source`, and 0.0.26 refuses a `Grant` that has one, so the order matters. Add `source: .Blood` (or the package's `.Git { url, path }`) to each `Grant` by hand first, then run every command with the new compiler:

```sh
export BLOOD_TOOLCHAIN=local
blood pkg update
blood rewrite --to 0.0.27 --from 0.0.26
blood rewrite --to 0.0.27 --from 0.0.26 --apply --allow-dirty
```

`blood rewrite` prints a note at each use of a changed name. It renames none of the changes below, so make the edits yourself.

> [!WARNING]
> Three changes give no error. `http.serve_file` and `http.open_static_file` now answer 404 for any path segment that starts with a dot, including `/.well-known`. `yaml.Doc.as_f64` returns `.None` for a plain integer. A terminal app now reads a bare line feed (`0x0A`) as Ctrl+J, not Enter.

TLS and cryptography:

| Change | What to do |
|---|---|
| Code that opens or serves a TLS connection needs a `tls.Tls` layer. That covers `http.Client.Host` and the other client layers, `run_tls`, `http.WsConn`, `grpc`, `otel.grpc`, `pg`, `sql.pg`, `redis` and `ui.terminal`, even for cleartext. | Provide `tls.Unaudited` once in `main` or the test, or `tls.Disabled` when nothing uses TLS, and add `needs { tls.Tls }` to helpers in between. Add `Dep { name: "tls", source: .Blood, caps: [.Fs] }` and delete any `Grant` whose `via` ends in `"tls"`. [Security](security#cryptography-and-tls) has the details. |
| `jwt` and the password exchange in `pg` and `sql.pg` need a `crypto.Crypto` layer. `jwt.Error` has a new `Crypto` variant. | Provide `crypto.Unaudited` once in `main`, and add a `Dep` on `crypto`. |
| `http.ClientTls`, `http.Client.ReactorWithTls`, `tls.UnauditedStore` and `tls.UnauditedFromStore` are gone. | Provide a `tls.Tls` layer and use `http.Client.Reactor`. |
| `http.accept_tls` and `run_tls` take a `tls.Server` from `tls.Tls.open_server(config)` instead of a `tls.TlsServer`. | Open the server through the layer, and close it with `tls.Tls.close_server`. |
| `tls.io.Stream.from_session` is now `from_conn`, and `tls.io.Wire.step_client_handshake` is now `step_handshake`. | Rename the calls. |
| `tls.Error` and `tls.Step` have new variants. | Add arms for `Disabled` and `ServerEstablished` to every `match` that lists all the variants. |
| `bproto --grpc` writes clients that need `tls.Tls`. | Run `bproto generate` again and add the `Dep` on `tls`. |

The language and `std`:

| Change | What to do |
|---|---|
| A `str` local that started as a borrow can't later hold an owned string. `let cur = s; cur = "${v}"` is refused. | Start from a copy: `let cur = s.clone()`. |
| Copying a value that owns interior-mutable memory without `move` is refused. | Move it, borrow it, or share it with `std.sync.Shared`. |
| `fork` can't use a layer with state or `defer` cleanup from a `provide` opened inside the same `scope`. | Put the `provide` outside the `scope`. |
| `Vec.filled`, `NonEmptyVec.filled`, `std.buf.filled`, `std.slice.new` and `Arena.filled` need `T: std.Clone`. | Build the items with `std.Vec.from_fn` for types that can't be cloned. |
| A WebAssembly instance that traps refuses every later call into it. | Make a new instance after a trap. |

Packages:

| Change | What to do |
|---|---|
| `sql.sqlite.Memory`, `MemoryWith` and `Open` need `std.sys.Random`, and `sql.sqlite` and `bsqlite` need the `.Random` capability. SQL `random()` uses a per-connection generator. | Add `.Random` to the `Dep` and any `Grant`, and provide `std.sys.Random.Live`, or `std.sys.Random.Fixed` in tests. A custom `sql.sqlite.Sqlite` layer must add `export_bytes`. |
| `http.FileOptions` has a `dotfiles` field, `.Forbid` by default. | Set `dotfiles: .WellKnown` to serve `/.well-known`, or `.Allow` for every dotfile. |
| `grpc` compression has `deflate` and `zstd`. `grpc.peer_accepts_gzip`, `ServerCall.enable_gzip_response` and `http.h2.grpc_accepts_gzip` are gone, and `RequestHead.accepts_gzip` is now `accepted_encodings`. | Read `accepted_encodings().gzip`, and call `enable_response_encoding(.Gzip)`. Add `Deflate` and `Zstd` arms to matches on `grpc.Compression`. |
| `mcp` allows messages up to 16 MiB instead of 4 MiB. | Set `max_message_bytes` in `mcp.Session.Config` to keep the old limit. |
| `otel.resource_from_env` adds four standard attributes such as `service.name=unknown_service`. | Merge your own attributes over it: `resource_from_env().merge(explicit)`. |

Commands:

| Change | What to do |
|---|---|
| Blood refuses a project pinned to a version older than 0.0.26, and its message now names the `blood rewrite` command to run. | Raise the pin with `blood rewrite --apply`, or `blood toolchain use 0.0.27`. |
| `blood lint` runs the naming rules only with `"lexicon": true` in `blood-lint.json`, and `unwired_export` now also checks `pkg/`, `docs/` and `std/`. | Move test-only helpers into `*_tests.blood`, or mark them `priv`. |

### To 0.0.26

Update Blood's packages first, then let `blood rewrite` make the renames it knows:

```sh
export BLOOD_TOOLCHAIN=local
blood pkg update
blood rewrite --to 0.0.26 --from 0.0.25
blood rewrite --to 0.0.26 --from 0.0.25 --apply
```

`blood rewrite` doesn't change `deps` in `package.blood`. Edit those yourself.

> [!WARNING]
> One change gives no error. In a pattern, `{ LIMIT }` used to compare a field with the constant `LIMIT`. Now it always makes a new local, so the pattern matches anything. Search your patterns for constants and write `{ LIMIT: LIMIT }`.

When a row below says `blood rewrite` renames something, it edits your code for you. For most other changes it only prints a note where you use the name, and you make the edit. It doesn't rename method calls written as `x.method()`, so change those yourself.

The language and the checker:

| Change | What to do |
|---|---|
| Naming a package you don't list is refused with `undeclared_dep`, even inside a workspace. | Add it to `deps`, or to `test_deps` if only tests use it. |
| A package under an `internal/` folder can't be used from outside the folder that holds it. | Move the package, or stop depending on it. |
| A package that another one lists in `deps` can't be built as a program if its `main` has `needs`. `blood check` doesn't catch this; `blood build` refuses it with `service_wiring`. | Move `main` to a package nothing depends on. |
| A `view` of `()`, `bool`, an integer or a float now becomes a plain value when a pattern binds it, or when `??` or `?` unwraps it. `if m.get_view(k) is .Some(n)` gives `n: u64`, and `m` is free to change. | Drop the `.to_owned()` calls you needed before. If you want the `view`, ask for it in the expected type. |
| `x ?? fallback` checks the fallback against the type you asked for, not the narrower type of `x`. Some `??` expressions that were refused now compile. | Nothing to do. |
| A `for` binder's type must match how the loop yields items. `for x: view [u8] in strs` and `for x: view Pos in mut ys` are refused with `type_mismatch`. | Drop `view` from the binder, or loop over views. |
| A primitive or a type parameter in a `fails` list, as in `fails { str }`, is refused with `invalid_error_type`. | Declare a `struct` or `enum` for the error. |
| An `impl` with a type parameter that appears in neither the `Self` type nor a trait argument is refused with `unsupported_type`. | Remove the parameter, or use it in the `Self` type. |
| An `extern service` function that returns something C can't receive, such as a tuple, `str` or a slice, is refused with `extern_signature`, even if nothing calls it. | Return a scalar, a handle, `std.ffi.CStr` or a flat `@repr(C)` struct. |
| `@std.Name` needs non-empty text and goes only on enum variants. `@std.Name("")` is refused with `derive_attr`, and so is the attribute on the enum itself or on a field. | Give every `@std.Name` its text, and move it onto the variant. `blood rewrite` notes each derive. |
| `@derive` for `config.Config`, `http.Query`, `http.ParamValue`, `sql.Table` and `sql.Params` refuses a type with a type parameter that no field uses. | Remove the unused parameter. `blood rewrite` notes each derive. |

`std`:

| Change | What to do |
|---|---|
| `std.bytes.Writer` is gone. | Use a `Vec<u8>`. `push_u8(v)` becomes `push(v)`; `push_bytes`, `push_u16_be` and the other number methods keep their names. |
| `std.sys.FileAdvice` and `std.MmapAdvice` are now both `std.sys.AccessAdvice`. | `blood rewrite` renames them. |
| `std.compress.gzip.Bits` is now `std.compress.deflate.Bits`. | `blood rewrite` renames it. |
| `std.hash.Blake3.push_subtree_cv` is gone. | Fold subtree chaining values with `std.hash.blake3_subtree_cv`, `blake3_chunk_cv`, `blake3_parent_cv` and `blake3_parent_root`. |
| `std.SoA` refuses a field that borrows, such as a `view T` or a `[T]`. | Store owned values in the fields. |
| 13 generic functions now require `std.Storable` on their type parameters. They include `std.iter.filter_map_fold`, `std.crypto.Secret.from_mut`, `sql.each`, `http.serve_sharded_until` and `verify.Spec.refine`. | Code that passes concrete types that don't borrow is unaffected. A generic function that passes its own type parameters on must add the `std.Storable` bound. `blood rewrite` notes each call. |
| `std.json.Pull` fails with `Bad` when a token is fused to the end of a string or a container inside another container, as in `[{}x]`. | Fix the input. Values written one after another at the top level still parse. |
| In `blood test`, a trial that calls `reject()` or `assume(false)` is skipped only if it then returns cleanly. A later failed assert, trap or error fails the trial. | Return right after `reject()` or `assume(false)`. |
| `wyhash` gives different hashes for the same input. | Recompute any you saved. |

Packages:

| Change | What to do |
|---|---|
| `log.otlp` is gone. | Use `otel.http.LogSink`. `blood pkg add otel.http` prints the `Dep` and `Grant` lines you need. |
| `bitmap.Dense` is gone. | Use `std.BitSet`. |
| `ui.inbox` is gone. | Nothing replaces it. Remove its `Dep`. |
| `kv` can't open files that 0.0.25 wrote. It fails with `Corrupt`. | Export the data with 0.0.25 before you upgrade. |
| Opening a `terminal` or `tui` app needs `std.sys.Env`. | Add it to `needs`, and `.Env` to the `caps` on the `Dep`. |
| `terminal.ColorDepth` is now `std.sys.ColorDepth`. | `blood rewrite` renames it. |
| `pg.Uuid` is now `std.Uuid`, and its `bytes` field is gone. `pg.Bound` is now `std.Bound`, whose variants are `.Included { value }`, `.Excluded { value }` and `.Unbounded`. | `blood rewrite` renames the types. Change `u.to_text()` to `u.text()`, `u.to_param()` to `pg.Param.uuid(u)`, and `.Inclusive(v)` and `.Exclusive(v)` to the new variants. |
| `walk.RawWalk`, `RawOptions` and `RawEntry` merged into `walk.Walk`, `Options` and `Entry`. Paths in them are now `std.path.OsPath`. | `blood rewrite` renames the types. Change `w.next()` to `w.next_raw()` yourself. The old call still compiles, but it skips file names that aren't UTF-8 and records no error. |
| `tui.Color` and `vt.PackedColor` are now `ui.tokens.PackedColor`. Its `ansi(idx)` keeps only indices 0 to 15, and `to_term` is gone. | `blood rewrite` renames them. Use `.palette(idx)` for indices from 16, and `terminal.unpack_color(c.raw())` for `to_term`. If you name the type, add a `Dep` on `ui.tokens`. |
| `http.DuplexFlush` is now `tls.io.Flush`. | `blood rewrite` renames it. If you name it, add a `Dep` on `tls.io`: `blood pkg add tls.io` prints it. |
| `otel.Compression.None` is now `.Identity`. | Rename it in your code and your `match` arms. `"none"` in environment variables still works. |
| `audio.write_wav`, `write_wav_i16`, `Score.render_wav` and `Score.render_loop_wav` are gone. `audio` and `audio.sfx` now declare `caps: []`. | Encode with `audio.encode_wav_i24` or `encode_wav_i16`, then write the bytes with `std.sys.Fs.write`. Remove `caps: [.Fs]` from their `Dep` entries. |
| `arrow.Int32Builder`, `Float64Builder` and the other number builders are gone. | Use `arrow.PrimitiveBuilder<T>`: `arrow.PrimitiveBuilder.new<i32>()` or `with_capacity<i32>(cap)`. The methods keep their names. |
| `md.Out` is gone. `md.Renderer.feed` and `finish_into` take a `Vec<u8>`. | Use a `Vec<u8>`. `raw(s)` becomes `push_str(s)`, `num(n)` becomes `push_u64(n)`, and `finish()` becomes `into_str_lossy()`. |
| `image.Format` and `image.Raster` have new `Tga` and `Tiff` variants. | Add arms for them to every `match` that lists all the variants. |
| `regex.reader` returns `Option<Scanner>` instead of trapping on bad tables. `image.entropy.canonical` returns an `Option`, and `image.jpeg.scaled_dimension` can fail with `std.Overflow`. | Handle the `.None` or the error. |

Commands:

| Change | What to do |
|---|---|
| Blood refuses a project pinned to a version older than 0.0.26. | `blood rewrite --apply` raises the pin for you. Or run `blood toolchain use 0.0.26`. |
| `blood daemon` and the `BLOOD_DAEMON` variables are gone. | Delete them from scripts. `check` and `build` already reuse saved results. |
| `blood pkg add <path>` names the `Dep` after the target's `Package.name`, not its folder. | Check new `Dep` lines, or pass `--name`. |
| A `--db` or `BLOOD_DB` store that belongs to another workspace makes every command except `blood load` exit with code 2. | Give each workspace its own store directory. |
| `blood test --list` only lists the tests. It no longer prepares them, so its output leaves out the preparation details. | Run the tests to see that information. |
| `blood map` exits with code 1 and `not_found` when a path you name doesn't exist. It used to print nothing and exit 0. | Fix the path, or allow the failure in scripts. |

The release's `api-diff.txt`, next to `UPGRADE.md` in the folder above, lists every package and `std` signature that changed.

### To 0.0.25

Move the pin. Nothing in your code has to change. If you're on 0.0.23, follow the steps for 0.0.24 too.

### To 0.0.24

`blood rewrite` can make some of these changes. Update Blood's packages first, then preview the changes and apply them:

```sh
export BLOOD_TOOLCHAIN=local
blood pkg update
blood rewrite --to 0.0.24 --from 0.0.23
blood rewrite --to 0.0.24 --from 0.0.23 --apply
```

| Change | What to do |
|---|---|
| Taking an owned part out of a borrowed value is refused. | Call `.clone()` on it. |
| Writing through a slice that a function returned as read-only is refused. | Use `.view_of_mut()`. |
| `--frozen` now means "use the lock file and stay offline". | Use `--read-only-store` for what it did before. |
| `blood lint --json` puts its results under `findings`, not `diagnostics`, and an unknown key in `blood-lint.json` exits 2. | Update scripts that read it. |
| `http.Pool` and `http.FetchRequest` are gone. | Use `http.Client`. |
| `ui`'s animation, color and GPU code moved to the `motion`, `color` and `gpu` packages. | Add the ones you use directly. |
| `Self` and built-in type names can't name your own type. | Rename the type. |

### To 0.0.23

| Change | What to do |
|---|---|
| Blood refuses a project pinned to a version older than 0.0.23. | Run `blood toolchain use 0.0.23`, then `blood pkg update`. |
| Caches moved from `.blood/` in your project to `~/.cache/blood`. | Delete the old `.blood/store*` folders. If your CI saves `.blood/`, set `BLOOD_DB` to a folder outside the checkout and save that instead. See [The store](cli#the-store). |
| The layer and client that `@http` routes generate moved: `Notes.App` is now `Notes.Http.App`, and `Notes.Client` is `Notes.Http.Client`. | Rename them. The official notes don't mention this one. |
| `http.HtmlBuf` and `http.SafeHtml` left the `http` package. | Look at the new `html` package. |
| A program whose `main` fails prints only the error's type, such as `blood failure: q.Bad`. | Catch the error in `main` and print the fields you want to see. |
| `-Wl,-rpath,lib` and other relative rpaths are refused. | Use a system folder, or `@loader_path` and its relatives on macOS. |
| A file in a fetched package has to declare its namespace. | Add `namespace yourpackage` to files that leave it out. |
| Calling a method from a sibling package needs that package in `deps` or `test_deps`. | Add it. |
| `explore_dfs`, `explore_dpor` and the types they used left the `verify` package. | There's no direct replacement in the release notes. |
| `std.log`'s `SpanId.zero`, `TraceId.zero` and the `is_valid` methods are gone, because an ID can't be zero any more. | Remove the calls. |

### To 0.0.22

| Change | What to do |
|---|---|
| Reading another package's `priv` field is refused with `sealed_field_read`. | Call a public function instead. The release added some for this, such as `cli.Hit.os_path` and `ui.doc.Document.text`. |
| `quic` now needs `.Fs`. | Add it to the `caps` on its `Dep`. |
| Your own `std.sys.Fs` layer has to report how many hard links a file has, in `Stat.nlink`, and real file IDs. | Fill them in. Otherwise `kv` and `bsqlite` fail with `Io` when they open a file for writing. |
| `std.dbg` and `std.test.expect_at` take a location only straight from `std.dbg_site()`. | Pass `std.dbg_site()` as the argument itself. |
| `http`'s `HpackError` has a new `WorkLimit` variant. | Handle it if you match every variant. |
| `regex.PatternInfo` has five new required fields. | Set them if you build one yourself. |

### To 0.0.21

| Change | What to do |
|---|---|
| `std.sync.Mutex.with_try` is gone ([#2038](https://github.com/anomalyco/blood/issues/2038)). | Use `with` or `try_with`. Both now take a closure that `fails`, and pass the failure on. |
| `std.meta.value_stack` is gone, and `std.meta.derive_dispatch` now `fails { std.meta.Refused }` ([#781](https://github.com/anomalyco/blood/issues/781), [#199](https://github.com/anomalyco/blood/issues/199)). | Handle the failure where you call `derive_dispatch`. |
| `std.sync.SingleFlight` needs its key type to be `std.Shareable` ([#2258](https://github.com/anomalyco/blood/issues/2258)). | This only affects code that tracked `dev`. `SingleFlight` is new since 0.0.20. |
| `LiveHostTextProbe` is now `HostTextProbe.Live` ([#2049](https://github.com/anomalyco/blood/issues/2049)). | Rename. Also new since 0.0.20. |
| Ten low-level package items left the public API: `http.uring.TAG_SHIFT` and `bigint_shl_fits_max_limbs` are private, and `DigBank.is_live`, `Page.normalize_slots`, `Reader.read_ext_header`, `dig_gen`, `dig_slot`, `dig_slot_idx`, `gzip_compress_with_scratch_into` and `ExtHeader` were removed. | Copy what you need into your own code. |

A `Mutex.with` body can now fail:

```blood
fn bump(m: std.sync.Mutex<u64>) -> u64 fails { std.Malformed } {
    m.with { mut n =>
        if n == 0 { fail std.Malformed { at: 0 } }
        n += 1
        n
    }
}

fn bump_or_zero(start: u64) -> u64 {
    let m = std.sync.Mutex.new<u64>(start)
    let got = try { bump(m)? } catch { std.Malformed { at } => 0 }
    let _ = m.into_inner()
    got
}

test "with takes a closure that fails" {
    assert bump_or_zero(1) == 2
    assert bump_or_zero(0) == 0
}
```

Many of the 679 "removed" entries in the 0.0.21 `api-diff.txt` come back under "added" with a new spelling, such as `std.r#test.MemFs.read` and `std.test.MemFs.read`. Check a name with `blood show --sig` before you change code for it.

### To 0.0.20

The cache format changed. `sql.sqlite.Memory`, `MemoryWith` and `Open` now need `std.sys.Clock`. The rest is under [0.0.20 below](#major-features-by-release).

### From 0.0.19

Older code may still need these changes:

| Change | What to do |
|---|---|
| A fetched package may only declare names under its own name, such as `url` or `url.parse`. `std` and `blood` are reserved. | Rename declarations that live outside your package's name. See [Using packages](packages). |
| A dependency that uses native code, such as `ui.app`, needs permission. | Add `allow_ffi: true` to its `Dep` line. See [Capabilities](capabilities). |
| `std.sys.Clock` defaults to `Clock.Live`, which replaces `SystemClock`. `Net.Live` and `Poll.Live` are defaults too. | Replace `SystemClock` with `Clock.Live`, or drop it and use the default. |
| `blood update` never checks in the background. | Run `blood update --check` yourself. It verifies SHA-256 sums and refuses downgrades. |

## Reporting bugs and security problems

Report ordinary bugs as [GitHub issues](https://github.com/anomalyco/blood/issues). Report vulnerabilities privately through [GitHub Security Advisories](https://github.com/anomalyco/blood/security/advisories/new), never in a public issue.

## Major features by release

Open a release to see its main changes.

<details class="rel" open>
<summary><b>0.0.30</b> · 2027-01-01 · Clang 18 for arm64, ownership fix</summary>

- Builds for arm64 Linux and macOS need Clang 18 or newer, or Apple Clang 17.
- `blood check` refuses a call whose later argument changes a variable that an earlier argument still views. 0.0.29 compiled it and the call read the new value.
- `grammar` caps the states and suffixes one grammar can build and fails with `BG_ERR_LIMIT` past them.
- `grpc` frees buffer space it has already sent, `tar` keeps its path index in a `std.BTreeMap`, and `walk` matches brace groups in linear time.
- No `std` or package API changed.

</details>

<details class="rel">
<summary><b>0.0.29</b> · 2026-12-31 · @sealed, RSA and ECDSA, std.Log.Sim</summary>

- `@sealed` closes a trait, service or struct to other packages, and `impl` visibility follows stricter rules.
- `blood check`, `blood test` and `blood build` in a workspace stage only the package you name and what it depends on.
- `std.Log.Sim` captures log events and spans in a test, without `pkg/log`.
- `crypto.Crypto` signs and verifies with RSA, P-256 and P-384 through `crypto.awslc`.
- Three new packages: `s3.sigv4` signs AWS requests, `epub` reads and writes EPUB books, and `bibtex` reads BibTeX files. `html` parses HTML into a tree, and `xml` gets a writer.
- `Ffi.links` links native libraries per target, and `blood pkg` gets `graph`, `show` and `search --sig`.
- Many packages lost their `*_with` and `*_str` twins in favor of default arguments. `yaml` has three parse methods instead of 27.

</details>

<details class="rel">
<summary><b>0.0.28</b> · 2026-12-30 · AWS-LC, smooth wheel scrolling</summary>

- `crypto.awslc` and `tls.awslc` replace the OpenSSL packages. AWS-LC is linked statically on Linux, macOS, Windows, iOS and Android, and `tls.awslc` can serve TLS 1.3 as well as connect.
- `crypto.awslc` computes Argon2 instead of refusing it.
- `ui` eases scrolling with a notched mouse wheel. The curves are in `motion.WheelEase` and `motion.WheelCurve`.
- `otel` sends a default `User-Agent`, `otel.USER_AGENT`, with every export.
- `mcp.http.Server` gets `with_session` and `request_id`, and `mcp.oauth` lists the URLs to try for protected resource metadata.
- `blood lint` flags `Ctx`, `Ctrl` and `Err` at the end of names when `lexicon` is on.

</details>

<details class="rel">
<summary><b>0.0.27</b> · 2026-12-30 · explicit TLS, MCP clients</summary>

- TLS and cryptography are services: `main` picks `tls.Unaudited`, `tls.openssl` or the new `tls.Disabled`, and `crypto.Unaudited` or `crypto.openssl`.
- Eight new `mcp` packages cover clients, Streamable HTTP, OAuth, subprocess servers, tests and the Skills, Events and Tasks extensions. Blood now ships 128 packages.
- `grpc` compresses with deflate and zstd as well as gzip.
- `text.font` reads TrueType and OpenType fonts, and `parquet` can write files.
- `sql.sqlite` can open a database from bytes and export one to bytes.
- `std.Box` can hold linear values, and service operations can have default parameters.

</details>

<details class="rel">
<summary><b>0.0.26</b> · 2026-12-28 · package search, OpenSSL</summary>

- `blood pkg search` looks through Blood's own packages, and works offline.
- `check`, `test`, `build` and `run` download locked packages you don't have yet.
- On Linux, two new packages, `tls.openssl` and `crypto.openssl`, use OpenSSL 3 instead of Blood's own unaudited code. Both are marked early.
- `brotli` can compress as well as decompress.
- `otel.http` and `otel.grpc` send traces, metrics and logs to an OpenTelemetry collector.
- `std` has `NonEmptyVec`, a vector that always holds at least one item, and `Option.cloned`, which turns an `Option<view T>` into an owned `Option<T>`.
- Property tests can run as native code.
- A running program can [load new code](targets#hot-reload).

</details>

<details class="rel">
<summary><b>0.0.25</b> · 2026-12-26 · fixes for 0.0.24</summary>

- Some loops that 0.0.24 wrongly refused with `view_escapes` compile again.
- The slowdown 0.0.24 brought to a project's first `blood check` is fixed.
- Link-time optimization can inline bounds-checked functions across modules again.

</details>

<details class="rel">
<summary><b>0.0.24</b> · 2026-12-26 · automatic upgrades</summary>

- `blood rewrite --to` makes the renames a release needs and lists the rest.
- The cache cleans itself up after 10 GiB, including stores left by deleted Git worktrees.
- The ownership checker refuses more unsafe code around borrowed values and callbacks.
- Windows programs can have an icon and version details.

</details>

<details class="rel">
<summary><b>0.0.23</b> · 2026-12-25 · caches move, editor work</summary>

- Caches live in `~/.cache/blood`, outside your project.
- `blood rewrite --pass NAME` updates older syntax, one pass at a time.
- Breakpoints work in VS Code, and Neovim gets indentation, folds and language server instructions.
- Nested loops over pairs, which 0.0.21 and 0.0.22 could compile wrongly, are fixed ([#4872](https://github.com/anomalyco/blood/issues/4872)).
- `blood lint --fix` no longer adds `@derive(Copy)` by itself.
- There are new `html` and `mcp` packages.

</details>

<details class="rel">
<summary><b>0.0.22</b> · 2026-12-24 · hardening</summary>

- `priv` fields are private to their package for reading too.
- `bsqlite` and `kv` refuse hard-linked files they'd write to, and `std.sys.Fs` can do bounded reads from an open file.
- `tls`, `quic`, `pg` and `redis` refuse IPv4 addresses written in ambiguous ways. HTTP/2 header decoding has a work limit.
- A new `lua` package runs Lua 5.1 in a sandbox.
- `blood build -o app` adds `.exe` on Windows, and constant tables can pass 262,141 elements.

</details>

<details class="rel">
<summary><b>0.0.21</b> · 2026-12-23 · Windows archive</summary>

- There's a Windows x86-64 compiler archive, built and checked with every release.
- `Mutex.with` and `try_with` take closures that fail. `with_try` is gone.
- Builds are deterministic. A warm `blood check FILE` is faster, and `--symbols` gives better debug info.
- The 0.0.20 known bugs #61, #276 and the duplicate `priv impl` are fixed.
- WASI programs can print.

</details>

<details class="rel">
<summary><b>0.0.20</b> · 2026-12-23 · patch release</summary>

0.0.20 fixed several memory-safety bugs in the ownership checker. It also stopped private traits and implementations you haven't imported from taking over method calls and `@derive` across packages or `std`.

`blood update` gets releases only from `anoma.ly/release`. Command logging to `~/.blood/calls.jsonl` stays off unless you set `BLOOD_CALLS`.

| Change | What to do |
|---|---|
| The cache format changed, and a project pinned to a version below 0.0.20 is refused. | Run `blood toolchain use 0.0.20` or later in the project. |
| `sql.sqlite.Memory`, `MemoryWith` and `Open` need `std.sys.Clock`. | Provide `std.sys.Clock.Live` next to them, or a fake one such as `std.sys.Clock.Fixed` in tests. See [SQL](sql). |
| `std.url.UrlView` is now `std.url.View`. `std.url.parse_view` returns it. | Rename the type. |
| Passing a `view Vec<T>` or `view Bytes` straight to a function that expects `[T]` is refused with a type mismatch. | Pass `v.view_of()` instead. Still true in 0.0.26 (see [Known bugs](#known-bugs)). |
| In `ui.engine`, `DisplayedDrag` and `DisplayedInput` became `DisplayedRect`, and `drag_in_list` and `input_in_list` became `rect_in_list`. | Rename, if you use the engine directly. |

The [0.0.20 release notes](https://github.com/anomalyco/blood/releases/tag/v0.0.20) listed one known issue: `wasm32` builds failed with Clang 16 to 18 on Ubuntu 24.04 ([#307](https://github.com/anomalyco/blood/issues/307)). 0.0.21 fixes it.

</details>

<details class="rel">
<summary><b>0.0.19</b> · 2026-12-22 · first public release</summary>

- The compiler and `std` are both written in Blood, and the compiler is self-hosting. It runs on macOS arm64 and on Linux x86-64 and arm64.
- `check`, `test`, `lint` and `build` are incremental: they rerun only what a change affects.
- [Typed effects](effects) arrive. A function declares what it uses with `needs` and how it fails with `fails`, and `service`, `layer` and `provide` let you swap real services for fakes.
- [Ownership](ownership) manages memory with no garbage collector and no lifetime annotations.
- [Package permissions](capabilities) arrive, and the repository has about 90 packages.
- Every archive bundles the [agent skill](agent-skill) and upgrade notes.

</details>
