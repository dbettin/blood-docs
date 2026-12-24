<div align="center">

<img src="docs/assets/blood.svg" alt="Blood" width="180">

# Vein

**A small process execution library for Blood.**

[Features](#features) · [API](#api) · [Configuration](#configuration) · [Examples](#examples) · [Development](#development)

</div>

---

Vein provides a simple interface for executing external commands using `std.sys.Process`.

It handles process execution, output capture, exit status inspection, and configurable execution options without exposing unnecessary complexity.

## Features

- Process execution and output capture.
- Independent stdout and stderr streams.
- Configurable working directory.
- Custom environment variables.
- Execution timeouts.
- Checked execution with explicit failure handling.
- Exit code inspection.

## API

| Function | Description |
|---|---|
| `run` | Execute a command and capture its output. |
| `run_with` | Execute a command with custom options. |
| `run_checked` | Execute a command and reject nonzero exit codes. |
| `run_checked_with` | Checked execution with custom options. |
| `output` | Execute a command and return stdout. |
| `output_with` | Return stdout using custom options. |
| `succeeded` | Check whether a process exited successfully. |
| `exit_code` | Retrieve the process exit code. |

## Usage

### Basic execution

```blood
let result = vein.run("echo", ["Hello, Vein"])?

std.sys.Stdio.write_out(result.stdout)?
```

`run` returns the complete process output, including nonzero exit statuses.

### Checked execution

Use `run_checked` when a nonzero exit status should be treated as an error.

```blood
let result = vein.run_checked("git", ["status"])?

std.sys.Stdio.write_out(result.stdout)?
```

A nonzero exit status fails with `std.sys.Nonzero`, preserving the process output.

### Capturing stdout

Use `output` when only standard output is needed.

```blood
let version = vein.output("git", ["--version"])?

std.sys.Stdio.write_out(version)?
```

## Configuration

Vein provides `Options` to customize process execution.

```blood
let options = vein.Options {
    cwd: .Some("./project"),
    env: .None,
    timeout_ns: 5_000_000_000
}

let result = vein.run_with(
    "git",
    ["status", "--short"],
    options
)?
```

### Options

| Field | Description | Default |
|---|---|---|
| `cwd` | Working directory for the child process. | `.None` |
| `env` | Environment variables in `KEY=VALUE` format. | `.None` |
| `timeout_ns` | Maximum execution time in nanoseconds. | `0` |

**Working directory**

`cwd: .None` uses the current working directory.

**Environment variables**

`env: .None` inherits the current process environment.

`env: .Some(entries)` replaces the entire environment with the provided entries. It does not merge with the existing environment.

**Execution timeout**

`timeout_ns` specifies the maximum execution time in nanoseconds.

A value of `0` disables the timeout. When the limit is exceeded, execution fails with an I/O timeout error.

### Configurable execution

The same options are available for checked execution and stdout capture.

```blood
let options = vein.Options {
    cwd: .Some("./project"),
    env: .None,
    timeout_ns: 5_000_000_000
}

let result = vein.run_checked_with(
    "git",
    ["status"],
    options
)?
```

For stdout only:

```blood
let version = vein.output_with(
    "git",
    ["--version"],
    options
)?
```

## Process results

Vein returns `std.sys.Output` from its execution functions.

The result provides:

| Field | Description |
|---|---|
| `status` | Process exit status. |
| `stdout` | Captured standard output. |
| `stderr` | Captured standard error. |
| `timed_out` | Whether the process exceeded its execution timeout. |
| `elapsed_ms` | Process execution time in milliseconds. |

Use `succeeded` to check whether a process exited successfully:

```blood
let result = vein.run("git", ["status"])?

if vein.succeeded(result) {
    std.sys.Stdio.write_out("Command succeeded.\n")?
}
```

Use `exit_code` to inspect the exit status:

```blood
let code = vein.exit_code(result)

if code == .Some(0) {
    std.sys.Stdio.write_out("Success.\n")?
}
```

`exit_code` returns `.None` when the process was terminated by a signal or its exit status is unknown.

## Examples

See the [examples](examples/) directory for complete usage examples.

| Example | Description |
|---|---|
| [`basic.blood`](examples/basic.blood) | Basic process execution. |
| [`checked.blood`](examples/checked.blood) | Checked execution. |
| [`output.blood`](examples/output.blood) | Capturing stdout. |
| [`configured.blood`](examples/configured.blood) | Configurable execution with a working directory and timeout. |

## Development

Vein is developed using [Blood](https://github.com/anomalyco/blood).

Run the test suite:

```sh
blood test
```

Check the package:

```sh
blood check
```

Run lint checks:

```sh
blood lint
```

For native process tests:

```sh
blood test --engine native
```

## License

See [LICENSE](LICENSE).
