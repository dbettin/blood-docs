# blood-jinja

A small, general-purpose Jinja subset interpreter written in pure Blood 0.0.19. It renders
bounded text templates from a JSON context and has no dependencies, FFI, capabilities, or
executable-code features.

The repository is a Blood workspace with one package member, `jinja/`:

- `jinja/jinja.blood` — public API, `Error`, and public limit constants.
- `jinja/syntax.blood` — template lexer, expression parser, and AST.
- `jinja/eval.blood` — bounded evaluator.
- `jinja/jinja_tests.blood` — rendering, error and limit tests.
- `Makefile` — `check`, `test`, `test-debug`, `lint`, and `clean` targets.

## Public API

```blood
namespace jinja

pub struct Error {
    pub message: str
}

pub fn render(template: str, context: std.json.Value) -> str fails { Error }
```

`render` requires a JSON object at the context root. Missing variables, missing
fields and unsupported syntax return a `jinja.Error` with a `message`.

```blood
let context = std.json.decode<std.json.Value>(
    "{\"messages\":[{\"role\":\"user\",\"content\":\"Hi\"}]}"
)?
let output = try {
    jinja.render(template, context)?
} catch {
    jinja.Error { message } => {
        // handle the parse/runtime/limit error
        ""
    }
}
```

### Using the package from another workspace

Blood 0.0.19 workspace members must be directories inside the consuming workspace. Copy or
vendor `jinja/` into that workspace, list it as a member, and depend on it by name:

```blood
// workspace.blood
Workspace {
    members: ["app", "jinja"]
}
```

```blood
// app/package.blood
Package {
    name: "app"
    entry: "app.main"
    deps: [Dep { name: "jinja" }]
}
```

No capability grants, FFI flags, or services are needed. A dependency using
`source: .Path { path: "..." }` must point at a directory that is also a workspace member.

## Quick start

Requirements: Blood 0.0.19 at `~/.blood/bin/blood` (override with `make BLOOD=/path/to/blood ...`).

```sh
make check       # blood check jinja
make test        # blood test jinja --release (17 tests)
make test-debug  # blood test jinja (debug engine)
make lint        # blood lint jinja
make clean       # remove build/test caches
```

## Supported template subset

### Template syntax

| Form | Meaning |
|---|---|
| Text | Emitted literally. |
| `{{ expr }}` | Evaluate `expr` and emit its scalar text. |
| `{# comment #}` | Removed; the contents are never parsed or evaluated. |
| `{% if expr %}...{% elif expr %}...{% else %}...{% endif %}` | Conditional; `elif` and `else` are optional. `if`/`elif` may nest arbitrarily within the depth limit. |
| `{% for name in expr %}...{% else %}...{% endfor %}` | Loop over a JSON array or object; `else` is optional and runs only when the sequence is empty. |

Whitespace control: a `-` immediately after an opening delimiter (`{{-`, `{%-`, `{#-`)
strips ASCII whitespace (`space`, `tab`, `LF`, `CR`, `VT`, `FF`) from the end of the preceding
text. A `-` immediately before a closing delimiter (`-}}`, `-%}`, `-#}`) strips that whitespace
from the start of the following text. The `+` marker is not supported and is rejected.

The `for` loop:

- Iterates arrays in order, binding `name` to each element.
- Iterates objects by member name (keys as strings), in their stored order.
- Does **not** iterate strings, numbers, booleans, or null; those are errors.
- Searches loop variables from innermost to outermost, so nested loops can see outer loop
  variables and an inner target may shadow an outer one. `loop` cannot be a loop variable.
- Supports only a single identifier target; tuple unpacking (`for k, v in ...`) is rejected.
- Executes the `else` body when the iterable is empty (empty array or empty object).

Inside a loop, `loop` is an object with these fields:

| Field | Value |
|---|---|
| `loop.index` | 1-based iteration number |
| `loop.index0` | 0-based iteration number |
| `loop.revindex` | Iterations remaining including this one |
| `loop.revindex0` | Iterations remaining after this one |
| `loop.first` | `true` on the first iteration |
| `loop.last` | `true` on the last iteration |
| `loop.length` | Total number of items in the loop |

In nested loops, `loop` always refers to the innermost active loop.

### Expressions

Literals:

- Strings: single- or double-quoted, with escapes `\\`, `\'`, `\"`, `\n`, `\r`, `\t`, `\b`,
  `\f`, `\/`, and `\uXXXX` (including surrogate pairs). Unknown escapes are errors.
- Numbers: unsigned integer, decimal, or exponent spelling (`12`, `1.50`, `1e3`). A leading
  sign is unary `+`/`-`; `.5` is not accepted. Context/literal numbers emit their exact text
  until used in arithmetic.
- Booleans: `true`, `false`, `True`, `False`.
- Null: `none`, `None`, `null`.
- Lists: `[expr, expr, ...]`, optional trailing comma. Lists can be iterated, compared, tested
  for membership, and used in boolean contexts; they cannot be emitted directly.

Variables and lookup:

- Identifiers are ASCII `[A-Za-z_][A-Za-z0-9_]*`.
- `a.b.c` looks up object members only (including loop variables and `loop` metadata).
- Missing variables, missing fields, or field lookup on a non-object fail with an error.
- There are no bracket subscripts or slices.

Operators, from highest to lowest precedence:

