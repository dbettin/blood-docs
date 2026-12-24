# BDtcg

[![CI](https://github.com/six-tech/BDtcg/actions/workflows/ci.yml/badge.svg)](https://github.com/six-tech/BDtcg/actions/workflows/ci.yml)
[![Docs](https://github.com/six-tech/BDtcg/actions/workflows/docs.yml/badge.svg)](https://github.com/six-tech/BDtcg/actions/workflows/docs.yml)
![Blood 0.0.19](https://img.shields.io/badge/blood-0.0.19-blue)
![DTCG 2025.10](https://img.shields.io/badge/DTCG-2025.10-informational)
![Zero unsafe](https://img.shields.io/badge/unsafe-0%20in%20.blood-brightgreen)

**Documentation:** https://six-tech.github.io/BDtcg/

A Blood runtime for [Design Tokens Community Group](https://www.designtokens.org/) (DTCG)
**2025.10** documents — a full port of [`dXn.Dtcg`](https://github.com/dXnSix/dXn.Dtcg) v1.4.0
(`0dcd71f5`) with **zero `unsafe`** in `.blood`. It reads design-token files and resolver
documents, applies themes and other modifiers, resolves aliases and JSON Pointers, checks every
value against its DTCG type, projects the result into Blood structs, and optionally evaluates
sandboxed JavaScript/TypeScript computed tokens via the sibling reusable
[`BJs`](https://github.com/six-tech/BJs) workspace.

Design systems ship their tokens as JSON: a palette, semantic aliases on top of it, and light,
dark, brand, or density variants. At run time an application needs one thing from all of that: the
effective value of each token for the variant the user picked. `bdtcg` computes it. The core
package is strictly pure (`caps: []`) and performs no I/O of its own: it tells you which documents
it needs (`Resolution.Missing`), and you load them from disk, over HTTP, from an asset bundle, or
from memory.

## Features

| Feature | Details |
| --- | --- |
| **DTCG 2025.10 token format** | Nested groups, `$type` inheritance, `$root` tokens, group extension with `$extends`, and `$description`, `$deprecated`, and `$extensions` metadata on every resolved token and group. Passes **250/250** official DTCG 2025.10 fixtures (220 format + 30 resolver, `KNOWN_GAPS = []`). |
| **Aliases and references** | `{curly.brace}` aliases at every position the format allows, with type checks, and JSON Pointer `$ref` references at any depth, with cycle detection. |
| **Resolver documents** | Sets, modifiers with named contexts and defaults, `resolutionOrder`, inline and nested resolvers, file fragments, and source references with shallow overrides. Active sources merge into one document before expansion; inputs match case-insensitively. |
| **Strict values & 14-space Color 4** | Validates all 13 DTCG types after alias resolution. `color` implements conversions, gamut checks/clamping, WCAG contrast, mixing, lighten/darken, and hex I/O across all 14 CSS Color 4 spaces (`1e-12` / `1e-9` / `1e-5` / `1e-3`). Value extensions (`dxn.dtcg.blur`, typography dimension `lineHeight`, `dxn.dtcg.string`, `dxn.dtcg.boolean`) are opt-in. |
| **Typed values** | Models every value (`Color`, `Dimension`, `Typography`, `Shadow`, and the rest) in `TypedValue`; `ResolvedToken.typed(extensions)` converts any resolved token into it. |
| **Lazy loading without I/O** | `resolve` returns `Resolution.Ready(tokens)` or `Resolution.Missing(requests)`. Only documents for active contexts are requested. |
| **Typed projection & 2-stage codegen** | Implement `DtcgTokens`, `DtcgComponentTokens`, and `FromDtcgValue` by hand, or run `bdtcg_gen` over `blood --json map` output + `/// @dtcg(...)` / `/// @expression_module(...)` tags to emit `*_gen.blood` + `.d.ts` and enforce all **27** upstream compile-fail rules (all **48** reserved JS export words). |
| **Export & incremental updates** | `ResolvedTokens.to_document` exports a plain DTCG document (**93/93** positive format fixtures). `replace_json_and_resolve_affected` re-resolves only changed tokens and dependents with full rollback on error. Every resolved set carries a canonical sorted-key SHA-256 `fingerprint()`. |
| **Editor tooling** | Inspect authored sources and origins, preview unsaved sources without mutating the catalog, and list every document reference for safe file moves. |
| **Computed tokens (`bdtcg_expressions`)** | Opt-in companion package evaluating JS/TS in `$extensions["dxn.dtcg.expressions"]` while keeping `$value` as a valid DTCG snapshot. Built strictly against `BJs`'s pure `bjs.JsEngine` and `bjs.TsCompiler` services (zero VM types leaked in `bdtcg_expressions/src/`), defaulting to `bquickjs.QuickJs` (QuickJS-NG `v0.18.0`) + `boxc.TsCompiler.Oxc` (OXC `0.153.0`) so a future `bibex` backend drops in cleanly. |
| **Bounded on untrusted input** | Configurable `RuntimeLimits` (`max_documents = 256`, `max_reference_depth = 64`, `max_alias_depth = 64`, `max_value_nodes = 4_000_000`, `max_tokens = 100_000`, `max_selections = 1_024`), fixed `MAX_PATH_DEPTH = 128` and `MAX_VALUE_DEPTH = 128`, portable `ResourceId` validation, and `LocalReferencePolicy`. |

## Platform support

`bdtcg` and `bdtcg_gen` are pure Blood (`0` C code, `0` `unsafe`). `bdtcg_expressions` integrates
with [`BJs`](https://github.com/six-tech/BJs), which compiles QuickJS-NG via Clang `c_sources`
(zero CMake) and links the `boxc_native` Rust `cdylib` (OXC `0.153.0`).

| Platform | Status |
| --- | --- |
| Linux x86_64 (`ubuntu-24.04`) | Tested in CI: `check`, `lint` (`0` findings), release tests (`bdtcg`, `bdtcg_gen`, `bdtcg_expressions`) |
| macOS arm64 (`macos-15`) | Tested in CI: `check`, `lint` (`0` findings), release tests (`bdtcg`, `bdtcg_gen`, `bdtcg_expressions`) |
| Windows x86_64 | Verified locally with Clang 21 + MSVC (`boxc\native\target\release` required on runtime `PATH`) |

- **Blood:** `0.0.19` (`caps: []` on `bdtcg`, `test_caps: [.Fs, .Env, .Stdio, .Clock]`).
- **Companion tools for `bdtcg_expressions`:** Clang 16+, Rust stable (to build
  `BJs/boxc/native`), and sibling `../BJs` checkout.

## Workspace setup

Blood `0.0.19` groups cross-repository `.Path` dependencies under a shared ancestor
`workspace.blood`. Place `BDtcg` and `BJs` side by side and create `workspace.blood` in their
parent directory:

```blood
Workspace {
    members: [
        "BJs/bjs"
        "BJs/bquickjs"
        "BJs/boxc"
        "BDtcg/bdtcg"
        "BDtcg/bdtcg_expressions"
        "BDtcg/bdtcg_gen"
    ]
}
```

Fetch the prebuilt SHA-256-verified `BJs` native libraries (`boxc_native` + `bquickjs_shim`, **zero Rust required**) when running `bdtcg_expressions` — or build from source if developing `boxc`:

```sh
./BJs/scripts/fetch-native.sh v0.1.1          # Linux / macOS (Windows: .\BJs\scripts\fetch-native.ps1 -Tag v0.1.1)
# Or build from source: cargo build --release --manifest-path BJs/boxc/native/Cargo.toml
```

On Windows, prepend `BJs\boxc\native\target\release` to `PATH` before running tests; on Linux use
`LD_LIBRARY_PATH`, and on macOS use `DYLD_LIBRARY_PATH`.

*(Mobile & Web: `bdtcg` and `bdtcg_gen` are 100% pure Blood for desktop, iOS `staticlib`, Android, and `wasm32-unknown-unknown`. `BJs` releases also ship iOS `.a` staticlibs and Android NDK `.so` libraries; on Web, swap in a thin `bjs_web` host-import layer over the browser's native JS engine — see [Architecture and verification](docs/content/docs/architecture.md).)*

## Examples

### Resolve a token document

```blood
let runtime = bdtcg.DtcgRuntime.from_json(
    "tokens.json",
    r#"{
      "color": {
        "$type": "color",
        "brand": { "$value": { "colorSpace": "srgb", "components": [0.2, 0.4, 0.9] } },
        "action": { "$value": "{color.brand}" }
      },
      "spacing": {
        "$type": "dimension",
        "md": { "$value": { "value": 16, "unit": "px" } }
      }
    }"#,
)?

provide { bdtcg.ExprHook.Disabled } {
    let .Ready(tokens) = runtime.resolve([])? else {
        assert false
        return ()
    }
    let .Some(action) = tokens.get_view("color.action") else {
        assert false
        return ()
    }
    assert action.token_type == .Some("color")
}
```

### Switch themes with a resolver

```blood
let resolver_json = r##"{
  "version": "2025.10",
  "sets": {
    "base": { "sources": [{ "$ref": "base.tokens.json" }] }
  },
  "modifiers": {
    "theme": {
      "default": "light",
      "contexts": {
        "light": [],
        "dark": [{ "$ref": "dark.tokens.json" }]
      }
    }
  },
  "resolutionOrder": [{ "$ref": "#/sets/base" }, { "$ref": "#/modifiers/theme" }]
}"##

let runtime = bdtcg.DtcgRuntime.from_json("theme.resolver.json", resolver_json)?
runtime.provide_json_batch([
    ("base.tokens.json", base_json),
    ("dark.tokens.json", dark_json),
])?

provide { bdtcg.ExprHook.Disabled } {
    let .Ready(light) = runtime.resolve([])? else { return () }
    let .Ready(dark) = runtime.resolve([("theme", "dark")])? else { return () }
    assert light.fingerprint() != dark.fingerprint()
    // Inputs match case-insensitively.
    let .Ready(_also_dark) = runtime.resolve([("Theme", "Dark")])? else { return () }
}
```

### Read typed values and compute color contrast

```blood
let options = bdtcg.RuntimeOptions.default().with_extensions(bdtcg.ValueExtensions.all())
let runtime = bdtcg.DtcgRuntime.from_json_with_options(
    "tokens.json",
    r#"{ "gutter": { "$type": "dimension", "$value": { "value": 1.5, "unit": "rem" } } }"#,
    options,
)?

provide { bdtcg.ExprHook.Disabled } {
    let .Ready(tokens) = runtime.resolve([])? else { return () }
    let .Some(tok) = tokens.get_view("gutter") else { return () }
    let .Dimension { value: gutter } = tok.typed(runtime.options().extensions)? else {
        return ()
    }
    assert gutter.to_px(16.0) == 24.0
}
```

### Evaluate computed tokens with `bdtcg_expressions`

```blood
let expr_opts = bdtcg_expressions.ExpressionOptions.default()
provide { bquickjs.QuickJs, boxc.TsCompiler.Oxc, bdtcg_expressions.NativeCallHook.None } {
    let .Ready(tokens) = bdtcg_expressions.resolve_with_expressions(runtime, [], expr_opts)? else {
        return ()
    }
    // `$value` stays intact as `tok.snapshot`, while `tok.value` holds the computed result.
}
```

## How it works

```text
JSON strings ──provide──► DocumentCatalog (ResourceId -> document text / module)
                               │
                               ▼
         discovery: resolutionOrder + selected contexts ──► Resolution.Missing(requests)
                               │                                      │
                               │              load requested docs, provide, resolve again
                               ▼
         flatten: one merged structure; groups merge, later tokens replace whole
                               │
                               ▼
         aliases & pointers -> effective $type -> strict validation (-> ExprHook)
                               │
                               ▼
         ResolvedTokens (SHA-256 fingerprint) ──► TypedValue, DtcgTokens, to_document
```

## Workspace Packages

| Package | Path | Capabilities | Role |
| --- | --- | --- | --- |
| `bdtcg` | `bdtcg/` | `caps: []` | Pure DTCG 2025.10 catalog, flatten, resolver, 14-space Color 4 math, typed values, projection traits, diagnostics, `ExprHook` seam |
| `bdtcg_expressions` | `bdtcg_expressions/` | `caps: []` | JS/TS token expressions (`dxn.dtcg`, `dxn.dtcg/color`, ES modules, native modules, `.d.ts` renderer, standalone evaluator) over `needs { bjs.JsEngine, bjs.TsCompiler }` |
| `bdtcg_gen` | `bdtcg_gen/` | `[.Fs, .Env, .Process, .Stdio]` | Two-stage CLI codegen (`blood --json map`) emitting `*_gen.blood` + `.d.ts` and enforcing all 27 upstream compile-fail rules |

## Documentation

Browse the full documentation site at **https://six-tech.github.io/BDtcg/** or read the source
chapters under [`docs/content/docs/`](docs/content/docs/):

1. [Getting started](docs/content/docs/getting-started.md) — workspace setup and first resolution
2. [Token documents](docs/content/docs/token-documents.md) — groups, `$type`, `$root`, `$extends`, export
3. [Aliases and references](docs/content/docs/aliases-and-references.md) — curly aliases and JSON Pointers
4. [Value types](docs/content/docs/value-types.md) — 13 DTCG types, opt-in extensions, 14-space Color 4
5. [Resolvers and modifiers](docs/content/docs/resolvers-and-modifiers.md) — sets, contexts, `resolutionOrder`
6. [Document loading](docs/content/docs/document-loading.md) — catalog, `ResourceId`, lazy loading
7. [Typed projection](docs/content/docs/typed-projection.md) — `DtcgTokens`, `FromDtcgValue`, `TypeRegistry`
8. [Incremental resolution](docs/content/docs/incremental-resolution.md) — fingerprints and rollback
9. [Source inspection](docs/content/docs/source-inspection.md) — origins, references, previews
10. [Codegen (`bdtcg_gen`)](docs/content/docs/codegen.md) — 2-stage CLI and 27 validation rules
11. [Errors, limits, and diagnostics](docs/content/docs/errors-limits-and-diagnostics.md)
12. [DTCG 2025.10 conformance](docs/content/docs/conformance.md) — 250/250 corpus and non-goals
13. [Expressions](docs/content/docs/expressions.md) — sandboxed JS/TS via `BJs`
14. [Architecture and verification](docs/content/docs/architecture.md)

## Value extensions

Validation is strict DTCG 2025.10 by default. Four extensions are opt-in via `ValueExtensions`:
`dxn.dtcg.blur` (layer and background blur effects), typography `lineHeight` as a dimension,
`dxn.dtcg.string`, and `dxn.dtcg.boolean`. Enable them with
`RuntimeOptions.default().with_extensions(ValueExtensions.all())`.

## Expressions

With `bdtcg_expressions`, a token can keep its valid DTCG snapshot in `$value` while computing a
derived value via `$extensions["dxn.dtcg.expressions"]`:

```json
{
  "space": {
    "$type": "dimension",
    "base": { "$value": { "value": 4, "unit": "px" } },
    "large": {
      "$value": { "value": 16, "unit": "px" },
      "$extensions": {
        "dxn.dtcg.expressions": {
          "inputs": { "base": "{space.base}" },
          "js": "({ ...base, value: base.value * 4 })"
        }
      }
    }
  }
}
```

Expressions run in a hardened sandbox (no clock, no randomness, frozen built-ins, deterministic
step, memory, and stack limits), import ES modules through the same request/provide protocol, call
host native modules via `NativeModule` / `NativeCallHook`, and use the built-in `dxn.dtcg` and
`dxn.dtcg/color` modules.

## Development

Run from the ancestor directory containing `workspace.blood`, `BDtcg/`, and `BJs/`:

```sh
cargo build --release --manifest-path BJs/boxc/native/Cargo.toml
blood check BDtcg/bdtcg BDtcg/bdtcg_gen BDtcg/bdtcg_expressions
blood lint BDtcg/bdtcg BDtcg/bdtcg_gen BDtcg/bdtcg_expressions
blood test --release --all-reaching BDtcg/bdtcg
blood test --release --all-reaching BDtcg/bdtcg_gen
blood test --release --all-reaching BDtcg/bdtcg_expressions
```

Docs site:

```sh
cd docs
pnpm install
pnpm build
pnpm check:links
```

## License

Port of `dXn.Dtcg` v1.4.0 (dual-licensed MIT OR Apache-2.0 upstream).
