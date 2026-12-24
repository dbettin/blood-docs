# blood-pyeval

Pure-Blood, zero-capability (`caps: []`) sandboxed Python-subset evaluator.

Runs untrusted data-transformation and evaluation scripts completely in-process with deterministic step, call-depth, range, source-size, and JSON budgets — and **zero** host capabilities (no filesystem, network, subprocess, clock, or environment access, enforced by Blood's capability system).

## Install

```bash
blood pkg add github:NusretOzates/blood-pyeval@v0.1.0 --name pyeval
```

## Usage

### Run a module entrypoint

```blood
let source = "def transform(row):\n    return {\"upper\": row[\"text\"].strip().upper(), \"n\": len(row[\"items\"])}\n"
let input = std.json.Value.parse("{\"text\":\"  hello \",\"items\":[1,2,3]}")?

let output = pyeval.run_entrypoint(source, "transform", input)?
// {"upper":"HELLO","n":3}
```

### Evaluate a single expression

```blood
let vars = std.json.Value.parse("{\"scores\":[0.8, 1.0, 0.9]}")?
let avg = pyeval.eval_expr_str("round(sum(scores) / len(scores), 2)", vars)?
// 0.9
```

### Custom resource limits

```blood
let cfg = pyeval.Config {
    max_steps: 50_000,
    max_call_depth: 32,
    max_source_bytes: 16_384,
    max_json_depth: 16,
    max_json_bytes: 262_144,
    max_range_len: 10_000,
}
let out = pyeval.run_entrypoint(source, "transform", input, cfg)?
```

## Supported Python Subset

| Category | Supported |
|---|---|
| Statements | `def` (with defaults & ignored type annotations), `return`, `if`/`elif`/`else`, `for` (incl. tuple unpacking), `while`, `break`, `continue`, `pass`, `try`/`except`/`finally`, `raise`, `import json` / `import json as ...`, assignments (`=`, `+=`, `-=`, `*=`, `/=`, tuple unpack, subscript assign) |
| Expressions | Arithmetic (`+`, `-`, `*`, `/`, `//`, `%`, `**`), comparisons (`==`, `!=`, `<`, `<=`, `>`, `>=`, `in`, `not in`, `is`, `is not`), boolean (`and`, `or`, `not`), ternary (`a if cond else b`), dict merge (`\|`), indexing & negative slicing, list/dict/generator comprehensions, f-strings (`f"..."`), raw & triple-quoted strings |
| Builtins | `int`, `float`, `str`, `bool`, `len`, `abs`, `round`, `min`, `max`, `sum`, `any`, `all`, `range`, `enumerate`, `zip`, `list`, `tuple`, `set`, `dict`, `sorted`, `reversed`, `isinstance`, `print` (no-op), exception constructors (`Exception`, `ValueError`, `TypeError`, `KeyError`, `IndexError`, `RuntimeError`) |
| Methods | `str`: `strip`/`lstrip`/`rstrip`, `lower`, `upper`, `startswith`, `endswith`, `replace`, `split`, `splitlines`, `join`, `find`, `isdigit` · `dict`: `get`, `keys`, `values`, `items`, `copy`, `update` · `list`: `append`, `extend`, `copy` · `json`: `loads`, `dumps` |

Not supported by design: `class`, closures/lambdas, arbitrary imports (`os`, `sys`, `subprocess`, etc.), file/network I/O, `eval`/`exec`.

## Development

```bash
blood check
blood lint
blood test
```