| Precedence | Operators | Notes |
|---|---|---|
| 1 | `.field` | Object member lookup; chains left to right. |
| 2 | unary `+`, `-` | Numeric; `not` is lower than comparisons. |
| 3 | `*`, `/`, `//`, `%` | Numeric. `/` is true division, `//` floors, `%` is floored modulo. Division by zero is an error. |
| 4 | `+`, `-` | Numeric, except `+` also concatenates two strings. |
| 5 | `~` | Converts both scalar operands to text (same rules as output) and concatenates. |
| 6 | `==`, `!=`, `<`, `<=`, `>`, `>=`, `in`, `not in` | Comparisons can be chained: `1 < n < 10`. |
| 7 | `not` | Boolean negation. |
| 8 | `and` | Short-circuit; returns the left operand when falsy, otherwise the right operand. |
| 9 | `or` | Short-circuit; returns the left operand when truthy, otherwise the right operand. |

Parentheses group expressions. Detailed semantics:

- Arithmetic converts operands to IEEE-754 `f64` and rejects non-finite results. Computed
  numbers use the shortest round-trip decimal spelling, without a trailing `.0` for integral
  results (`2 + 2` renders as `4`). Booleans are not numbers, and strings do not multiply.
- `+` accepts two numbers or two strings; mixed types are an error.
- `~` and `+` on strings are limited to `MAX_OUTPUT_BYTES` per result.
- Equality: numbers compare numerically (`1 == 1.0` is true); strings and booleans compare by
  value; null equals null; lists compare element-wise; objects compare by members ignoring
  member order. Different types are unequal.
- Ordering `<`, `<=`, `>`, `>=` accepts number/number or string/string (lexicographic UTF-8),
  and errors on mixed types or other types.
- `in` / `not in`: list membership uses equality, object membership checks string keys, and
  string membership checks a string substring. Any other right operand is an error.

### Values, truthiness, and output

Truthiness matches common Jinja/Python rules: null, `false`, numeric zero, empty strings, empty
lists, and empty objects are falsy; everything else is truthy.

Output text conversion:

| Value | Output |
|---|---|
| String | The string itself |
| Number | Exact context/literal text, or computed decimal spelling |
| Boolean | `True` or `False` |
| Null | `None` |
| Array or object | Error: cannot be rendered directly |

There is no HTML autoescaping. Output is literal text and is never re-parsed as a template, so
a string value containing `{{ ... }}` or `{% ... %}` is emitted verbatim.

### The chat-style template from the requirement

With real newlines, this template:

```text
<|startoftext|>{% for m in messages %}<|im_start|>{{ m.role }}
{{ m.content }}<|im_end|>
{% endfor %}<|im_start|>assistant
```

renders, for example:

```json
{
  "messages": [
    { "role": "system", "content": "Be brief." },
    { "role": "user", "content": "Hi" }
  ]
}
```

to:

```text
<|startoftext|><|im_start|>system
Be brief.<|im_end|>
<|im_start|>user
Hi<|im_end|>
<|im_start|>assistant
```

An empty `messages` array still leaves the trailing assistant prefix. The package contains no
model-specific code; the template above is exercised as a normal test case.

## Bounds

All limits are public constants in `jinja` and are enforced with `jinja.Error`:

| Constant | Value | Limit |
|---|---|---|
| `MAX_TEMPLATE_BYTES` | `1_048_576` (1 MiB) | Template source length in UTF-8 bytes. |
| `MAX_OUTPUT_BYTES` | `262_144` (256 KiB) | Cumulative emitted output bytes; also the maximum size of one string concatenation result. |
| `MAX_STEPS` | `100_000` | Evaluation ticks: executed template nodes, evaluated expression nodes, and loop overhead. |
| `MAX_ITERATIONS` | `10_000` | Total loop iterations across all loops in one `render` call (nested loops share the budget). |
| `MAX_DEPTH` | `64` | Template block nesting, expression parse nesting, expression evaluation depth, and recursive value comparison depth. |

The context is trusted, already-parsed `std.json.Value` data supplied by the caller; the
renderer performs no JSON parsing, I/O, reflection, or execution. Template control flow,
loop iterations, expression evaluation, recursion, and emitted output are bounded by the
constants above; reading or copying one selected context value costs time proportional to
that value's size.

## Errors and rejected features

Errors use `Error { message }`. Syntax errors name the line and column of the tag where the
problem was found (columns are 1-based and count Unicode scalar values); runtime expression
errors in `{{ ... }}`, `if`/`elif`, and `for` tags are reported with the enclosing tag's
location. Limit errors name the limit that was reached.

The following are intentionally outside the subset and fail rather than being approximated:

- Statements other than `if`/`elif`/`else`/`endif` and `for`/`else`/`endfor`, for example
  `set`, `with`, `macro`, `call`, `filter`, `block`, `extends`, `include`, `import`, `from`,
  `raw`, `do`, `trans`, `break`, and `continue` (reported as unsupported statements).
- Filters (`|`), tests (`is ...`), function/method calls (`f(...)`), subscripting/slicing
  (`x[0]`), tuple-unpacking loop targets, loop filters (`for x in xs if ...`), recursive loops,
  inline conditional expressions (`a if cond else b`), object literals, exponentiation (`**`),
  and assignment (`=`) inside expressions.
- Whitespace-control `+` markers, custom delimiters, autoescaping, async, custom extensions,
  and Jinja's non-strict `Undefined`.

Unsupported features recognized by the parser report an explicit `unsupported feature` or
`unsupported statement` message. Other malformed input reports a syntax, lookup, or type error.

## Tests

`jinja/jinja_tests.blood` contains 17 tests covering:

- The exact chat-style template (including empty messages), literal/render behavior, dotted
  lookups, nested data, and rendering without mutating the context.
- `if`/`elif`/`else`, truthiness, comparisons, chained comparisons, short-circuit `and`/`or`,
  membership, arithmetic, string concatenation, and list literals.
- Loop metadata, `for ... else`, nested loops, shadowing, object iteration, comments, and
  whitespace trimming.
- Missing variables/fields, type errors, non-object contexts, bad escapes, malformed tags and
  blocks, unsupported statements/features, and every published bound.
