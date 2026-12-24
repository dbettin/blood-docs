<p align="center">
  <img src=".github/logo.svg" width="150" alt="Nephrit logo" />
</p>

<h1 align="center">Nephrit</h1>

**Nephrit** turns design tokens into CSS, SCSS, TypeScript and JSON. It is a
single native binary written in [Blood](https://github.com/anomalyco/blood),
with no Node and no JavaScript callbacks.

> **Status:** v2 is early, and so is Blood (pre-alpha). Expect changes.

## Usage

```sh
nephrit                      # reads ./nephrit.json
nephrit -c path/nephrit.json # paths inside are relative to the config's folder
nephrit -p web               # build one platform
nephrit --list               # built-in transforms and formats
```

```json
{
  "source": ["tokens/**/*.json"],
  "platforms": [
    {
      "name": "web",
      "buildPath": "dist/web",
      "transforms": ["value/margin-shorthand", "value/px-to-rem", "name/kebab"],
      "files": [
        { "destination": "variables.css", "format": "css/variables" },
        { "destination": "colors.scss", "format": "scss/variables", "filter": { "types": ["color"] } }
      ]
    }
  ]
}
```

See [`example/`](./example) for a full config.

### Tokens

Style Dictionary and DTCG shapes both work: `value`/`$value`,
`type`/`$type` (inherited from groups), and references such as
`"{color.blue}"`, `"{space.sm} {space.md}"` or `"{color.blue.value}"`.
An alias takes its target's type. Missing references and reference cycles
are reported with the full chain.

### Built-ins

| Transforms | Formats |
|---|---|
| `name/kebab` `name/camel` `name/pascal` `name/snake` `name/constant` | `css/variables` (option `selector`) |
| `name/css-var` `name/scss-var` | `scss/variables` |
| `value/px-to-rem` (16px base) | `json/flat` |
| `value/margin-shorthand` | `ts/constants` |

A file's `filter` selects tokens by `types`, `file` (glob over the source
path) and `key` (glob over the dotted key, such as `color.**`).

## Performance

Synthetic token sets from `bench/gen.py` (3 platforms, 5 outputs, about 40%
aliases), wall time of the whole process, AMD Ryzen 5 5500 (12 threads):

| Tokens | nephrit | Style Dictionary 4.4 |
|---:|---:|---:|
| 1,000 | 4 ms | 0.5 s |
| 10,000 | 22 ms | 8.4 s |
| 100,000 | 233 ms | 12 min (one run) |

Both tools emit every token to every output, but the files are not
byte-identical: Style Dictionary's `size/pxToRem` only touches `dimension`
tokens, while `value/px-to-rem` also converts px inside shorthands. Timings
are the median of three runs unless noted.

## Development

Needs Blood (`~/.blood/bin/blood`) and Clang 16+.

```sh
blood test                 # tests (incremental)
blood check && blood lint  # types, ownership, lints
blood build -o ./nephrit   # release binary
```

Contributor and agent docs: [`AGENTS.md`](./AGENTS.md) and [`.refs/`](./.refs).
