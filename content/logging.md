---
title: Logging and tracing
description: Your code logs through the std.Log service. The program's main function decides where the output goes and in what format. The metrics package counts requests and timings for Prometheus.
---

A function that logs lists `std.Log` in its `needs` and calls `std.Log.info` or one of its siblings. `std.Log` is a service: the caller picks its implementation by [providing](effects) layers for it. Those layers decide whether events go to a terminal, a JSON file, an OpenTelemetry collector, or a buffer that a test reads afterwards.

The simplest layer, `std.Log.Null`, drops every event. A `main` that only lists `needs { std.Log }` gets it by default. Inside a `provide` block, and in tests, you have to name a layer yourself; without one, the call is a `service_wiring` error.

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

The five levels are `trace`, `debug`, `info`, `warn` and `error`. Each call takes a message and an optional list of fields.

A field is a key with a typed value, written `.Str(key, s)`, `.Int`, `.Uint`, `.Float` or `.Bool`. Because the type is kept, a JSON sink can write `"cents": 2500` as a number. Fields don't build any strings, so a call that a filter drops costs very little.

Keep passwords and tokens out of fields. If you hold one in a `std.Redacted<str>`, interpolating it writes `<REDACTED>`, so `.Str("token", "$token")` logs nothing secret. [Keeping secrets out of logs](security#keeping-secrets-out-of-logs) shows how.

To give an event a target that filters can match on, such as `"db.sql"`, call `std.Log.log(level, target, msg, fields)`.

## Sinks and filters

The sinks live in the [`log`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/log) package, which ships with the compiler:

```sh
blood pkg add log --caps Clock,Env,Fs,Stdio
```

A sink is a layer that writes events somewhere. Each one wraps the layer before it in the `provide` list, so `std.Log.Null` goes first. This `main` prints `info` and above to standard error unless `BLOOD_LOG` sets other levels:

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

`from_env` reads the variable through `std.sys.Env`, which has to be available while the layers are set up. Put it in the outer `provide`. Put filters last in the list: the last layer gets each event first and can drop it before any sink formats it.

| Layer | Does |
|---|---|
| `log.Stderr(config)` | Lines on standard error. `format` is `.Text`, `.Pretty` (colored), `.Json` or `.Auto`, which picks `Pretty` on a terminal |
| `log.File(config)` | One JSON object per line, appended to `path`. `max_bytes` and `keep` rotate it to `path.1`, `path.2` and so on |
| `log.Ring(buffer)` | Keeps the last N records in memory, for tests or a crash report |
| `log.Filter(level)` | Drops everything below `level` |
| `log.Filter.By(spec)` | Levels per target, from `Filter.Spec.parse("warn,db=debug")` or `from_env` |
| `log.With(fields)` | Adds the same fields, such as a request ID, to every event inside it |
| `otel.http.LogSink(queue, level)` | Batches events and spans and sends them to an OpenTelemetry collector over HTTP. It's in the separate [`otel.http`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/otel/http) package, which replaced `log.otlp` in 0.0.26. Since 0.0.28 it sends `User-Agent: OTel-OTLP-Exporter-blood/0.0.28`, `otel.USER_AGENT`, unless you set that header yourself |

You can write your own layer like these. [Wrapping layers](layers#wrapping-layers) shows how.

With `format: .Json`, the same run prints:

```text
{"ts":"2026-12-26T23:01:41.008159998Z","level":"info","kind":"event","msg":"charged","fields":{"order":7,"cents":2500}}
```

A filter spec is a default level followed by `target=level` pairs. When several targets match, the longest prefix wins:

```blood
test "per-target levels" {
    let spec = log.Filter.Spec.parse("warn,db=debug")
    assert spec.matches(.Debug, "db.sql")
    assert !spec.matches(.Info, "http")
}
```

## Checking logs in a test

Since 0.0.29, `std.Log.Sim` keeps every event and span in memory, with no package to add. Provide it, then ask `std.sim.Log` what was logged:

```blood
fn pay(order: u64, cents: u64) needs { std.Log } {
    std.Log.info("charged", [.Uint("order", order), .Uint("cents", cents)])
    if cents > 100_000 {
        std.Log.warn("large charge", [.Uint("order", order)])
    }
}

test "a large charge logs a warning" {
    provide { std.Log.Sim } {
        pay(7, 250_000)
        let events = std.sim.Log.events()
        assert events.len() == 2
        assert events[1].msg == "large charge" && events[1].level is .Warn
        assert events[1].fields[0].key == "order"
    }
}

test "quiet levels can be dropped" {
    provide { std.Log.Sim } {
        std.sim.Log.set_min_level(.Some(.Warn))
        pay(7, 250_000)
        assert std.sim.Log.len() == 1
    }
}
```

Each `provide` starts with an empty log.

- `records` returns everything in order.
- `events` and `spans` return one kind.
- `drain` returns everything and empties the log.
- `clear` only empties it.

Each record is a `std.log.Record`. Before 0.0.29 that type was `log.OwnedRecord` in `pkg/log`.

`log.Ring` from `pkg/log` also collects records in a buffer that you read after the `provide` block ends. You have to close the buffer, and `defer` is the easy place to do it:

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

Sinks stamp each record with the time from `std.sys.Clock`. In a test, provide `Clock.Fixed` or `Clock.Test` to get the same timestamps on every run.

## Spans

A span times a piece of work and groups the events logged during it. `std.Log.with_span` opens a span and runs the block. When the block ends it closes the span, and marks it as an error if the block failed:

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

If the work doesn't fit in one block, `std.Log.span(name)` returns a [linear](linear-types) `std.log.Span`, which you must finish with `end()` or `end_with(status, fields)`. To record a failure, call `mark_error()` before ending it.

A span's `context()` holds its trace and span IDs. To continue a trace across an HTTP call to another service, write them into the W3C `traceparent` header with `SpanContext.to_traceparent` and read them back with `parse_traceparent`.

## Metrics

Logs record single events. For numbers you add up over time, such as requests served or time spent per request, use the `metrics` package. It needs no capabilities and no service, so any function can count:

```sh
blood pkg add metrics
```

A `metrics.Registry` holds named instruments and writes them all out in the Prometheus text format. `counter_vec` makes a counter with labels, one series per set of label values:

```blood
test "requests by status" {
    let reg = metrics.Registry.new()
    defer reg.close()
    let served = reg.counter_vec("http_requests_total", "Requests served", ["status"])?
    defer served.close()
    served.inc(["200"])?
    served.inc(["200"])?
    served.inc(["404"])?
    assert served.get(["200"])? == .Some(2)
    assert reg.export_prometheus().contains("http_requests_total{status=\"200\"} 2")
}
```

Printed with `reg.export_prometheus()`, that registry reads:

```text
# HELP http_requests_total Requests served
# TYPE http_requests_total counter
http_requests_total{status="200"} 2
http_requests_total{status="404"} 1
```

Serve that text on a `/metrics` route and Prometheus can scrape it. `export_openmetrics()` writes the OpenMetrics format instead, and `gather()` returns the same data as `MetricFamily` values for your own exporter.

Every instrument is [linear](linear-types), so the compiler makes you `close()` each one, and the registry too. To hand a counter to another task, give it `c.share()`, a second handle to the same count, and close that one there as well. The registry has a method for each kind:

| Method | Records |
|---|---|
| `counter`, `counter_vec` | A count that only goes up: `inc()`, `add(n)` |
| `gauge`, `gauge_vec` | A value that goes up and down, such as open connections: `set`, `inc`, `dec` |
| `histogram(name, help, buckets)`, `histogram_vec` | How values spread over buckets, such as request times: `observe(v)` |
| `float_counter`, `float_gauge` and their `_vec` forms | The same with `f64` values |

A name can be registered once. A second `counter` with the same name, or a name that isn't valid in Prometheus, fails with `metrics.Error`.

To register an instrument you built yourself, call `metrics.Registry.register` with a name, help text and the instrument. Since 0.0.29 that one method takes any `metrics.Metric` and replaces the 20 `register_*` methods.

`metrics.Registry.with_config` starts a registry from a `metrics.Registry.Config`, which puts a `prefix` and constant labels on every name. `prefix` is an `Option<str>`, and an empty prefix fails.

## Logging from a library

A package you publish should log through `needs { std.Log }` and let the program using it pick the sink, instead of writing to standard error. Remove any `dbg` calls too, because the compiler rejects them in a dependency (`dbg_in_external`). `sql.SlowLog` in the [SQL library](sql#batches-and-middleware) is one example.
