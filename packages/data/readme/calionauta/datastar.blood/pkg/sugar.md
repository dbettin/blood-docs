# datastar.sugar

Optional **Sugar Extensions** (following the [Datastar SDK ADR](https://github.com/starfederation/datastar/blob/develop/sdk/ADR.md) principle of a minimal core plus opt-in extensions).

Each helper emits standard core attributes (`data-init`, `data-effect`, `style`) and browser Web API snippets for common UI patterns when you are working with the MIT Datastar bundle.

> If you want first-class reactive attributes with full semantics and zero manual glue (`data-persist`, `data-query-string`, `data-animate`, `@clipboard`, `@fit`, `@intl`, and more), consider supporting Star Federation by licensing [Datastar Pro](https://data-star.dev/pro).

## Installation

```sh
blood pkg add github:calionauta/datastar.blood@v0.10.1 --name datastar.sugar --path pkg/sugar
blood pkg lock
```

Or in `package.blood`:

```blood
Dep {
    name: "datastar.sugar"
    source: .Git { url: "https://github.com/calionauta/datastar.blood.git", tag: "v0.10.1", path: "pkg/sugar" }
    caps: []
}
```

## Helpers

Every fallible helper returns `fails { datastar.DatastarError }` and rejects empty expressions, empty keys/params, impossible `fit` ranges, invalid JSON options, and empty CSS identifiers.

| Helper | Emits |
| --- | --- |
| `persist_signal(sig, key)` / `persist(sig)` | `data-init` + `data-effect` over `localStorage` |
| `query_string_signal(sig, param)` | `data-init` + `data-effect` over `URLSearchParams` |
| `replace_url(expr)` / `replace_url_once(url)` | `data-effect` / `data-init` calling `history.replaceState` |
| `scroll_into_view()` / `scroll_into_view_smooth()` | `data-init` calling `el.scrollIntoView(...)` |
| `match_media_signal(sig, query)` | `data-init` with `window.matchMedia` + change listener |
| `view_transition(name)` | `style="view-transition-name: ..."` (sanitized ident) |
| `on_raf(expr)` | `data-init` with `requestAnimationFrame` loop |
| `on_resize(expr)` | `data-init` with `ResizeObserver` on `el` |
| `animate_style(prop, expr, ms)` | `data-effect` driving a CSS transition on `el` |
| `custom_validity(expr)` | `data-effect` calling `el.setCustomValidity(...)` |
| `clipboard(expr)` | `navigator.clipboard.writeText(...)` expression |
| `fit(expr, in_min, in_max, out_min, out_max)` | clamped linear interpolation expression |
| `intl_number(expr, locale, json)` / `intl_datetime(...)` | `Intl.NumberFormat` / `Intl.DateTimeFormat` expression |

Two helpers are lightweight approximations rather than equivalents of full Datastar Pro attributes: `animate_style` transitions one CSS property, and `persist_signal` / `query_string_signal` operate on one signal at a time.

## License

MIT License — see root [LICENSE](../../LICENSE).
