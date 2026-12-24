<div align="center">

<img src="docs/assets/blood.svg" alt="Blood" width="180">

# Vein

**A small process execution library for Blood.**

</div>

---

Vein provides a small wrapper around `std.sys.Process` for executing external commands.

## Usage

### `run`

Executes a command and returns its output, including when the process exits with a nonzero status.

### `run_checked`

Executes a command and returns an error if the process exits with a nonzero status.

Both functions capture `stdout` and `stderr`.

## Tests

```sh
blood check
blood test
```
