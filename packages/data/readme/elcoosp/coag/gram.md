# coag.gram — tape-driven EBNF derivation

`coag.gram.Grammar.parse` reads a small EBNF subset; `coag.gram.dir` / `dir_str` derive one byte
string from a `std.Tape`. See ADR-005 for why `pkg/grammar` is not reused.

## EBNF subset

```
grammar    = { production } EOF
production = IDENT "=" alt ";"
alt        = seq { "|" seq }
seq        = { repeat }
repeat     = atom [ "*" | "+" | "?" ]
atom       = "(" alt ")" | STRING | CLASS | IDENT | "ε"
```

- `IDENT`: ASCII letter or `_`, then letters/digits/`_`; the first production is the start rule.
- `STRING`: double-quoted; escapes `\\ \" \n \r \t \0`. Non-ASCII bytes are allowed.
- `CLASS`: `[` [`^`] items `]`; items are single bytes or `lo-hi` ranges; escapes
  `\\ \] \- \n \r \t \0`. Expands at parse time to the ordered byte set (0..256).
- Empty sequence / empty alternative is ε.
- `#` starts a line comment.
- Every production must have a finite derivation, otherwise `Error.Unproductive`.

## Derivation draws (pure function of the tape)

| construct | tape draw |
|---|---|
| alternative of `n` branches | `t.pick(n)` |
| `?` | 1 × `t.pick(2)` |
| `*` | 1 × `t.pick(MAX_REPEAT + 1)` ∈ 0..=8 |
| `+` | 1 × `1 + t.pick(MAX_REPEAT)` ∈ 1..=8 |
| every repeat iteration | `t.mark(len_slot, start)` (one span per iteration) |
| char-class atom | run length `t.uint_span(1, TERMINAL_RUN_CAP)` (cap 8), then one `t.pick(class.len)` per byte |
| literal string | no draw |

At `max_depth` nested rule references the derivation emits the precomputed shortest derivation
of that rule instead of recursing, so it always terminates inside the language. The output is a
pure function of the tape draws, so a recorded `bt1_` token replays byte-identically.
