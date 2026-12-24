# Bloodlog

A native Blood reimplementation of [lfsgroup/colorlog](https://github.com/lfsgroup/colorlog):
a streaming CLI for readable JSON/slog logs, a reusable formatter, and a
`std.Log` pretty layer. It uses the original humanlog-style colors and four
severity tags. The original MIT license and attribution are retained in `LICENSE`.

```text
Jan 02 15:04:05.123 |INFO| server started port=4038
Jan 02 15:04:05.124 |WARN| slow query duration=1.2s table=tasks
Jan 02 15:04:05.125 |ERRO| connection failed err="dial tcp: refused"
```

## Build and use

Requires Blood 0.0.19 and its native build prerequisites. The CLI has no external
package dependencies and its own workspace.

```sh
make build
my-server 2>&1 | .build/bloodlog
tail -f app.jsonl | .build/bloodlog --color always
```

`../test-blood` builds Bloodlog automatically for `make dev`. It keeps JSON as the
application's log format and pretty-prints only the development stream. No Go
executable or original colorlog installation is needed.

## Input and output

- One JSON object per line. `time` (or native Blood `ts`) supplies an RFC3339
  timestamp; `level` supplies severity; `msg` wins over the `message` alias.
  Missing/invalid timestamps use the current UTC clock. Valid timestamps retain
  the input's wall-clock offset, with millisecond precision in the display.
- Remaining fields render as `key=value`. Numbers retain their original
  precision, nested objects use dotted keys and arrays render as compact JSON.
  Attribute order follows input order. Strings needing quotes use JSON escaping.
- Slog/logfmt text (`time=... level=INFO msg="server started"`) also works.
  Quoted text values support JSON string escapes. Ordinary and malformed lines,
  blank lines and non-UTF8 bytes pass through. An unterminated final line receives
  a newline. Message/control characters in parsed records are escaped or sanitized
  so one record stays on one display line.
- Lines stream as soon as their newline arrives, without waiting for EOF. The
  limit is 1 MiB per line, matching colorlog's CLI bound. Longer lines exit nonzero;
  closing the downstream reader exits successfully.
- JSON and text records accept the usual debug/info/warn/error levels in either
  case; trace displays as debug and fatal/panic as error. Unknown levels use info.
  CLI formatting includes debug records; it does not filter the input stream.

Color defaults to terminal detection. `--color auto|always|never` and `--no-color`
override it. In auto mode a nonempty `NO_COLOR` disables color; otherwise a
nonempty `FORCE_COLOR` enables it. `--help` and `--version` are available.

Differences from Go colorlog are deliberate: deterministic attribute order,
exact large JSON numbers, recursive JSON group flattening, safe single-line
records, and automatic color detection. Slog quoted values use JSON escapes
rather than Go-only `\x`, `\a`, `\v`, or `\U` escapes. Blood's span/tracing API
differs from slog; the direct pretty layer formats events and does not open spans.

## Library

`bloodlog.format_line(line, fallback_rfc3339, color)` formats a recognized record
or returns the original input. `bloodlog.parse` exposes a `Record` with a timestamp,
level, message and attributes. `Formatter` formats records and supports
`with_attrs`, nested `with_group`, and `enabled` with a configurable minimum level.
Attribute values are already display text; use `bloodlog.value(text)` to quote
a string safely when constructing attributes directly.

```blood
provide { std.sys.Host, bloodlog.Pretty(bloodlog.Formatter {}) } {
    std.Log.info("server started", [.Str("addr", ":8080")])
}
```

The pretty layer defaults to info and writes to stderr. Its `minimum` and `color`
come from the supplied `Formatter`; persistent attributes/groups work there too.
Application code that wants JSON should use Blood's `log.Stderr` with `.Json`,
then pipe the process through Bloodlog as `test-blood` does.

## Checks

```sh
make test          # Blood check + unit tests
make integration   # native CLI tests; Python 3.10+
```

Tests cover both input formats, formatting, color controls, nested/persistent
attributes, level filtering, malformed/binary input, long lines, streaming before
EOF and broken pipes. `test-blood/scripts/dev_test.py` also checks both pipeline
streams and propagation of Air's failure status using a synthetic Air executable.
