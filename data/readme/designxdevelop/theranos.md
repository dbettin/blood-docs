# Theranos

Run your tests on a single drop of [Blood](https://blood-lang.org/).

Theranos is an unofficial test runner for Blood and a way to test code across languages. Run pytest, Vitest and Cargo together, check a single C++ file, or compare a Rust port with its Python reference. When the two disagree, Theranos can shrink the input and give you a regression test to keep.

[Interactive guide](https://designxdevelop.com/tools/theranos/) · [Native Blood tests](#native-blood-tests) · [Differential testing](#shrink-a-disagreement) · [Compatibility checks](#compatibility-checks) · [40 runners](https://designxdevelop.com/tools/theranos/#runners) · [Releases](https://github.com/designxdevelop/theranos/releases) · [Sample report](https://github.com/designxdevelop/theranos/releases/latest/download/sample-report.html)

## Install

macOS 15+ on Apple silicon, or Linux with glibc 2.34+ on x86-64 or ARM64.

```sh
curl -fsSL https://github.com/designxdevelop/theranos/releases/latest/download/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"
theranos --version
theranos -- printf 'one drop\n'
```

The [installer](install.sh) checks the archive against the release’s `SHA256SUMS.txt`, verifies the executable and installs it in `~/.local/bin`. Set `THERANOS_INSTALL_DIR` to change the destination. No `sudo` required. You can also download an archive and extract `theranos` yourself.

Bring the runtimes, compilers and application dependencies your tests use. You only need Blood to build Theranos or run Blood code.

## Find the missing cent

With Python 3, Node.js and Ruby on your path:

```sh
theranos --html report.html demo
```

```text
  PASS    B+  Ledger · cents / The missing cent / Python
  FAIL    B+  Ledger · cents / The missing cent / JavaScript
          stdout differs on line 1
          - expected "9007199254740993"
          + received "9007199254740992"
  PASS    B+  Ledger · cents / The missing cent / Ruby

  11 passed · 1 failed
  A cent went missing. The board has been notified.
```

The demo exits **1** on purpose. JavaScript’s `Number` rounds `2⁵³ + 1` down. [Switch to BigInt in the browser](https://designxdevelop.com/tools/theranos/#demo) or run the corrected [ledger](theranos.json) with `theranos` from this repository.

## Native Blood tests

Run `theranos blood` beside `package.blood` with [Blood 0.0.21](https://github.com/anomalyco/blood/releases/tag/v0.0.21) installed. Blood handles compilation, engine selection, caching, fuzzing and shrinking. Theranos turns the compiler’s JSON into individual test results, including cached verdicts, case counts and replay commands.

Try the [eight blood types](#blood-types) and a deliberately broken [property test](examples/overflow/blood/src/batch_tests.blood) in this repository:

```sh
git clone https://github.com/designxdevelop/theranos.git
cd theranos
theranos examples/blood
theranos --type B- examples/blood
theranos -k "blank balance" examples/blood
cd examples/overflow/blood
theranos --json-file failed.json blood --engine vm --seed 0
```

```text
  FAIL    B+  batch / batch size survives storage  vm · seed 0 · reduced in 19 probes · draws [310] → [256]
          src/batch_tests.blood:5
          assertion_failed: 54 != 310
          Replay: blood test --replay 'bt1_38_batch.[B+] batch size survives storage_0_256' --engine vm
```

Storing 310 in one byte loses 256. Blood found a smaller failure: store 256 and get zero. Replay that exact input, change `count & 255` to `count` in `src/batch_tests.blood`, then replay again. The second run should pass.

```sh
theranos blood --replay 'bt1_38_batch.[B+] batch size survives storage_0_256' --engine vm
theranos --rerun-failed failed.json blood
theranos blood --seeds 0:100
theranos blood --fuzz 200
```

`--rerun-failed` selects the exact qualified test names from the report and runs the current code. It reruns the property with the options you supply. `--repeat` bypasses Blood’s verdict cache. Use `theranos blood -k TEXT` to pass a filter directly to Blood, especially in a repository with several suites.

Each Blood test gets its own terminal row and JUnit case. A seed sweep counts as one test with multiple cases. JSON exposes `check.blood_test` and `attempts[].blood`, including the original and reduced replay tokens. `planned` counts the commands in the plan and `total` counts the resulting rows. Sharding happens before Blood discovers individual tests. Explicit output formats, queries like `--list`, panel targets and stream assertions keep the process output as a single check.

## Run a project

```sh
theranos list               # inspect the plan, including working directories
theranos doctor             # check the executables without running tests
theranos                    # run the plan
theranos -j 4 -v ./services # run up to four checks at once and show their output
theranos --watch ./web      # rerun on source changes
```

Theranos reads `theranos.json` in the selected directory. Without one it looks for package files, framework configuration and test filenames. A detected project owns its language in that subtree. Hidden directories, symlinks, vendored dependencies and common build directories are skipped. For a nested workspace, preview the plan and add any missing packages explicitly.

`theranos init` saves the discovered commands. In an empty directory it writes a passing eight-check Python and Node.js example. It refuses to replace an existing manifest.

**Only run code you trust.** Test programs inherit your environment and can read or change your files. `list` and `doctor` never run project code. `doctor` checks executables, so an available interpreter can still lack a required module.

### Replace an existing test command

| What you need | Command |
| --- | --- |
| Keep the installed runner’s live terminal, signals and exit status | `theranos exec vitest run --no-isolate` |
| Use the installed runner and capture a report | `theranos --native --html report.html vitest run --no-isolate` |
| Run compatible tests without Vitest | `theranos --builtin vitest run --no-isolate` |
| Prefer installed Vitest and fall back when it’s missing | `theranos vitest run --no-isolate` |
| Capture a custom package script and its hooks | `theranos -- npm test` |

`exec` replaces the current process. It looks for known project executables first, then searches `PATH`. It adds no flags, timeouts, compatibility code or reporting. Put `exec` first. This also works for commands outside the catalog.

Regular runs capture output. Except for [native Blood tests](#native-blood-tests), each framework invocation counts as **one check**, even if it runs hundreds of tests. Direct calls display the captured output. Use `-v` to see passing output in a project run. Keep the framework’s own reporter enabled for individual JUnit cases.

To try a migration, run your original command and the built-in version against the same checkout. Compare test counts and skips, break an assertion and check both commands catch it. Restore the assertion before switching CI. On a copy of the Design X Develop site, the built-in runner passed 366 tests across 26 unchanged files with Vitest removed. Breaking the trailing-slash validator produced the same single failure in both runners.

For example, if that comparison works for your project, you can use `"test": "theranos vitest run --no-isolate"` in `package.json`. Install Theranos on each machine that runs it. Avoid calling `npm test` from inside its own `test` script.

### Compatibility checks

[CI](https://github.com/designxdevelop/theranos/actions/workflows/verify.yml) compares the packaged Linux x86-64 executable with Mocha and pytest on three upstream suites. The [comparison script](tests/upstream.py) checks the source archives by SHA-256 and runs the bundled engines without Mocha or pytest. It compares all 27,272 test names and outcomes, including pytest parameter IDs. Then it breaks one assertion in each temporary checkout, checks that both runners point to the same line and restores the files for a final comparison.

| Upstream suite | Native runner | Passing on Linux, both engines | Deliberate failure, both engines |
| --- | --- | ---: | --- |
| [d3-format 3.1.0](https://github.com/d3/d3-format/tree/v3.1.0/test) | Mocha 9.2.2 | 154 | `test/format-test.js:9` |
| [d3-color 3.1.0](https://github.com/d3/d3-color/tree/v3.1.0/test) | Mocha 9.2.2 | 170 | `test/rgb-test.js:18` |
| [packaging 25.0](https://github.com/pypa/packaging/tree/25.0/tests) | pytest 9.2.0 | 26,948 | `tests/test_utils.py:43` |

The comparison covers D3’s `test/**/*-test.js` glob and the full `packaging` tests directory. D3’s separate lint step is outside the comparison. Both Python runs use `packaging` from the checkout and its `pretend` test dependency. The results apply to these versions and tests. Check your own suite before switching.

### Call a framework or run files directly

```sh
theranos pytest -q -k refund
theranos cargo test --workspace
theranos go ./...
theranos swift --filter LedgerTests
theranos -f vitest ./web -- --coverage
theranos -- ./scripts/integration.sh
```

Place Theranos options **before** the runner ID. Adapters supply the usual test subcommand, so `theranos cargo` runs `cargo test`. Use `-f ID DIRECTORY -- ARGS…` to set the working directory. `-- COMMAND` takes an argument vector without an implicit shell.

From a clone of this repository:

```sh
theranos -v examples/standalone/test_ledger.py \
  examples/standalone/ledger.test.ts examples/standalone/ledger_test.cpp
theranos examples/standalone/ledger_test.rs examples/standalone/LedgerTests.swift
theranos --builtin examples/standalone
```

The [standalone examples](examples/standalone) cover ten files. Pick the ones you have toolchains for.

## What runs without a framework?

Theranos prefers installed tools, including `node_modules/.bin`, `.venv/bin/python`, Bundler, Composer and Gradle/Maven wrappers. A simple `package.json` test script like `vitest run --no-isolate` can use the built-in runner. Custom shell scripts and pre/post hooks run through the package manager.

- **`--builtin`** selects embedded compatibility where available. Other adapters still use their own tools.
- **`--native`** requires the native toolchain and disables compatibility. Use it for framework configuration, coverage, plugins, snapshots, browser automation and project-specific transforms.
- **`--fetch`** lets npm or uv run a pinned package when an eligible framework is missing. It can download code. Run `theranos --json frameworks` to see every pin. Project dependencies, browser binaries and compilers are separate.

Choose at most one mode. Theranos never downloads a missing framework by default. Your own build tools and test scripts can still access the network.

| Built-in support | Scope |
| --- | --- |
| Jest, Vitest, Mocha, Bun test | Node 22.18+ or 24+. Suites, hooks, async tests, table cases, name filters, quoted Mocha globs, common matchers, assertion counts, function mocks, global stubs and method spies. TypeScript uses Node’s type stripping. |
| pytest-style tests | Python 3.9+. Assertions, async tests, function-scoped fixtures, function and method hooks, `tmp_path`, `monkeypatch`, `capsys`, `parametrize`, `pytest.param`, selection by parameter ID, `raises`, `approx`, skips, `xfail`, `-k`, `-q` and basic unittest cases. |
| C and C++ | A C11 or C++17 compiler. Standalone builds get `theranos.h` and common GoogleTest, Catch2 and doctest macros. |

The compatibility code is a subset. The JS runner shares one process across files and uses Node module resolution with support for relative extensionless imports. It doesn’t load framework config, Vite plugins or `.env` files. Use native tools for JSX, module mocking and per-file isolation. Python plugins, `conftest.py`, project-level pytest settings and broader fixture scopes need pytest. Keep framework packages if you rely on their TypeScript declarations. For real C++ libraries, pass compiler/linker flags to `theranos --native cpp …` or use CTest.

The bundled JS, Python and C/C++ test harnesses check that the suite finished. A test calling `exit(0)` partway through a run is an error. Standalone programs with their own `main` still follow the exit and output rules you specify. In bundled Python, `xfail` applies to the test body. Broken fixtures, setup and teardown still fail the run.

### All 40 runner IDs

| Group | IDs |
| --- | --- |
| JavaScript and TypeScript | `node` `bun` `deno` `vitest` `jest` `mocha` `ava` `jasmine` `playwright` `cypress` |
| Python | `pytest` `unittest` `nose2` `django` |
| Native projects and files | `blood` `go` `cargo` `rust` `c` `cpp` `ctest` `swift` `swift-file` `zig` |
| Compiled programs | `blood-bin` `go-bin` `rust-bin` `swift-bin` |
| Ruby, PHP and shell | `rspec` `minitest` `phpunit` `pest` `shell` |
| JVM, .NET, Elixir, Dart | `maven` `gradle` `sbt` `dotnet` `mix` `dart` `flutter` |

`theranos frameworks` shows the underlying commands. `rust` builds a test harness with `rustc --test`. Swift Testing and XCTest files run in a temporary SwiftPM package. Use Cargo or SwiftPM for tests that depend on your package.

## Give several programs the same sample

A panel runs every sample against every target. This complete `theranos.json` checks that Python and Node agree on the byte length of a single drop:

```json
{
  "$schema": "https://raw.githubusercontent.com/designxdevelop/theranos/v0.1.1/theranos.schema.json",
  "panels": [{
    "name": "Count bytes",
    "reference": "Python",
    "targets": [
      { "name": "Python", "run": ["python3", "-c", "import sys; print(len(sys.stdin.buffer.read()))"] },
      { "name": "Node", "run": ["node", "-e", "console.log(require('node:fs').readFileSync(0).length)"] }
    ],
    "samples": [
      { "name": "One drop", "stdin": "🩸", "stdout": "4" },
      { "name": "Two drops", "stdin": "🩸🩸" }
    ]
  }]
}
```

Run `theranos -v`. The first sample checks a known answer. The second compares Node’s stdout with Python’s. If the reference fails, otherwise successful comparisons are marked `blocked`.

For arbitrary bytes, use the [streams example](examples/streams/theranos.json) without inline `stdin`:

```sh
printf '🩸' | theranos --input - -v examples/streams
theranos --input README.md --repeat 3 examples/streams
```

Theranos reads up to 16 MiB once and replays it from the beginning for every process and repetition. Use `stdin` or `--input`, never both. Output comparisons use UTF-8 text, normalize CRLF to LF and remove one trailing newline. Invalid UTF-8 is replaced in captured text. Use `exec` for raw output streams.

### Compare a port with its reference

The [nine-language ledger](examples/ledger/theranos.json) runs five cases in Python, JavaScript, Ruby, Blood, C, C++, Go, Rust and Swift. That’s 45 checks, including two rejection cases.

```sh
theranos -k Rust examples/ledger
theranos doctor examples/ledger
theranos -j 4 --html ledger.html examples/ledger
theranos rust-bin examples/ledger/sum.rs -- 125 -25
```

Use `c`, `cpp`, `go-bin`, `rust-bin`, `swift-bin` or `blood-bin` to build a program. Supply source files and compiler flags before `--`, then program arguments after it. For `blood-bin`, set `cwd` to the Blood package. Identical builds are shared within a run. Each sample starts a fresh process.

## Shrink a disagreement

The [overflow panel](examples/overflow/theranos.json) compares two ways to store a batch size. Python keeps the whole integer. JavaScript puts it in a `Uint8Array`. A batch of 12 passes. Try generating more inputs from the repository root:

```sh
theranos --shrink --json-file reports/overflow.json examples/overflow
```

The first disagreement is seed 42. Both programs exit successfully, but 841 comes back as 73 in JavaScript. Theranos probes the pair with smaller inputs, then confirms the result. [Step through the actual probes](https://designxdevelop.com/tools/theranos/#shrink).

```text
Confirmed after 10 probes: ["841"] → ["256"]
stdout vs Python differs on line 1
- expected "256"
+ received "0"
```

```sh
theranos --replay '{"panel":"Batch size","sample":"seed 42","target":"JavaScript","args":["256"]}' examples/overflow/theranos.json
```

Change `Uint8Array` to `Uint16Array` in the manifest and replay. Both targets should now pass. Add `{"name":"Regression: seed 42","args":["256"]}` to `samples` to keep the case when the seed changes.

To try this on your own programs, give a panel a `reference` and add a `generate` object:

```json
{
  "seed": 42,
  "count": 8,
  "args": [{ "min": 0, "max": 1024 }]
}
```

Each argument has an inclusive signed 64-bit range. Theranos draws an independent Blood tape for each seed, so changing `-j`, filtering or sharding keeps the same inputs. The defaults are seed 0 and 32 cases. Use `--seed 100 --cases 50` to override them. The limits are 1–64 arguments, 1,000 generated samples and 10,000 generated checks per panel.

`--shrink` tries the first eligible stdout disagreement. It works on generated or hand-written decimal integer arguments with exit 0 and no stdin or fixed outputs. Each probe reruns both programs. A crash, timeout or inconsistent result can’t stand in for a stable disagreement. The search stays in range and tries up to 64 candidates within 10 seconds. It may find a local minimum. JSON records the trials, replay command and regression sample under `counterexample`.

`--replay` accepts labels and canonical decimal integers. It looks up the two commands in the current manifest. Keep the original seed range and runner version when reproducing a generated case.

## Manifest rules

- Use `suites` for independent commands, `panels` for shared inputs, or both. Unknown keys and duplicate names are errors. See the [editor schema](theranos.schema.json).
- A suite takes `framework` or a nonempty `run` array. Optional fields are `name`, `cwd`, `args`, `stdin`, `timeout_ms` and `expect`. Relative directories start at the manifest.
- A panel takes `name`, `targets` and either `samples`, `generate` or both. `reference` names one of the targets and is required for generation. Targets follow suite rules with input and assertions moved to each sample.
- A sample takes a `name` and optional `args`, `stdin`, `boundary`, `exit`, `stdout` and `stderr`. Arguments append literally to each target. An explicit `stdout` overrides the reference.
- Put a suite’s assertions inside `expect`. Exit defaults to `0`. Omit a stream to ignore it, or use `""` to require silence after newline normalization.

[Build a panel in your browser](https://designxdevelop.com/tools/theranos/#panels) or see the [manifest reference](https://designxdevelop.com/tools/theranos/#manifest).

## Blood types

The sign describes the input. **`+` accepts it, `-` rejects it. Both can pass.**

| Family | Positive | Negative |
| --- | --- | --- |
| A · Assertion | `A+` correct output | `A-` rejection with a diagnostic |
| B · Boundary | `B+` last valid value | `B-` first out-of-range value |
| AB · Agreement | `AB+` implementations agree | `AB-` implementations agree on rejection |
| O · Ordinary | `O+` successful exit | `O-` specific nonzero exit |

Manifest types are inferred in this order: reference comparison, `boundary: true`, output assertion, exit only. In native Blood, label the test name:

```blood
test "[B-] one cent above the limit" {
    assert deposit(10_001).is_none()
}
```

`theranos --type B- examples/blood` selects that [test](examples/blood/src/ledger_tests.blood) through `blood test -k "[B-]"`. Try `theranos types` for all eight.

## Local development and CI

```sh
theranos -j 4 --timeout 60000 --repeat 3 \
  --json-file reports/run.json --junit reports/junit.xml --html reports/run.html
theranos --rerun-failed reports/run.json
theranos --github --junit reports/junit.xml
theranos --shard 1/2
theranos --shard 2/2
```

| Option | Behavior |
| --- | --- |
| `-k TEXT`, `--type TYPE` | Match names, targets or runner IDs by substring, or select a blood type. Required references follow their targets. |
| `-j N`, `--timeout MS` | 1–32 concurrent processes, default 4. Per-process deadline up to a day, default 120 seconds. Allow for workers inside your frameworks. |
| `--repeat N`, `--fail-fast` | Run 1–100 times. Mixed outcomes fail as `flaky`. Fail-fast stops scheduling after a failing batch. Use `-j 1` to stop after a single check. |
| `--shard I/N` | One-based partition by suite or whole panel sample. |
| `--rerun-failed FILE` | Select failed and skipped names from a prior JSON report. Commands come from the current plan. Use the same project and inputs. |
| `--github` | Write escaped GitHub Actions error annotations to stderr. JSON on stdout remains machine-readable. |
| `--json`, `--json-file`, `--html`, `--junit` | Print JSON to stdout, save JSON, write a self-contained offline report, or export JUnit XML. Parent directories are created automatically. |

Regular runs exit `0` on success, `1` for failing checks and `2` for usage, configuration or I/O errors. Empty selections exit `2`. `exec` preserves the program’s own status and returns `127` for a missing command or `126` if execution fails.

For [GitHub Actions](https://designxdevelop.com/tools/theranos/#ci), `--github` links failures to source files inside the checkout when Theranos recognizes a diagnostic. A failed comparison can point to its manifest entry. If there’s no reliable location, the annotation applies to the run. The same locations appear in terminal, HTML, JUnit and JSON reports.

Reports contain paths, arguments and captured output. Theranos records the input size, though programs can still echo the contents. Each reported stream keeps about 64 KiB total from its beginning and end after comparison. Review reports before sharing.

### Timing

Median wall time for the same 12 Python and Node processes in [the root manifest](theranos.json), on an Apple M2 Max running macOS 27.4, Python 3.15.2 and Node 26.13.1:

| Concurrency | Python `subprocess` harness | Theranos with JSON output |
| --- | ---: | ---: |
| Serial | 346.5 ms | 371.9 ms |
| Four workers | 103.1 ms | 103.1 ms |

The gain here came from running independent processes in parallel. An already parallel test suite can see little benefit. Reproduce with `python3 bench/run.py --runs 12` after building. The benchmark warms each method once, rotates their order and checks the results.

## Build and verify

Install [Blood 0.0.21](https://github.com/anomalyco/blood/releases/tag/v0.0.21) and a native linker. For the integration suite use Python 3.9+, Node 24 and C/C++ compilers. Tests also exercise Ruby, Go, Rust and Swift when available.

```sh
make
make verify
make install                 # defaults to ~/.local/bin
python3 tests/native.py node go cargo
python3 tests/native.py --deps ./web vitest
python3 tests/native.py --fetch pytest jest
```

The opt-in [native smoke tests](tests/native.py) check passing and intentionally failing fixtures. They need the selected toolchains and may resolve packages over the network. `make wasm` builds the [Blood surface simulation](drop) used by the interactive guide and needs a WebAssembly linker.

To reproduce the [upstream comparisons](#compatibility-checks) after building, use Node 24, npm, curl and uv. This command runs third-party test code with the native baselines in temporary environments. On macOS, both runners skip one Linux-only test.

```sh
npm exec --yes --ignore-scripts --package=mocha@9.2.2 -- \
  uv run --isolated --no-project --python 3.12 --with pytest==9.2.0 --with pretend==1.0.9 \
  tests/upstream.py
```

## License

[MIT](LICENSE) · [Blood notices](third-party/blood/THIRD-PARTY-NOTICES.md)

Theranos is a joke about software testing. It has no connection to the former company and can’t tell you anything about your health.
