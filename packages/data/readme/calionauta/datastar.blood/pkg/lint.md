# datastar.lint

Optional test-time linter for Datastar v1 HTML markup and SSE payloads (`deps: [datastar]`, `caps: []`). Ships as a separate workspace subpackage so production builds pay zero compile cost.

## Installation (`test_deps`)

```sh
blood pkg add github:calionauta/datastar.blood@v0.10.1 --name datastar.lint --path pkg/lint --test
blood pkg lock
```

Or in `package.blood`:

```blood
test_deps: [
    Dep {
        name: "datastar.lint"
        source: .Git { url: "https://github.com/calionauta/datastar.blood.git", tag: "v0.10.1", path: "pkg/lint" }
        caps: []
    }
]
```

## Usage

```blood
let cfg = datastar.lint.LintConfig {
    allowed_data_attrs: ["data-custom", "data-tl-*"],
    allows: [
        datastar.lint.LintAllow {
            code: "CLIENT_BOUND_SIGNAL_WRITTEN",
            target: "draft",
            reason: "clear submitted draft",
        },
    ],
}
let findings = datastar.lint.lint_exchange(page_html, sse_body, cfg)
datastar.lint.assert_no_errors(findings)?
```

Use `datastar.lint.assert_clean(findings)?` to fail on warnings as well as errors.

## Rules (31 codes)

- **HTML attributes & events:** `UNKNOWN_ATTR`, `UNKNOWN_ATTR_TYPO` (Levenshtein suggestion), `KEY_NOT_ALLOWED`, `INVALID_MODIFIER`, `PRO_ATTR` (`strict_pro: true` promotes to error; points to [Datastar Pro](https://data-star.dev/pro) or optional `datastar.sugar`), `FOREIGN_ATTR`, `INLINE_JS_HANDLER`, `ON_INIT_NO_EVENT`, `ON_LOAD_NO_EVENT`, `ON_DOM_CONTENT_LOADED_NO_EVENT`, `ON_RESIZE_NO_EVENT`, `ON_HASHCHANGE_NO_EVENT`, `PATCH_ELEMENTS_NO_ID`, `BIND_NO_NAME`, `BIND_NON_FORM`, `FORM_SUBMIT_MISSING`, `INDICATOR_AFTER_INIT`.
- **Security & native HTML targets:** `UNSAFE_URL_ATTR` (decodes ASCII HTML entities before scheme checks; allows exact `data:image/*` on `<img>`/`<link>`), `UNSAFE_SRCDOC`, `ORPHAN_HTML_TARGET` (full documents only).
- **SSE & cross-reference:** `PATCH_ELEMENTS_NO_TARGET`, `PATCH_SELECTOR_EMPTY`, `PATCH_SIGNALS_NOT_OBJECT`, `EXECUTE_SCRIPT_EMPTY`, `CROSSREF_ORPHAN_SELECTOR`, `CLIENT_BOUND_SIGNAL_WRITTEN` (allows `onlyIfMissing: true`).
- **Suppression & config policy:** `SUPPRESS_UNKNOWN_CODE`, `SUPPRESS_NO_REASON`, `SUPPRESS_BLOCKED` (silent-failure and security rules cannot be suppressed), `SUPPRESS_UNUSED`, `ALLOW_REDUNDANT_CORE`.

## Outputs & Agent Help

- `format_findings(findings)` — human- and LLM-readable diagnostics with `fix:` guidance.
- `findings_to_json(findings)` — JSON array where each entry includes `"help"`.
- `code_help(code)` — detailed explanation and fix for one diagnostic code.
- `known_codes()` — all 31 diagnostic codes.

## License

MIT License — see root [LICENSE](../../LICENSE).
