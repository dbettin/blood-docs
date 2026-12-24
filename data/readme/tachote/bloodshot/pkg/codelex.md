# codelex

Highlights source code in 125 languages, one line at a time. Blood's own `syntax` package covers ten of
them; `codelex` uses it for those and adds the rest with the same types. It is pure Blood (`caps: []`).

```sh
blood pkg add github:tachote/bloodshot@v0.1.0 --name codelex --path pkg/codelex
blood pkg add syntax
```

`syntax` is there for the names of its types, `syntax.Span` and `syntax.Tone`.

```blood
let language = codelex.from_path("src/server.go") ?? "text"
let h = codelex.Highlighter.new(language)
for line in source.split("\n") {
    let spans: Vec<syntax.Span> = []
    h.line(line, mut spans)
    for s in spans {
        if s.tone is .Keyword { mark(line[s.start..s.end]) }
    }
}
```

Give the lines in order: the highlighter remembers open strings, comments and code fences. Spans come
sorted and never overlap, and a byte no span covers is plain text.

- `codelex.resolve(name)` turns a name, an alias or an extension into the language's name: `"ts"` is `"typescript"`.
- `codelex.from_path(path)` and `codelex.from_shebang(line)` guess the language.
- `codelex.languages()` lists them all.

## How exact it is

It is a lexer, not a parser: it goes by spelling and by neighbouring characters. It is right about
strings, comments, numbers and keywords in ordinary code, and guesses types and functions. Unusual
constructs, such as heredocs or nested template strings, can get the wrong color.
