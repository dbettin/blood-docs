# openhours-blood

[Blood](https://github.com/anomalyco/blood) port of the OpenHours benchmark subset
of the OSM `opening_hours` format.

Matches the Go/C#/Java/Rust/C++/Zig/TS implementations used by
`chneau/testing/bench-openhours`: weekly minute bitmask, sorted open windows,
UTC Unix-second civil timestamps, cached parse handles, and the same 10-step
benchmark output.

## Layout

- `openhours.blood` — parser, query API, JSON codec, and intern `Cache`
- `openhours_tests.blood` — ported parity tests plus sub-minute/JSON/cache cases
- `bench.blood` — 10-step benchmark entry point
- `package.blood` — Blood manifest

## Install Blood

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh
sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
```

## Test and benchmark

```sh
blood test
blood build openhours.bench.main -o /tmp/openhours-bench
/tmp/openhours-bench
```

## API

```blood
let sch = openhours.parse("Mo-Fr 08:00-12:00,13:00-17:00;Sa 08:00-12:00")
openhours.is_open(sch, ts)
openhours.get_time_to_open(sch, ts)
openhours.get_time_to_open_for_duration(sch, ts, 4 * 3600)
openhours.when(sch, ts, 4 * 3600)
openhours.next_dur(sch, ts)
openhours.next_date(sch, ts)
```

`parse` returns a standalone schedule. For long-lived hot schedules, call
`sch.prepare()` once to build the per-minute transition table (queries use it
for O(1) transitions; `parse` itself leaves it empty so cold parses stay
allocation-light).

For interned parses use an explicit `Cache` (Blood has no mutable globals):

```blood
let cache = openhours.Cache.new()
let handle = cache.parse("24/7")
let sch = cache.schedule(handle)
```

JSON round-trips through `serialize_json` / `deserialize_json`; `Cache` also has
a memoized `deserialize_json` returning a cache handle.

## Benchmark snapshot

Latest `bench-openhours/bench.py` run (same machine and harness as the other ports):

| # | Workload | Blood |
|---|---|---:|
| 1 | is_open (Rolling 100k timeline) | 2.04 ns |
| 2 | is_open (Pure 1M call) | 2.03 ns |
| 3 | get_time_to_open | 3.32 ns |
| 4 | get_time_to_open_for_duration 4h | 4.74 ns |
| 5 | when 4h | 4.91 ns |
| 6 | next_dur | 3.77 ns |
| 7 | next_date | 3.56 ns |
| 8 | parse (Cached / Interned) | 3.20 ns |
| 9 | JSON Deserialize | 4.41 ns |
| 10 | Stress Test (5,000 unique objects) | 0.15 µs/obj, 64 B/obj |

Steps 1–9 report 0 B/op.
