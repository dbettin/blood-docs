# blud — a Blood language server written in Blood

`blud` is a standalone [Language Server Protocol](https://microsoft.github.io/language-server-protocol/)
server for [Blood](https://blood-lang.org), implemented in Blood. It speaks LSP over stdio and
ships clients for **VS Code**, **Zed**, and **Neovim**.

The server is a single optimized native binary (about 600 KiB on macOS arm64) with no runtime
dependencies. It parses a workspace once, keeps closed files as lightweight summaries, and
reloads full token analysis lazily, so ordinary requests stay well under a millisecond.

## Features

| Area | What works |
| --- | --- |
| Diagnostics | Unclosed/unmatched delimiters, unterminated or invalid strings/chars, duplicate top-level declarations; versioned `publishDiagnostics` and clear-on-close |
| Completion | Members after `.` (fields, variants, methods, inferred local/parameter types), locals and parameters in scope, current-file and public workspace declarations, keywords, `@attributes`, builtin/prelude types |
| Hover | Function/method/struct/enum/trait/type/const/test signatures, doc comments, field/local/parameter types, keyword and builtin docs |
| Navigation | Go to definition (locals, declarations, fields, variants, methods, cross-file and namespace-qualified calls), references, document highlights |
| Refactoring | `prepareRename` and cross-file rename via `WorkspaceEdit`; invalid identifiers and keywords are rejected |
| Symbols | Hierarchical document symbols (types with fields/variants/members) and fuzzy workspace symbols |
| Editing aid | Signature help with active-parameter tracking, folding ranges (blocks and comment runs) |
| Semantic tokens | Full-document tokens with a stable legend (UTF-16 lengths, declaration/documentation modifiers) |

Blood syntax handled by the tolerant lexer/parser includes namespaces, attributes, visibility
and modifiers, functions/methods/generics, structs, enums, traits, impls, services, layers, type
aliases, constants, tests, doc comments, normal/interpolated/raw/block strings, chars, numbers,
nested delimiters, and local scope bindings (`let`, `for`, `loop`, parameters, patterns).

## Build

Requires a Blood toolchain with `blood` on `PATH` (tested with Blood `0.0.19`).

```sh
blood build --release -o blud
./blud --version
```

Put the binary on `PATH` (for example `install -m 755 blud ~/.local/bin/blud`) or point your
editor at its absolute path. `blud --stdio` is the LSP entry point.

## Editor setup

### VS Code / Cursor / VSCodium

`editors/vscode/` is a dependency-free extension: TextMate grammar, language configuration, and
an in-extension LSP client.

```sh
cd editors/vscode
npx @vscode/vsce package --no-dependencies
code --install-extension blud-blood-0.1.0.vsix
```

Set `blud.path` if `blud` is not on `PATH`. The command **Blood: Restart Language Server** is
available after a rebuild. A packaged VSIX is not committed; build it with the command above.

### Zed

`editors/zed/` is a Zed extension (`zed_extension_api 0.7.0`) with the Blood tree-sitter grammar
and queries. It launches `blud --stdio` from `PATH`, or from `lsp.blud.binary.path` in Zed
settings:

```json
{
  "lsp": {
    "blud": { "binary": { "path": "/absolute/path/to/blud", "arguments": ["--stdio"] } }
  }
}
```

For local development run **zed: install dev extension** and select `editors/zed/`; `cargo check`
in that directory verifies the extension crate.

### Neovim (0.10+)

Add `editors/nvim` to `runtimepath`; it auto-registers filetype detection and starts `blud` for
Blood buffers (no auto-setup needed if `blud` is on `PATH`). With `lazy.nvim`:

```lua
{
  dir = "/path/to/blud/editors/nvim",
  name = "blud",
  config = function()
    -- optional: require("blud").setup({ cmd = { "/path/to/blud", "--stdio" } })
  end,
}
```

Or manually: `vim.opt.runtimepath:append("/path/to/blud/editors/nvim")`. Use `:BludRestart` after
rebuilding the binary. See `editors/nvim/README.md` for details.

## Architecture

All server code is Blood (`src/*.blood`); only the editor clients use JS/Lua/Rust.

| File | Responsibility |
| --- | --- |
| `src/main.blood` | CLI flags, bounded stdio loop, frame output |
| `src/transport.blood` | Incremental `Content-Length` frame reader/writer with size caps; framing tests in `transport_tests.blood` |
| `src/protocol.blood` | LSP parameter structs, constants, JSON-RPC raw envelope, semantic-token legend indices |
| `src/lexer.blood` | Tolerant Blood lexer with diagnostics (no panics on malformed input) |
| `src/parser.blood` | Tolerant top-level/member parser, scopes, locals, delimiter matching |
| `src/model.blood` | `DocIndex`, `Decl`, `Member`, `Local`, `Target`, symbol/completion/semantic kind mapping |
| `src/store.blood` | Workspace state: file summaries, lazy full indexing, incremental changes, disk reload, workspace scan (2,000-file / 1 MiB-per-file caps) |
| `src/resolve.blood` | Lexical resolution: locals → file declarations → workspace declarations → dotted/member chains and receiver type inference |
| `src/features.blood` | Hover, definition, references, highlights, rename, symbols, completion, workspace symbols |
| `src/tokens.blood` | Diagnostics JSON, semantic tokens, folding ranges, signature help |
| `src/server.blood` | Server state and JSON-RPC request/notification dispatch |
| `src/*_tests.blood` | Unit and in-memory workspace tests (13 tests) |
| `tests/lsp_e2e.py` | Stdio conformance client with assertions against a real binary |
| `bench/bench_lsp.py` | Repeatable workspace generator + latency benchmark |
| `editors/{vscode,zed,nvim}/` | Editor integrations |

### Design choices

- **Tolerant, single-pass analysis.** One lexer feeds parsing, diagnostics, folding, semantic
  tokens, and the index. Edits reparse only the changed document; other files stay untouched.
- **Open = full, closed = summary.** Closed workspace files retain declarations, members, text,
  and line starts (needed for cross-file targets) but drop tokens/matches/locals/diagnostics.
  References and rename temporarily load tokens for one closed file at a time, then unload them.
  Full tokens are reloaded on demand when a request touches a closed file.
- **No false-positive type errors.** Diagnostics stay syntactic/structural; semantic and
  ownership checking remains the compiler's job (run `blood check`).
- **UTF-16 positions end to end.** All ranges and semantic-token lengths are converted through a
  line-start index with correct handling of non-BMP characters.
- **Small dependency footprint.** The Blood `jsonrpc` package is used for the JSON-RPC wire types;
  the client-side VS Code extension has no npm runtime dependencies.

## Testing

```sh
blood check
blood test
blood lint
blood build --release -o blud
python3 tests/lsp_e2e.py --bin ./blud
node editors/vscode/test/client.smoke.js "$PWD/blud" "$PWD/tests/fixtures"
(cd editors/zed && cargo check)
PATH="$PWD:$PATH" nvim --headless -u NONE \
  --cmd "set rtp+=$PWD/editors/nvim" \
  -c "lua vim.cmd('filetype plugin indent on'); vim.cmd('runtime! plugin/blud.lua'); vim.cmd('edit tests/fixtures/a.blood'); print(#vim.lsp.get_clients({name='blud'}))" -c "qa!"
```

The VS Code smoke test stages the `.fixture` files from `tests/fixtures/` into a temp folder and
runs the real extension client against a real server. See `docs/BENCHMARKS.md` for measured
latency and memory numbers, including `python3 bench/bench_own.py` (indexes this repository:
2.3 ms cold scan, 0 diagnostics across its own source files, ~0.35 ms edits, ~4.3 ms semantic
tokens on the 1,681-line parser file) and `./profile.sh` (parser profile: ~2.7× faster after the
keyword-lexing and allocation optimizations).

## Known limits

- Analysis is lexical/syntactic, not the full Blood type/ownership checker; use `blood check` for
  semantic errors. `@derive` code generation and macro expansion are not modelled.
- No formatting, code actions, completion resolve, workspace/diagnostic pull, or request
  cancellation: requests are handled synchronously in arrival order.
- Workspace scanning indexes at most **2,000 `.blood` files** up to **1 MiB** each and skips
  hidden folders plus `target`, `node_modules`, `build`, `out`, `dist`. Other files still load
  on demand when opened or referenced, but workspace symbols/rename only see indexed files.
- Resolution is name-based with simple receiver type inference. Same-named types in different
  packages, generic substitution, trait-object dispatch, closures stored in collections, and
  standard-library/fetched-package declarations are not fully resolved; references/rename match
  by resolved target and can miss ambiguous lookups.
- Editor integrations target stdout LSP over stdio on macOS/Linux. The server uses
  `std.sys.Stdio`/`std.sys.Fs`/`std.sys.Env`; Windows support follows Blood's experimental status.
- TextMate grammar and Zed queries are copied from Blood's MIT-licensed `editors/` assets; see
  `editors/vscode/LICENSE`.
