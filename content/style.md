---
title: Style and naming
description: Most of these habits come from Blood's own style guide.
---

The style guide ships with the compiler: `blood guide style` and `blood guide naming` print it offline.

## Comprehensions

This loop collects the names of the entries whose `ok` flag is set:

```blood show
let names: Vec<str> = []
for entry in entries {
    if entry.ok {
        names.push(entry.name.clone())
    }
}
```

A comprehension puts the loop and the condition in one expression. This one collects sizes:

```blood
@derive(Copy)
pub struct Entry { ok: bool, size: u64 }

test "comprehension keeps the good ones" {
    let entries: Vec<Entry> = [Entry { ok: true, size: 3 }, Entry { ok: false, size: 9 }, Entry { ok: true, size: 4 }]
    let sizes = [e.size for e in entries if e.ok]
    assert sizes.len() == 2 && sizes[1] == 4
}
```

If you collect something that owns its data, as `name` does in the loop, the comprehension still needs the `.clone()`. Each name has to belong to the new list.

## Idioms

- Leave out what context already fixes: `;`, binder types, generic arguments and number suffixes. Keep one cue such as `0u8` when the type is ambiguous.
- Write variants with a leading dot: `.Some(v)`, `.None`, `.Ok(x)`.
- Name every variant in a `match`. For one case, write `if x is .Some(v) { use(v) }`, or `let .Some(v) = x else { return }`.
- Borrow with `m.get_view(k)` when a borrow will do. `m.get(k) ?? fallback` gives a default on a miss.
- Hand owned values on with `match move x { ... }`.
- For cleanup that should run only on failure, write `errdefer close(move h)`.
- Convert numbers with `x.to_u64()` rather than a cast. Build strings with interpolation (`"hi $name"`) instead of `+`.

## Modeling states with enums

With two flags, a door can be open and locked at the same time:

```blood show
@derive(Copy) pub struct Door { pub open: bool, pub locked: bool }
```

An enum rules that out:

```blood
@derive(Copy, Eq) pub enum Door { Open, Closed, Locked }

fn can_walk_through(d: Door) -> bool {
    match d {
        .Open => true
        .Closed => false
        .Locked => false
    }
}

test "only an open door lets you through" {
    assert can_walk_through(.Open)
    assert !can_walk_through(.Locked)
}
```

## Naming

Start with `["Ada", "Bo", "Cam", "Dee"]` and take Bo out at index 1. `names.remove(1)` keeps the rest in order: Ada, Cam, Dee. `names.swap_remove(1)` fills the gap with the last name instead: Ada, Dee, Cam. Both return Bo. `swap_remove` gives up the order so it doesn't have to shift every later element, and anyone reading the call can tell from the name.

Blood's library builds names from a fixed vocabulary (the naming guide calls it the lexicon), so a name tells you what a call costs:

| Prefix or word | Meaning |
|---|---|
| `as_*` | Reads the same data another way. `as_str_view` borrows |
| `to_*` | Borrows and returns a new owned value |
| `into_*` | Consumes the receiver and reuses its storage |
| `from_*` | Builds or validates. May `fail`; there's no `try_from_*` |
| `*_into` | Writes into a destination you pass |
| `with_*` | A configured copy, for fluent setup |
| `get` | Fails with `NotFound` on a miss, and clones on a hit |
| `get_view`, `get_cloned` | `Option`; the first borrows, the second clones |
| `try_*` | A nonblocking attempt, as in `Mutex.try_with` or `Channel.try_send` |
| `take`, `pop`, `remove` | Empty a slot; shorten; remove an element |
| `finish` | Ends a builder |
| `is_*`, `has_*`, `contains` | Questions that return `bool` |

A few rules cover how names fit together:

- The path is the first word: `csv.parse_row`, `sql.Error`. Don't repeat it in the name, as in `csv.CsvParser`.
- Four type names have fixed meanings. `Error` is a recoverable failure. `Options` holds per-call choices with defaults, while `Config` holds long-lived settings. `Context` carries data for one request. Spell them out instead of writing `Opts`, `Cfg` or `Ctx`.
- Name a service with a plain noun, as in `service Fs` (never `FsService`). Name a layer for how it behaves: `std.sys.Net.Live`, `std.sys.Clock.Fixed`.
- A helper type that serves one other type goes under that type's name as a companion, as in `Record.Kind`.
- Put the representation before the encoding: `std.bytes.load_u32_le`.

`blood lint` checks names against this vocabulary if you turn it on with `{"lexicon": true}` in `blood-lint.json`.

## Casing and layout

| Thing | Case |
|---|---|
| Files, functions, fields | `snake_case` |
| Types and variants | `UpperCamel` |
| App folders and app package names | `kebab-case` |
| Test files | `*_tests.blood` |

`Package { name: "ui.desktop" }` lives in `pkg/ui/desktop` and declares `namespace ui.desktop`. Subfolders inside a package have no manifest of their own and keep the parent's namespace. [Project conventions](conventions) covers repository layout and when to split a package.

## Visibility

Mark what you export `pub` and what you hide `priv`, on items and fields. Today an unmarked item is public. Sibling files in the same package and namespace can call each other's private free functions by short name, but a private method stays in its file.

## Builder-style APIs

For a function that builds UI or another nested structure, take the builder first, options next and the body block last:

```blood show
ui.kit.card_toned(mut v, "account", .Elevated, theme) { v =>
    ui.kit.section_heading(mut v, "title", "Account", theme)
    v.text("name", name, ui.StyleId.none())
}
```

A configuration step like `with_confidence` returns a configured copy, so the base stays reusable:

```blood show
let base = std.perf.stats.VerdictConfig.default()
let ship = base.with_confidence(990).with_min_effect(30)
```

For one field, struct update reads better: `VerdictConfig { min_effect_permille: 50, ..base }`.

## Reference implementations for tuned code

When a hand-tuned kernel hides what it computes, start its file with three comment lines. They name the operation, a plain reference implementation and the test that checks the two agree:

```text
// Kernel: unescape_into uses SIMD to copy runs of non-quote bytes at once.
// Reference: pkg/csv/csv_tests.blood#ref_unescape
// Test: pkg/csv/csv_tests.blood#SIMD unescape_into matches scalar reference across short fields, lone quotes, and high bytes
```
