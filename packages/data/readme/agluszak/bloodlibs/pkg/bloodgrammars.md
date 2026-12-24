# bloodgrammars

Parse C, Ruby and Rust into concrete syntax trees with
[tree-sitter](https://tree-sitter.github.io/) and its official grammars.

**This package runs native code.** It compiles the tree-sitter library, three
generated parsers and a small C adapter, so add it with `--allow-ffi` and
provide `bloodgrammars.Native` at a root. It needs no host capabilities.
Building needs Clang 16 or later, like any Blood program.

```blood
test "find the functions that a C file calls" {
    provide { bloodgrammars.Native } {
        let c = bloodgrammars.language(.C)
        let source = "int main(void) { return add(1, 2); }"
        let tree = c.parse(source)?
        let call = c.kind("call_expression") ?? (fail bloodgrammars.ParseError.Native)
        let function = c.field("function") ?? (fail bloodgrammars.ParseError.Native)
        for i in 0..tree.nodes.len() {
            if tree.nodes[i].kind != call { continue }
            let name = tree.child(i, function) ?? continue
            assert std.bytes.eq(tree.nodes[name].text(source), "add")
        }
    }
}
```

## API

- `language(grammar)` loads `.C`, `.Ruby` or `.Rust` with the names of its
  kinds and fields. Load each grammar once.
- `Language.parse(source)?` returns a `Tree`. The source can be any bytes
  below 4 GiB. The parser reads UTF-8.
- `Tree.nodes` holds every visible node in source order, each before its
  children. A loop over the list visits the whole tree. `subtree_end(i)` is
  the index after the last descendant, so it also skips to the next sibling.
- `Tree.children(i)` lists the direct children and `Tree.child(i, field)`
  finds one by field.
- `Node` has its `kind`, its `field` in the parent, and the `start` and `end`
  byte offsets. `text(source)` returns the covered bytes.
- `Language.kind`, `token` and `field` turn names into numbers, once per
  program. `kind_name` and `field_name` turn numbers into names.
- `Language.expression(tree)` prints the named nodes as an S-expression.

## Syntax errors

A syntax error does not make `parse` fail. The tree contains an `ERROR` node
around skipped text or an empty node with `is_missing()`. `has_error()` on the
root tells whether the source has any error. Macros often cause errors in
valid C, because the grammar doesn't expand them. The rest of the tree is
still usable.

`parse` fails for sources that are too large. The parser has no time limit, so
bound the size of untrusted input.

## Why not Blood's tree_sitter package

Blood's `tree_sitter` package is a runtime without grammars. In 0.0.22 only
its built-in JavaScript scanner can handle tokens that need code, which Ruby
and Rust also do. It also recovers from syntax errors differently, so C files
with errors would give different trees.

## Verification

`blood run compare_grammars.main` downloads the four pinned upstream archives
with `curl`, verifies their SHA-256 digests and checks two things:

- Every file under `vendor/` is byte for byte the upstream file.
- All 526 cases of the three grammars' own test suites give the expected tree.

To update a grammar, replace its files under `vendor/` with those of the new
tag, change the tag and digest in the comparison program, and run it.

| Vendored project | Version |
| --- | --- |
| [tree-sitter](https://github.com/tree-sitter/tree-sitter) | 0.27.0 |
| [tree-sitter-c](https://github.com/tree-sitter/tree-sitter-c) | 0.24.2 |
| [tree-sitter-ruby](https://github.com/tree-sitter/tree-sitter-ruby) | 0.23.1 |
| [tree-sitter-rust](https://github.com/tree-sitter/tree-sitter-rust) | 0.24.2 |

## License

[MIT](../../LICENSE). The vendored projects are also under the MIT license.
Their notices are next to their sources.
