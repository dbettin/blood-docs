# krew

**krew** (Polish for _Blood_) is a Polish preprocessor for the [Blood](https://blood-lang.org/) programming language — inspired by [phaux/rdza](https://github.com/phaux/rdza) (Polish Rust).

Every keyword, attribute, and common prelude type is translated literally into Polish, and **the preprocessor itself is written in Blood**.

```blood
przestrzeń witaj

publiczny funkcja powitaj(kogo: ciąg) -> ciąg {
    "Cześć, $kogo! Krew działa.\n"
}

publiczny funkcja główna() potrzebuje { std.sys.Stdio } zawodzi { std.sys.IoError } {
    niech napis = powitaj("Polska")
    std.sys.Stdio.write_out(napis)?
}

test "wita po polsku" {
    sprawdź powitaj("Świat") == "Cześć, Świat! Krew działa.\n"
}
```

You can freely mix Polish and English Blood in the same file — anything not in the keyword table is passed through verbatim.

## What it handles

`krew` uses a UTF-8-aware lexer (not naive find-and-replace), so it properly handles:

- Polish diacritics (`ą ć ę ł ń ó ś ź ż Ą Ć Ę Ł Ń Ó Ś Ź Ż`)
- Line and doc comments (`//`, `///`) — preserved verbatim
- Regular and block strings (`"..."`, `"""..."""`) — literal text preserved, `${...}` interpolation expressions translated, `$$` respected
- Raw strings (`r"..."`, `r#"..."#`, ...) — preserved verbatim
- Byte strings (`b"..."`) and char literals (`'...'`) — preserved verbatim
- Escaped identifiers (`r#ident`) — never translated
- Attributes (`@wyprowadź` → `@derive`, etc.)
- Bidirectional translation: `.krew` → `.blood` **and** `--reverse` (`.blood` → `.krew`)

## Build

Requires [Blood](https://blood-lang.org/) (`0.0.19+`):

```sh
blood check
blood test
blood lint
blood build -o krew
```

## Usage

```text
krew [FILE]                 Preprocess Krew (.krew) to Blood (.blood) on stdout
krew [FILE] -o OUT          Write output to OUT
krew -r, --reverse [FILE]   Translate Blood (.blood) to Krew (.krew)
krew --keywords             Print the full Polish <-> English keyword table
krew -h, --help             Show this help message
krew -V, --version          Show version
```

When `FILE` is omitted or `-`, `krew` reads from stdin:

```sh
./krew examples/witaj.krew -o main.blood
./krew < examples/ksztalty.krew | ./krew --reverse
./krew --keywords
```

See [examples/witaj.krew](examples/witaj.krew) and [examples/ksztalty.krew](examples/ksztalty.krew) for complete runnable examples.

## Keyword table

Every mapping in [keywords.blood](keywords.blood) is strictly 1-to-1, so `--reverse` round-trips cleanly.

### Keywords

| Krew (Polish) | Blood (English) |
|---|---|
| `przestrzeń` | `namespace` |
| `publiczny` | `pub` |
| `prywatny` | `priv` |
| `struktura` | `struct` |
| `wyliczenie` | `enum` |
| `liniowy` | `linear` |
| `cecha` | `trait` |
| `implementacja` | `impl` |
| `typ` | `type` |
| `stała` | `const` |
| `funkcja` | `fn` |
| `usługa` | `service` |
| `warstwa` | `layer` |
| `wiązka` | `bundle` |
| `domyślny` | `default` |
| `zewnętrzny` | `extern` |
| `test` | `test` |
| `niech` | `let` |
| `zmienny` | `mut` |
| `przenieś` | `move` |
| `widok` | `view` |
| `dynamiczny` | `dyn` |
| `gdzie` | `where` |
| `jeśli` | `if` |
| `inaczej` | `else` |
| `dopasuj` | `match` |
| `jest` | `is` |
| `pętla` | `loop` |
| `dopóki` | `while` |
| `dla` | `for` |
| `w` | `in` |
| `przerwij` | `break` |
| `kontynuuj` | `continue` |
| `zwróć` | `return` |
| `potrzebuje` | `needs` |
| `zawodzi` | `fails` |
| `dostarcz` | `provide` |
| `spróbuj` | `try` |
| `złap` | `catch` |
| `zawiedź` | `fail` |
| `odłóż` | `defer` |
| `odłóż_błąd` | `errdefer` |
| `wymaga` | `requires` |
| `zapewnia` | `ensures` |
| `od` | `from` |
| `sprawdź` | `assert` |
| `prawda` | `true` |
| `fałsz` | `false` |
| `się` | `self` |
| `Siebie` | `Self` |
| `zakres` | `scope` |
| `rozgałąź` | `fork` |
| `wszystkie` | `all` |
| `wyścig` | `race` |
| `wyścig_ok` | `race_ok` |

### Attributes (after `@`)

| Krew (Polish) | Blood (English) |
|---|---|
| `@wyprowadź` | `@derive` |
| `@reprezentacja` | `@repr` |
| `@wyrównaj` | `@align` |
| `@wbudowany` | `@inline` |
| `@eksportuj` | `@export` |
| `@cel` | `@target` |
| `@przepełnienie` | `@overflow` |
| `@budżet` | `@budget` |
| `@zapieczętowany` | `@sealed` |
| `@preludium` | `@prelude` |

### Prelude types, variants & builtins

| Krew (Polish) | Blood (English) |
|---|---|
| `Opcja` | `Option` |
| `Jakiś` | `Some` |
| `Żaden` | `None` |
| `Wynik` | `Result` |
| `Dobrze` | `Ok` |
| `Źle` | `Err` |
| `Wektor` | `Vec` |
| `Mapa` | `Map` |
| `Zbiór` | `Set` |
| `Pudełko` | `Box` |
| `Kolejność` | `Ordering` |
| `NieZnaleziono` | `NotFound` |
| `Równe` | `Eq` |
| `Porządek` | `Ord` |
| `Skrót` | `Hash` |
| `Pokaż` | `Show` |
| `Domyślny` | `Default` |
| `Kopia` | `Copy` |
| `Klonuj` | `Clone` |
| `Porzuć` | `Discard` |
| `ciąg` | `str` |
| `logiczny` | `bool` |
| `debuguj` | `dbg` |
| `główna` | `main` |

> Tip: if you ever need a literal identifier named `w` or `od`, escape it as `r#w` / `r#od`.

## Inspiration

- [phaux/rdza](https://github.com/phaux/rdza) — Polish Rust
- [blood-lang.org](https://blood-lang.org/) — the Blood programming language
