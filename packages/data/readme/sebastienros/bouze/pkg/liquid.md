# `liquid` — Pure-Blood Liquid Template Engine

[![HOL Blood scan](https://img.shields.io/endpoint?url=https%3A%2F%2Fhol.org%2Fapi%2Fregistry%2Fbadges%2Fblood%2Fawesome-liquid)](https://hol.org/registry/blood-lang/awesome-liquid/trust)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

A fast, standalone [Liquid](https://shopify.github.io/liquid/) template engine written in pure [Blood](https://github.com/anomalyco/blood), modeled after [Fluid](https://github.com/sebastienros/fluid) and tested against the [Golden Liquid](https://github.com/jg-rp/golden-liquid) compatibility suite.

- **Zero dependencies, zero FFI, `caps: []`**: runs anywhere Blood runs (native, sandboxed, or `wasm32`) with no filesystem, clock, or network capabilities required.
- **High performance, minimal allocations**: zero-copy literal spans into the template source, borrowed `for` and `render ... for` loops, lazy integer ranges, direct-to-buffer single-filter fast paths, and zero-copy pre-parsed partial AST caching.
- **Thread-safe sharing**: parsed `Template` ASTs and `TemplateOptions` are compiler-verified `std.Shareable` — parse and configure once, then render concurrently across `std.tasks.PoolTasks` threads.
- **Composable host extensions**: plug in custom variable resolvers, stateful filters, partial loaders, lifecycle hooks, encoders, live clocks, or TZif timezone resolvers individually via Blood `shareable service` layers without paying for unused hooks.
- **Compatibility**: passes **1,124 / 1,124** non-skipped Golden Liquid tests (with the same 10 skips as Fluid) plus a comprehensive Fluid compatibility suite (whitespace trimming flags, non-greedy trimming, arbitrary-precision `BigInt` math, strftime directives & `%Z` zone names, strict variables/filters, statement locations, and resource limits).

---

## Installation

Add `liquid` directly from this repository using `blood pkg`:

```sh
# Pin to a release tag (recommended once tagged)
blood pkg add github:sebastienros/bouze@v0.1.0 --path pkg/liquid --caps ""

# Or track the main branch while iterating
blood pkg add github:sebastienros/bouze --branch main --path pkg/liquid --caps ""
```

Or declare it in your `package.blood`:

```blood
Package {
    name: "my_app"
    deps: [
        Dep {
            name: "liquid"
            source: .Git {
                url: "https://github.com/sebastienros/bouze.git"
                branch: "main"
                path: "pkg/liquid"
            }
            caps: []
        }
    ]
}
```

Inside a local workspace containing `pkg/liquid`:

```blood
Dep { name: "liquid", source: .Path { path: "pkg/liquid" }, caps: [] }
```

---

## Quickstart

### Parse once, render many times

```blood
let tmpl = liquid.parse("Hello {{ user.name | upcase }}! Total: ${{ total }}")?

let ctx = liquid.TemplateContext.new()
ctx.set_value("user", liquid.Value.object([
    liquid.Entry.str("name", "Ada"),
]))
ctx.set_int("total", 42i64)

let out = liquid.render(tmpl, mut ctx)?
// => "Hello ADA! Total: $42"
```

### Render directly from JSON

```blood
let json = std.json.Value.parse("{\"title\":\"Bouze\",\"items\":[\"a\",\"b\"]}")?
let data = liquid.Value.from_json(json)

let out = liquid.render_str(
    "{{ title }}: {% for x in items %}{{ x }}{% unless forloop.last %}, {% endunless %}{% endfor %}",
    move data,
)?
// => "Bouze: a, b"
```

### Stream into an existing `std.text.Builder`

```blood
let buf = std.text.Builder.new()
liquid.render_into(tmpl, opts, mut ctx, mut buf)?
let out = buf.finish()
```

---

## Core Architecture: `Template`, `TemplateOptions`, and `TemplateContext`

`liquid` mirrors Fluid's separation between immutable shared configuration and cheap per-render state:

| Type | Lifecycle | `Shareable`? | Holds |
| --- | --- | --- | --- |
| [`Template`](src/ast.blood) | Parse once | Yes | Source text, parsed AST, `has_liquid`, optional `locations` |
| [`TemplateOptions`](src/options.blood) | Configure once | Yes | Limits, trimming, encoding, default timezone/clock, globals, shared `partials` & `parsed_partials` |
| [`TemplateContext`](src/options.blood) | Per render (`mut`) | No | Root `data` (with lazy O(1) index above 16 keys), `captured` outputs, per-render overrides & ad-hoc filters/partials |

> **Note on `ctx.captured`:** `ctx.captured` is automatically cleared at the start of every render, so reusing a `TemplateContext` across multiple renders never leaks stale captures from earlier templates.

### Concurrent rendering across `std.tasks.PoolTasks`

Because both `Template` and `TemplateOptions` are `std.Shareable`, workers borrow them directly with zero cloning:

```blood
let opts = liquid.TemplateOptions.default()
    .with_encoder(.Html)
    .with_initial_buffer_capacity(4096u64)
opts.set_global("site", liquid.Value.str("MyStore"))
opts.preparse_partial("badge.liquid", "<span>{{ site }} #{{ id }}</span>")?

let tmpl = liquid.parse("<h1>{{ title }}</h1> {% render 'badge', id: id %}")?

std.tasks.par_for_chunks_mut(mut pages, 8u64, |chunk_idx, mut chunk| {
    for j in 0..chunk.len() {
        let ctx = liquid.TemplateContext.new()
        ctx.set_str("title", chunk[j].title)
        ctx.set_int("id", chunk[j].id)
        if (try { liquid.render_with_options(tmpl, opts, mut ctx)? }) is .Ok(html) {
            chunk[j].rendered = move html
        }
    }
})
```

### Per-render overrides on `TemplateContext`

When sharing one `TemplateOptions` across requests, individual renders can override `time_zone`, `now_unix_sec`, `encoder`, `max_steps`, `max_output_size`, or `max_collection_size` on `TemplateContext` without cloning `TemplateOptions`:

```blood
let ctx = liquid.TemplateContext.new()
ctx.time_zone = liquid.TimeZone.from_id("Asia/Tokyo")
ctx.now_unix_sec = .Some(1735689600i64)
ctx.encoder = .Some(.Html)
let out = liquid.render_with_options(tmpl, shared_opts, mut ctx)?
```

---

## Options Reference

### `ParserOptions`

Pass to `liquid.parse_with(src, parser_opts)` (and set `opts.parser_options` so lazily parsed partials use the same dialect):

| Field | Default | Description |
| --- | --- | --- |
| `allow_liquid_tag` | `true` (`false` in `fluid_default()`) | Enable multi-line `{% liquid ... %}` blocks. |
| `allow_parentheses` | `false` | Allow parenthesized grouping in expressions and conditions, e.g. `{% if (a or b) and c %}`. |
| `allow_trailing_question_mark` | `false` | Accept and strip trailing `?` on identifiers (e.g. `product.empty?`). |
| `allow_string_escape_sequences` | `false` | Interpret backslash escapes (`\n`, `\t`, `\'`, `\"`, `\\`) inside string literals. |
| `max_recursion_depth` | `200` | Maximum parser nesting depth for blocks, filters, expressions, and boolean chains (`0` = unlimited). |
| `track_statement_locations` | `false` | Populate `Template.locations: Vec<SourceSpan>` with original byte offsets and lengths. |

Fluent constructors: `ParserOptions.default()`, `ParserOptions.fluid_default()`, `.with_liquid_tag(bool)`, `.with_parentheses(bool)`, `.with_trailing_question_mark(bool)`, `.with_string_escape_sequences(bool)`, `.with_max_recursion_depth(u64)`, `.with_statement_locations(bool)`.

### `TemplateOptions`

| Field | Default | Description |
| --- | --- | --- |
| `strict_variables` | `false` | Fail with `.UndefinedVariable` on missing root variables or object properties. |
| `strict_filters` | `false` | Fail with `.UnknownFilter` on unregistered filter names (otherwise pass input through). |
| `max_steps` | `0` | Evaluation step limit covering statements, loop iterations, and array filter passes (`0` = unlimited). |
| `max_output_size` | `0` | Maximum output/capture/string-filter size in bytes (`0` = unlimited). |
| `max_collection_size` | `0` | Maximum materialized range/array/split size (`0` = unlimited). |
| `max_recursion` | `100` | Maximum `include`/`render` nesting depth (`0` = unlimited). |
| `default_file_extension` | `".liquid"` | Suffix appended when resolving partial names without an extension. |
| `trimming` | `TrimmingFlags.none()` | Default whitespace trimming applied at render time (compose with `.or(...)`, e.g. `TrimmingFlags.tag_left().or(TrimmingFlags.tag_right())`). |
| `greedy` | `true` | `true` trims across newlines (standard Liquid); `false` trims only horizontal whitespace and at most one trailing newline on the right. |
| `initial_buffer_capacity` | `.None` | Optional initial output buffer size in bytes. When `.None`, scales automatically from `max(tmpl.source.len() + 64, 256)`. Set explicitly for templates with large loops to avoid buffer growth reallocations. |
| `encoder` | `.None` | Output encoder: `.None`, `.Html`, `.Xml`, or `.Json`. Bypass per expression with `{{ html \| raw }}`. |
| `time_zone` | `TimeZone.utc()` | Default timezone for `date` parsing and formatting (`TimeZone.utc()`, `TimeZone.pacific()`, `TimeZone.fixed(offset_sec, abbrev)`, or `TimeZone.from_id("America/New_York")`). |
| `now_unix_sec` | `.None` | Explicit Unix timestamp in seconds for `'now'` / `'today'` in `caps: []` mode. When `.None` and no `Clock` service provides a timestamp, `'now'` / `'today'` defaults to `0` (`1970-01-01`). |
| `case_insensitive_keys` | `false` | Compare variable and object property lookups ASCII case-insensitively (like Fluid's `OrdinalIgnoreCase`). |
| `global_values` | `[]` | Variables visible everywhere, including inside isolated `{% render %}` partials (`opts.set_global(...)`). |
| `parser_options` | `ParserOptions.default()` | Parser options used for `opts.preparse_partial` and lazily parsed partials. |
| `partials` / `parsed_partials` | empty maps | Shared partial sources (`opts.add_partial`) and pre-parsed ASTs (`opts.preparse_partial` / `opts.add_parsed_partial`). |

Fluent helpers: `TemplateOptions.default().with_strict_variables(true).with_encoder(.Html).with_max_steps(10000u64)` etc.

---

## Partials (`include` and `render`)

For best throughput and zero cloning across concurrent renders, pre-parse known partials on `TemplateOptions`:

```blood
let opts = liquid.TemplateOptions.default()
opts.preparse_partial("card.liquid", "<article>{{ card.title }}</article>")?

let tmpl = liquid.parse("{% render 'card' for posts %}")?
let out = liquid.render_with_options(tmpl, opts, mut ctx)?
```

Resolution order for partials:
1. `options.parsed_partials` (zero-copy borrowed AST — fastest)
2. `ctx.parsed_partials` (per-context lazy cache)
3. `options.partials` / `ctx.partials` (parsed lazily and cached in `ctx.parsed_partials`)
4. `TemplateLoader.load_template(name)` service (for filesystem, database, or external AST caches)

---

## Custom Filters

### Option 1: `shareable service Filters` (recommended — thread-safe & stateful)

Implements `Filters` as a Blood layer, supports `fails { liquid.Error }`, can capture read-only state, overrides built-ins cleanly, and works across `std.tasks.PoolTasks` threads:

```blood
layer AppFilters: liquid.Filters {
    fn apply_filter(
        name: str,
        input: liquid.Value,
        args: [liquid.FilterArgValue],
    ) -> Option<liquid.Value> fails { liquid.Error } {
        match name {
            "shout" => {
                let suffix = if !args.is_empty() { args[0].value.to_liquid_str() } else { "!" }
                .Some(.Str("${std.text.upper(input.to_liquid_str())}$suffix"))
            }
            _ => .None // fall back to built-in Liquid filters
        }
    }
}

let out = provide { liquid.DefaultHost } {
    provide { AppFilters } {
        liquid.render_with_host(tmpl, opts, mut ctx)?
    }
}
```

### Option 2: `ctx.add_filter` (quick per-context stateless filter)

For single-threaded scripts without `provide`:

```blood
fn shout_filter(input: liquid.Value, _args: [liquid.FilterArgValue]) -> Result<liquid.Value, liquid.Error> {
    .Ok(.Str("${std.text.upper(input.to_liquid_str())}!"))
}

let ctx = liquid.TemplateContext.new()
ctx.add_filter("shout", shout_filter)
let out = liquid.render(tmpl, mut ctx)?
```

---

## Custom Tags (Fluid-Style Simple & Block Tags)

Register custom tag syntax on immutable, `std.Shareable` `ParserOptions` (matching Fluid's `Register*Tag` / `Register*Block` grammar families), then provide a `shareable service Tags` layer (recommended for concurrent `PoolTasks` rendering) or attach stateless per-context handlers via `ctx.add_tag` / `ctx.add_block`:

| Grammar | Simple tag builder (`{% name ... %}`) | Block tag builder (`{% name ... %}...{% endname %}`) | `TagArg` payload |
| --- | --- | --- | --- |
| Empty | `.with_empty_tag(name)` | `.with_empty_block(name)` | `.Empty` |
| Identifier | `.with_identifier_tag(name)` | `.with_identifier_block(name)` | `.Identifier(str)` |
| Expression | `.with_expression_tag(name)` | `.with_expression_block(name)` | `.Value(Value)` |
| Arguments | `.with_arguments_tag(name)` | `.with_arguments_block(name)` | `.Arguments(Vec<FilterArgValue>)` (supports positional/named args, hyphenated keys like `aria-hidden: true`, and array literals like `[640, 1280]`) |
| Raw text | `.with_raw_tag(name)` | `.with_raw_block(name)` | `.Raw(str)` |

All rendering primitives accept `mut ctx: TemplateContext` with live scope and tag-location access (`ctx.get_value`, `ctx.set_value`, `ctx.assign_value`, `ctx.enter_child_scope` / `ctx.release_scope`, `ctx.set_ambient` / `ctx.get_ambient`, `ctx.tag_span`, `ctx.tag_line_prefix`, `ctx.encode_str`, `ctx.take_break` / `ctx.take_continue`):

```blood
let parser_opts = liquid.ParserOptions.default()
    .with_expression_tag("double")
    .with_arguments_block("card")
    .with_empty_block("upper")

let shared_opts = liquid.TemplateOptions.default()
    .with_parser_options(parser_opts)

layer AppTags: liquid.Tags {
    fn render_tag(
        name: str,
        arg: liquid.TagArg,
        mut _ctx: liquid.TemplateContext,
        mut out: std.text.Builder,
    ) -> Option<liquid.TagCompletion> fails { liquid.Error } {
        match name {
            "double" => {
                if arg.as_value() is .Some(v) { out.push_i64((v.as_i64() ?? 0i64) * 2i64) }
                .Some(.Normal)
            }
            _ => .None
        }
    }

    fn begin_block(
        name: str,
        arg: liquid.TagArg,
        _iter: u64,
        mut _ctx: liquid.TemplateContext,
        mut out: std.text.Builder,
    ) -> liquid.BlockStep fails { liquid.Error } {
        match name {
            "card" => {
                let cls = if arg.named("class") is .Some(v) { v.to_liquid_str() } else { "card" }
                out.push_str("<div class=\"$cls\">")
                .Render
            }
            "upper" => .Capture
            _ => .Unhandled
        }
    }

    fn end_block(
        name: str,
        _arg: liquid.TagArg,
        _iter: u64,
        captured: str,
        mut _ctx: liquid.TemplateContext,
        mut out: std.text.Builder,
    ) -> liquid.BlockNext fails { liquid.Error } {
        match name {
            "card" => { out.push_str("</div>"); .Done }
            "upper" => { out.push_str(std.text.upper(captured)); .Done }
            _ => .Done
        }
    }
}

let tmpl = liquid.parse_with("{% card class: 'box' %}{% upper %}val={% double n %}{% endupper %}{% endcard %}", parser_opts)?
let out = provide { liquid.DefaultHost } {
    provide { AppTags } {
        let ctx = liquid.TemplateContext.new()
        ctx.set_int("n", 21i64)
        liquid.render_with_host(tmpl, shared_opts, mut ctx)?
    }
}
// => "<div class=\"box\">VAL=42</div>"
```

---

## Extending via Composable `Host` Services

`liquid.Host` is a bundle of 8 independent `pub shareable service`s, each defaulting to a zero-overhead no-op in `liquid.DefaultHost`:

| Service | Purpose |
| --- | --- |
| `Resolver` | Custom variable/property-path lookup (`resolve_var(root, props)`) and direct variable-filter fast paths (`apply_var_filter`). |
| `Filters` | Custom/override filter dispatch (`apply_filter`). |
| `Tags` | Custom/override simple and block tag dispatch (`render_tag`, `begin_block`, `end_block`). |
| `TemplateLoader` | External partial loader (`load_template`) returning `.PlainText(str)`, `.Source(str)`, or `.Parsed(Template)`. |
| `Hooks` | Lifecycle hooks (`on_assign`, `on_capture`, `on_undefined`). |
| `OutputEncoder` | Custom output encoder (`encode_output(text, mut out) -> bool`). |
| `Clock` | Live timestamp source (`now_unix_sec() -> Option<i64>`) for `'now'` / `'today'` in `date`. |
| `TimeZoneResolver` | Custom IANA timezone lookup (`resolve_time_zone(id) -> Option<TimeZone>`) for `time_zone` filter (e.g. backed by `pkg/time` TZif). |

Override only the services you need by nesting `provide { ... }` inside `provide { liquid.DefaultHost }`:

```blood
layer LiveClock: liquid.Clock {
    fn now_unix_sec() -> Option<i64> {
        .Some(1735689600i64) // or read from std.sys.Clock in a host with .Clock capability
    }
}

layer MissingVarFallback: liquid.Hooks {
    fn on_assign(_name: str, move value: liquid.Value) -> liquid.Value fails { liquid.Error } { move value }
    fn on_capture(_name: str, move value: str) -> str fails { liquid.Error } { move value }
    fn on_undefined(name: str) -> Option<liquid.Value> fails { liquid.Error } {
        .Some(.Str("[$name]"))
    }
}

let out = provide { liquid.DefaultHost } {
    provide { LiveClock, MissingVarFallback } {
        liquid.render_with_host(tmpl, opts, mut ctx)?
    }
}
```

---

## Sandboxing Untrusted Templates

Combine parser and runtime limits to bound CPU and memory on untrusted user templates:

```blood
let parser_opts = liquid.ParserOptions.default()
    .with_max_recursion_depth(64u64)

let opts = liquid.TemplateOptions.default()
    .with_parser_options(parser_opts)
    .with_strict_variables(true)
    .with_strict_filters(true)
    .with_max_steps(50000u64)
    .with_max_output_size(256u64 * 1024u64)
    .with_max_collection_size(5000u64)
    .with_max_recursion(16u64)
    .with_encoder(.Html)
```

---

## Date & Timezone Notes

Because `pkg/liquid` declares `caps: []` and zero dependencies:
- **Current time (`'now'` / `'today'`)**: does not read the OS clock automatically. Set `opts.now_unix_sec = .Some(unix_sec)`, set `ctx.now_unix_sec = .Some(unix_sec)`, or provide a `liquid.Clock` layer.
- **Built-in timezones**: `TimeZone.from_id(...)` handles UTC, fixed offsets (`+05:30`, `-0400`, `UTC+2`, `Etc/GMT+5`), and major IANA zones with full US/EU/AU/NZ DST rules (`America/New_York`, `America/Los_Angeles`, `America/Chicago`, `America/Denver`, `Europe/London`, `Europe/Dublin`, `Europe/Paris`, `Europe/Berlin`, `Asia/Tokyo`, `Asia/Dubai`, `Australia/Sydney`, `Australia/Lord_Howe`, `Pacific/Auckland`, `Pacific/Chatham`, etc.). Provide `liquid.TimeZoneResolver` if you need full historical TZif database coverage.

---

## Testing & Benchmarks

Run the full test suite (Golden Liquid + Fluid compatibility tests):

```sh
blood check
blood test pkg/liquid
```

Run the `-O3` microbenchmark suite and heap allocation profile:

```sh
blood bench pkg/liquid --samples 5
blood test pkg/liquid/src/bench_tests.blood --release --show-output
```

### Measured performance (`blood 0.0.24`, `-O3`, Linux x86_64)

| Benchmark | Workload | Median | Throughput | Heap / iter (`--release`) |
| --- | --- | ---: | ---: | --- |
| `bench_parse_products` | Parse 288 B product loop template | `1.6–1.9 µs` | `~150–170 MB/s` | — |
| `bench_fluid_parse_blogpost` | Parse Fluid's `blogpost.liquid` (1,583 B, `ParseBig`) | `5.8–6.0 µs` | `265 MB/s` | — |
| `bench_fluid_product_100` | Fluid's `product.liquid` (100 items, 445-char Lorem, `truncate: 15`, fresh `TemplateContext`, 9,007 B out) | `14.1–18.3 µs` | `493–638 MB/s` | `~3 allocs`, `~17.2 KB` |
| `bench_render_products_50` | 50 products with `if`, `truncate: 40`, default buffer (7,132 B out) | `11.8–12.5 µs` | `570 MB/s` | `~8 allocs`, `~25.0 KB` |
| `bench_render_partial_loop_50` | `{% render 'item' for products %}` (50 items, pre-parsed partial, 1,298 B out) | `4.5–5.4 µs` | `239 MB/s` | `~4 allocs`, `~5.3 KB` |
| `bench_render_nested_loop_50` | `{% for t in page.tags %}{{ t \| downcase }}{% endfor %}` (50 nested tags) | `3.9 µs` | `192 MB/s` | — |
| `bench_render_blog_with_partial` | Full blog layout + pre-parsed `header.liquid` + `escape` + `date` + `tags` (341 B out) | `1.2–1.5 µs` | `226 MB/s` | `~17 allocs`, `~2.6 KB` |
| `bench_render_range_1000` | Lazy `{% for i in (1..1000) %}{{ i }},{% endfor %}` (3,893 B out) | `30.1–38.7 µs` | `101 MB/s` | `~4 allocs`, `~5.3 KB` |
| `bench_render_plain_text_2kb` | 2 KB plain HTML template fast path | `36–47 ns` | `45.3 GB/s` | `~1 alloc` |
