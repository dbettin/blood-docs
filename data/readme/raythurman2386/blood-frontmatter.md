# frontmatter

A minimal, read-only reader for a note's leading flat YAML-style frontmatter, written in pure
Blood (`caps: []`, no FFI, no runtime dependencies).

It is a direct Blood port of Muninn's Rust `frontmatter` module: `key: value` scalars, single and
double quoted values, `- item` lists under the previous key, `[a, b]` flow lists, comments, CRLF
and a leading UTF-8 BOM. It keeps the byte offset where the block ends so a Markdown body scanner
can skip it. Nested indented maps are ignored and nothing is rewritten.

## Fit in the Blood ecosystem

- Complements [`wikilink`](https://github.com/raythurman2386/blood-wikilink) for a lightweight
  Obsidian/Markdown vault toolkit without a full YAML dependency.
- Mirrors Muninn's intentionally flat, conservative semantics: quoted scalars, comments, lists
  and body offsets match the Rust reader; full YAML (anchors, nested maps, multi-line scalars)
  belongs to a larger YAML package.
- The package is named top-level `frontmatter` rather than `md.frontmatter`: Blood only lets
  packages share a dotted prefix when they come from one repository, and fetched external
  packages cannot nest under the official `md` package.

## Install

```sh
blood pkg add github:raythurman2386/blood-frontmatter@v0.1.0 --name frontmatter
```

Or use a local checkout while developing:

```sh
blood pkg add ../blood-frontmatter --name frontmatter
```

## Public API

```blood
namespace frontmatter

@derive(std.Eq, std.Show)
pub enum FrontmatterValue {
    Text(str)
    List(Vec<str>)
}

@derive(std.Eq, std.Show)
pub struct Frontmatter { … }

pub fn parse(source: str) -> Frontmatter
pub fn Frontmatter.parse(source: str) -> Frontmatter

pub fn Frontmatter.body_start(f: Frontmatter) -> u64
pub fn Frontmatter.get(f: Frontmatter, key: str) -> Option<FrontmatterValue>
pub fn Frontmatter.entries(f: Frontmatter) -> Vec<(str, FrontmatterValue)>
pub fn Frontmatter.text(f: Frontmatter, key: str) -> Option<str>
pub fn Frontmatter.list(f: Frontmatter, key: str) -> Option<Vec<str>>
pub fn Frontmatter.len(f: Frontmatter) -> u64
pub fn Frontmatter.is_empty(f: Frontmatter) -> bool
```

Because Blood has no lifetime parameters, getters return owned values (`Option<str>`,
`Option<Vec<str>>`, cloned `FrontmatterValue`); `entries()` replaces Rust's borrowed `iter()`.

### Example

```blood
let source = "---\ntitle: Board\nkanban-plugin: \"board\"\ntags: [alpha, \"beta gamma\"]\n---\nbody\n"
let front = frontmatter.Frontmatter.parse(source)
assert front.text("title") == .Some("Board")
assert front.text("kanban-plugin") == .Some("board")
assert front.list("tags") is .Some(items) && items.len() == 2
assert source[front.body_start()..source.len()] == "body\n"
```

## Parsing rules

- **Opening/closing:** optional UTF-8 BOM, then a line whose trimmed-end is `---`. The block closes
  on a line whose trimmed-end is `---` or `...`. An unterminated block is ordinary body text
  (`body_start` 0).
- **Thematic break guard:** a leading `---` block is frontmatter only after at least one
  parseable `key: value` line. Otherwise the whole file is body (a thematic break).
- **Keys:** first `:` on a line; `foo:: bar` is skipped as an inline field; keys are trimmed and
  must be non-empty with no Unicode whitespace. `key:` with no value creates no entry (but counts
  toward the at-least-one-key guard), and list items following it attach to that key.
- **Values:** scalars are trimmed, a trailing ` # comment` (at start or after whitespace, outside
  quotes) is removed, and matching surrounding `'…'`/`"…"` quotes are unquoted. Single quotes
  unescape `''` → `'`; double quotes drop backslashes (`\"` → `"`, `\\` → `\`, other escapes keep
  the next character literally). `[...]` is a flow list split on commas outside quotes; empty
  flow items are dropped.
- **Lists:** a line whose leading-trimmed form starts with `-` attaches to the previous key.
  `- item` and `-item` (no space) are rejected; a bare `-` adds an empty item. A scalar followed
  by list items keeps its scalar value. Indented non-list lines (nested maps) are ignored.
- **Duplicates:** `get(key)` returns the first entry with that key; `entries()` preserves every
  entry in file order, including duplicate keys. Repeated keys and list/scalar conflicts follow
  Muninn's flat-reader behavior exactly.
- **Unicode whitespace:** trimming and whitespace checks use the Unicode White_Space property,
  matching Rust `char::is_whitespace` (not just ASCII).
- **Offsets:** `body_start()` is the byte offset immediately after the closing line (and includes
  any BOM at the start of the file). It is 0 when there is no frontmatter.

## Limitations

- Read-only and flat by design: no nested maps, block scalars, anchors, tags, merge keys or
  multi-document YAML. Use a full YAML package when that is needed.
- Does not preserve comments/formatting or write frontmatter back.
- No line-ending normalization: offsets and rules work on LF, CRLF and a final unterminated line.

## Testing

```sh
blood check
blood test .
blood lint frontmatter
```

The suite has 16 tests: 13 behavior/edge tests (including every Rust parity case) and 3
`verify.property` shrinking properties (generated Markdown fragments, arbitrary valid UTF-8,
and generated valid frontmatter round-trips).

## License

MIT. See [LICENSE](LICENSE).
