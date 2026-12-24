<div align="center">

<img src="docs/assets/blood.svg" alt="Blood" width="180">

# Vein

**A small process execution library for Blood.**

</div>

---

Vein provides a simple interface for executing external commands
using `std.sys.Process`.

## Features

- Process execution
- stdout and stderr capture
- Checked execution
- Exit code inspection

## API

| Function | Description |
|---|---|
| `run` | Execute a command and capture its output. |
| `run_checked` | Execute and reject nonzero exit codes. |
| `output` | Return stdout directly. |
| `succeeded` | Check whether execution succeeded. |
| `exit_code` | Retrieve the process exit code. |

## Examples

See the [examples](examples/) directory.

## Development

```sh
blood check
blood test
```
