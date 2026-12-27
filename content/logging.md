---
title: Logging and tracing
description: Blood code logs through the std.Log service, and the program's main function sets where the output goes and in what format.
---

Calls such as `std.Log.info` need the `std.Log` service. Depending on the layers you [provide](effects) for it, events go to a terminal, a JSON file, an OpenTelemetry collector, or a buffer that a test reads afterwards.

`std.Log.Null` drops every event. A `main` that only lists `needs { std.Log }` gets that layer by default, but inside any `provide` block, or in a test, you have to name a layer yourself. Without one, the call is a `service_wiring` error.

## Logging an event

```blood show
fn charge(order: u64, cents: u64) needs { std.Log } {
    std.Log.info("charged", [.Uint("order", order), .Uint("cents", cents)])
    std.Log.debug("card checked", [.Str("brand", "visa")])
    if cents > 100_000 {
        std.Log.warn("large charge", [.Uint("order", order)])
    }
}
```

The levels are `trace`, `debug`, `info`, `warn` and `error`, and each call takes a message and an optional list of fields. A field is a key with a typed value, written `.Str(key, s)`, `.Int`, `.Uint`, `.Float` or `.Bool`. Because the type is kept, a JSON sink can write `"cents": 2500` as a number. Passing fields builds no strings, which keeps a call cheap when a filter drops it.

Use `std.Log.log(level, target, msg, fields)` to give an event a target, such as `"db.sql"`, which filters can match on.

## Sinks and filters

The sinks live in the [`log`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/log) package, which ships with the compiler:

```sh
blood pkg add log --caps Clock,Env,Fs,Stdio
```

A sink is a layer that wraps the one before it, with `std.Log.Null` first in the list. This `main` prints `info` and above to standard error unless `BLOOD_LOG` sets other levels:

```blood show title="main.blood"
pub fn main() -> u8 {
    provide { std.sys.Host } {
        let levels = log.Filter.Spec.from_env()
        provide { std.Log.Null, log.Stderr(log.Stderr.Config { min_level: .Trace }), log.Filter.By(move levels) } {
            charge(7, 2500)
        }
    }
    0
}
```

```text
$ blood run
2026-12-26T23:01:40.616045969Z INFO  charged order=7 cents=2500
$ BLOOD_LOG=debug blood run
2026-12-26T23:01:40.631723631Z INFO  charged order=7 cents=2500
2026-12-26T23:01:40.631876498Z DEBUG card checked brand=visa
```

`from_env` is called in the outer `provide` because it needs `std.sys.Env` to read the variable while the layers are set up. Put filters last in the list. The last layer gets each event first and can drop it before any sink formats it.

| Layer | Does |
|---|---|
| `log.Stderr(config)` | Lines on standard error. `format` is `.Text`, `.Pretty` (colored), `.Json` or `.Auto`, which picks `Pretty` on a terminal |
| `log.File(config)` | One JSON object per line, appended to `path`. `max_bytes` and `keep` rotate it to `path.1`, `path.2` and so on |
| `log.Ring(buffer)` | Keeps the last N records in memory, for tests or a crash report |
| `log.Filter(level)` | Drops everything below `level` |
| `log.Filter.By(spec)` | Levels per target, from `Filter.Spec.parse("warn,db=debug")` or `from_env` |
| `log.With(fields)` | Adds the same fields, such as a request ID, to every event inside it |
| `log.otlp.Exporter(queue, level)` | Batches events and spans and sends them to an OpenTelemetry collector over HTTP |

With `format: .Json`, the same run prints:

```text
{"ts":"2026-12-26T23:01:41.008159998Z","level":"info","kind":"event","msg":"charged","fields":{"order":7,"cents":2500}}
```

A filter spec is a default level followed by `target=level` pairs, and the longest matching prefix wins:

```blood
test "per-target levels" {
    let spec = log.Filter.Spec.parse("warn,db=debug")
    assert spec.matches(.Debug, "db.sql")
    assert !spec.matches(.Info, "http")
}
```

## Checking logs in a test

`log.Ring` collects records in a buffer you read after the `provide`. The buffer has to be closed, which `defer` does:

```blood
fn charge(order: u64, cents: u64) needs { std.Log } {
    std.Log.info("charged", [.Uint("order", order), .Uint("cents", cents)])
    std.Log.debug("card checked", [.Str("brand", "visa")])
    if cents > 100_000 {
        std.Log.warn("large charge", [.Uint("order", order)])
    }
}

test "a large charge logs a warning" {
    let buf = log.Ring.Buffer.new(16)
    defer buf.close()
    provide { std.sys.Clock.Fixed, std.Log.Null, log.Ring(buf) } {
        charge(7, 250_000)
    }
    let recs = buf.drain()
    assert recs.len() == 3
    assert recs[0].msg == "charged" && recs[0].level is .Info
    assert recs[0].fields[0].key == "order" && recs[0].fields[0].value is .Uint
    assert recs[1].level is .Debug && recs[2].level is .Warn
}

test "a filter drops quiet levels" {
    let buf = log.Ring.Buffer.new(16)
    defer buf.close()
    provide { std.sys.Clock.Fixed, std.Log.Null, log.Ring(buf), log.Filter(.Warn) } {
        charge(7, 250_000)
    }
    assert buf.len() == 1
}
```

Every sink stamps records with the time from `std.sys.Clock`, so a test provides `Clock.Fixed` or `Clock.Test` to get the same timestamps on every run.

## Spans

A span times a piece of work and groups the events inside it. `std.Log.with_span` opens one, runs the block and closes it, marking it as an error if the block fails:

```blood
fn import_rows(rows: [str]) -> u64 needs { std.Log } fails { NotFound } {
    std.Log.with_span("import", [.Uint("rows", rows.len())]) {
        let n: u64 = 0
        for r in rows {
            if r.is_empty() { fail NotFound {} }
            n += 1
        }
        n
    }?
}

test "a failed import ends its span with an error" {
    let buf = log.Ring.Buffer.new(16)
    defer buf.close()
    provide { std.sys.Clock.Test, std.Log.Null, log.Ring(buf) } {
        assert import_rows(["a", "b"])? == 2
        let failed: bool = try { import_rows(["a", ""])?; false } catch { NotFound { .. } => true }
        assert failed
    }
    let recs = buf.drain()
    assert recs.len() == 4
    assert recs[0].kind is .SpanBegin && recs[0].msg == "import"
    assert recs[1].kind is .SpanEnd && recs[1].status is .Unset
    assert recs[3].kind is .SpanEnd && recs[3].status is .Error
}
```

If the work doesn't fit in one block, `std.Log.span(name)` returns a linear `std.log.Span` that you finish with `end()` or `end_with(status, fields)`. To record a failure, call `mark_error()` before ending it.

A span's `context()` holds the trace and span IDs, and `SpanContext.to_traceparent` and `parse_traceparent` read and write the W3C `traceparent` header, so a trace can continue across an HTTP call to another service.

## Logging from a library

If you publish a package, have it log through `needs { std.Log }` instead of writing to standard error, and leave the choice of sink to the program that uses it. Remove any `dbg` calls too, because the compiler rejects them in a dependency (`dbg_in_external`). `sql.SlowLog` in the [SQL library](http-sql#batches-and-middleware) is one example.
