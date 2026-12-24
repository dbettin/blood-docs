# Bath

Structured logging for [Blood](https://github.com/anomalyco/blood). Collect typed fields across helpers and scoped tasks, then emit one event with the operation’s outcome and duration.

## Install

```sh
blood pkg add github:erayack/bath@v1.0.0 --caps=Clock
```

## Example

Bath uses your `std.Log` sink. For JSON on stderr, add Blood’s optional `log` package with `blood pkg add log --caps=Clock,Env,Fs,Stdio`.

```blood
namespace demo

@derive(bath.Schema)
priv struct Lookup {
    @bath.Schema(expose: true) pub table: str,
    @bath.Schema(counter: true) pub rows: u64,
}

pub fn main() {
    provide {
        std.sys.Host, std.Log.Null, bath.Metrics.Ignore,
        log.Stderr(log.Stderr.Config { format: .Json }),
    } {
        bath.observe<Lookup, ()>("db", "lookup") { event =>
            let k = Lookup.slots()
            event.set(k.table, "orders")
            event.add(k.rows, 3)
        }
    }
}
```

The `lookup` event includes `table=orders`, `rows=3`, `outcome=ok`, and `duration_ns`. Escaping failures are recorded automatically.

## Run the examples

From a clone of this repo, try the [examples](examples/) against Bath v1.0.0:

```sh
cd examples
blood pkg fetch
blood run lookup.main     # Typed fields and JSON output
blood run checkout.main   # Sampling, metrics, redaction and failure breadcrumbs
blood run workers.main    # Two tasks sharing counters and a trace
```

Tested with Blood 0.0.19 · [Bath agent skill](skills/bath/SKILL.md) · [MIT License](LICENSE)
