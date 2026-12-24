# quakec

QuakeC: reads it, checks it and writes it. The compiler and the translators share it.

```text
let file = quakec.parse("defs.qc", source)?     // one file's syntax tree
let problems = quakec.check(files)              // names and types, in progs.src order
let text = file.to_source()                     // parses to the same tree again
```

| File | |
|---|---|
| [syntax.blood](syntax.blood) | The syntax tree |
| [lex.blood](lex.blood) | Splits source into tokens, `$frame` lines among them |
| [parse.blood](parse.blood) | Builds the tree |
| [check.blood](check.blood) | Checks names and types |
| [scope.blood](scope.blood) | Which declaration a name means, for the checker and the compiler |
| [print.blood](print.blood) | Writes a tree back as QuakeC |
| [project.blood](project.blood) | Reads `progs.src`, which lists a program's files |
| [entry.blood](entry.blood) | The functions that an engine calls |
| [files.blood](files.blood) | Reads source files, and writes what's made from them |
| [number.blood](number.blood) | Reads and writes numbers |
| [diagnostic.blood](diagnostic.blood) | What's wrong, and where |

It takes the language of id's compiler, `qcc`, with its quirks: `&` binds like `*`, `a = b && c` is
`(a = b) && c`, and a call with no arguments isn't counted. The extensions of later compilers, such
as `fteqcc`, aren't taken yet.
