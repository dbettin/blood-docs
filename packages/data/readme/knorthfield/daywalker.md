# Daywalker

An HTML template language for [Blood](https://blood-lang.org): components as in Laravel's Blade, expressions as in Blood.
Pure Blood, with no capabilities and no dependencies.

> **Early software.** Blood is pre-alpha, and this language can change without notice.
> [Coagulate](https://github.com/knorthfield/coagulate), our static site generator, uses it.

A component, `components/button.html`:

```html
@props {
    href: str
    color: str = "gray"
    icon: Option<str>
}
@let tone = match color {
    "red" => "bg-red-200 text-red-700"
    "blue" => "bg-blue-200 text-blue-700"
    _ => "bg-stone-200 text-stone-700"
}

<a href="{{ href }}" {{ attributes.class("rounded-lg ${tone}") }}>
    @if icon is .Some(name) { <x-icon {name} /> }
    {{ slot }}
</a>
```

A page:

```html
<x-layout title="Notes">
    @for note in notes.filter { note => !note.is_private } {
        <h2>{{ note.title }}</h2>
        <time>{{ note.date.format("j F Y") }}</time>
        <p>{{ note.summary ?? "No summary" }}</p>
    } @else {
        <p>There are no notes.</p>
    }

    <x-button href="/notes/" color="red" target="_blank">All notes</x-button>
</x-layout>
```

A mistake is a fault with the file, the line and what to write:

```
components/card.html:3: <x-button> has no property "colour"; did you mean "color"?
pages/index.html:7: "count" of <x-card> needs i64, and got a str: write {2}, not "2"
pages/index.html:9: "titel" has no value; did you mean "title"?
```

## Use it

```sh
blood pkg add github:knorthfield/daywalker@v0.4.1
```

```blood
let templates = daywalker.Templates.new()
templates.add(daywalker.parse("components/layout.html", "<title>{{ title }}</title>{{ slot }}".to_owned())?)
templates.add(daywalker.parse("hello.html", source)?)
templates.check()?
let html = templates.render("hello.html", globals, page)?
```

Daywalker reads no files: you give it the source of each template, with its path as the name. `check` finds a component that does
not exist, and a wrong or missing property, also in a part that no page shows. `globals` is a dict, and all templates see its
members. `page` is the data of this page. `Value.from_json` makes a value from JSON.

## Output

| Write | Result |
|---|---|
| `{{ title }}` | The value, with HTML escapes |
| `{{ html.raw() }}` | The value as HTML. Only for HTML that you trust |
| `{{-- a comment --}}` | Nothing |
| `@@if` | The text `@if` |
| `@raw { .. }` | All between the braces, as it is |

An `@` is special only before a word of this page. CSS (`@media`), JSON-LD (`"@type"`), email addresses and Alpine attributes (`@click`)
are text.

## Directives

```html
@if user.is_admin { .. } @else if user.age > 17 { .. } @else { .. }
@if page.image is .Some(image) { <img src="{{ image }}" alt=""> }

@for note in notes { .. } @else { .. }        {{-- the else is for an empty list --}}
@for (name, value) in dict { .. }
@break
@continue

@match page.kind {
    "note" | "article" => { .. }
    _ => { .. }
}

@let total = 0
@set total = total + 1                        {{-- changes the name from @let, also from inside a loop --}}
@let box { <b>Some HTML</b> }

<li @class { "item", "is-current": is_current }>

@push("scripts") { <script src="/a.js"></script> }
@stack("scripts")                             {{-- can be before the @push, for example in the head --}}
@once { .. }                                  {{-- one time for each page --}}
```

- `@class` prints nothing when no class applies.
- In a loop: `loop.index` (from 0), `loop.number` (from 1), `loop.len`, `loop.is_first`, `loop.is_last`.
- A directive that is alone on its line leaves no empty line. In `{ text }`, the spaces next to the braces are not output.
- The braces in the text of a block must be in pairs, as in CSS and JavaScript. For a single one, write `{{ "}" }}`.

## Components

`<x-button>` is `components/button.html`, and `<x-nav.item>` is `components/nav/item.html`. A layout is a component with a slot.

| In the tag | Meaning |
|---|---|
| `title="Notes"` | A text. `{{ }}` works in it |
| `count={3}` | A value: a number, a list, an expression |
| `{title}` | The same as `title={title}` |
| `disabled` | The same as `disabled={true}` |
| `{..attributes}` | All members of a dict, or the attributes that this component got |

- `@props` gives the names, the types and the default values. The types are `str`, `i64`, `f64`, `bool`, `Html`, `Dict`, `Value`,
  `Vec<..>` and `Option<..>`. An `Option` can be absent, and is then `.None`.
- `{{ slot }}` is the content of the tag. For more slots, add a property with the type `Html` or `Option<Html>`, and fill it with
  `<x-slot:footer> .. </x-slot>`.
- All other attributes are in `attributes`. `{{ attributes }}` prints them. `attributes.class("a")` adds a class before that of the
  caller, `attributes.default("type", "button")` adds one that is absent, and `attributes.without("id")` removes one. A component that does
  not use `attributes` accepts only its properties.
- An attribute with the value `false` or `.None` is not printed.
- A component sees its properties, `page` and the globals, and not the names of the template that uses it.
- `<x-dynamic component={name} />` is for a name that you only know at that moment.

## Expressions

As in Blood: `"a $name and ${note.title}"`, `1`, `1.5`, `true`, `.None`, `[1, 2]`, `{ name: "Ann" }`, `a.b`, `a[0]`, `a["b"]`, `+ - * / %`,
`== != < <= > >=`, `&& || !`, `0..5`, `1..=5`, `a ?? b`, `x is .Some(name)`, `x is "a" | "b"`, `if a { b } else { c }`, and
`match x { 1 => "one", n if n > 9 => "many", _ => "some" }`.

- A condition must be `true` or `false`. For a member that can be missing, write `page.draft ?? false`.
- To print a missing value is a fault. `??` and `is` accept a missing member, but not a name that does not exist.
- Two whole numbers give a whole number: `7 / 2` is 3. Write `7 / 2.0` or `a.to_f64() / b`.
- `$$` is a dollar in a text. An expression in `@let` ends at the end of its line. `//` starts a comment.

## Methods

| For | Methods |
|---|---|
| All | `to_str()`, `to_json(indent)`, `raw()` |
| Lists | `len()`, `is_empty()`, `contains(x)`, `first()`, `last()`, `get(i)`, `take(n)`, `skip(n)`, `reversed()`, `sorted()`, `unique()`, `concat(list)`, `join(text)`, `sum()`, `min()`, `max()`, `chunks(size)`, `columns(number)` |
| Lists, with a closure | `filter { x => .. }`, `map`, `any`, `all`, `find`, `sorted_by_key`, `min_by_key`, `max_by_key`, `unique_by_key`, `group_by` (a list of `(key, items)`) |
| Text | `len()`, `is_empty()`, `contains(a)`, `starts_with(a)`, `ends_with(a)`, `lower()`, `upper()`, `title()`, `capitalize()`, `trim()`, `trim_start()`, `trim_end()`, `replace(a, b)`, `replace_first(a, b)`, `replace_last(a, b)`, `split(separator)`, `take(n)`, `skip(n)`, `truncate(characters, end)`, `truncate_words(words, end)`, `word_count()`, `wrap(width)`, `indent(width)`, `pad_start(width)`, `pad_end(width)`, `center(width)`, `strip_tags()`, `line_breaks()`, `link_urls()`, `percent_encode()`, `percent_decode()`, `base64_encode()`, `base64_decode()`, `to_i64()`, `to_f64()` |
| Dates | `format("j F Y")`, for text such as `2026-12-24` or `2026-12-24T09:30:00Z`, with the letters of PHP |
| Numbers | `abs()`, `floor()`, `ceil()`, `round()`, `round(decimals)`, `fixed(decimals)`, `min(n)`, `max(n)`, `to_f64()`, `to_i64()`, `file_size()` |
| Dicts | `len()`, `contains(name)`, `get(name)`, `keys()`, `values()`, `entries()`, `with(name, value)`, `without(name)`, `to_attributes()` |

A method never changes its value: `sorted()` gives a new list. `get`, `find` and `first` give `.None` or a missing value when there is
nothing, thus use `??` or `is .Some(x)`.

There are no random values and no current time: the same input always gives the same output.

## Security

Daywalker escapes the output for HTML text and for attributes in quotes. It does not know about JavaScript, CSS
or URLs, and it does not stop a `javascript:` link. Use it with templates and data that you trust. For data from
visitors, use an engine that escapes for each context.

## Work on it

```sh
blood check && blood lint && blood test
```

`language_tests.blood` has a test for each feature and for each fault text. The parser is in `parser.blood` (text, directives, components) and
`parse_expression.blood`. A new method needs a row in `METHODS`, its code, a test, and its name in this file.

The versions 0.1 to 0.3 of this repository are an older engine with the syntax of Jinja2, with the names Transfusion and Stigmata.

## Licence

[MIT](LICENSE)
