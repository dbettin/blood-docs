<p align="center">
    <img src="docs/4ad-blood.png" alt="4ad-blood" width="600">
</p>

# 4ad-blood

A Blood (`0.0.20`) port of [tombell/4ad.js](https://github.com/tombell/4ad.js) — a library for parsing and rolling simple dice syntax with basic modifier support.

For example `d6`, `2d20`, `2d20+2`, and `2d6 + 1d8 - d4 + 3`.

## Syntax

Supported notation consists of `{count}d{sides}` dice groups and integer modifiers separated by `+` or `-` (whitespace is ignored):

- `count` is optional and defaults to `1`
- `sides` is required and must be at least `1`
- `modifier` terms are optional positive or negative integers (e.g. `+2`, `-10`), combined into a single total modifier
- at least one dice group is required

## Usage

Package name in `package.blood` is `fourad` (Blood package identifiers must start with an ASCII letter or `_`).

### Rolling with `std.sys.Random`

```blood
provide { std.sys.Random.Live } {
    let result = fourad.roll("2d6 + 1d8 - d4 + 2")?
    // result.rolls: Vec<i64> (negative values for subtracted dice)
    // result.modifier: i64   (2)
    // result.total: i64      (sum of rolls + modifier)
}
```

### Rolling deterministically with `std.rand.Rng`

```blood
let rng = std.rand.seeded(42)
let result = fourad.roll_with_rng("2d6 + 1d8 - d4 + 2", mut rng)?
```

### Parsing only

```blood
let expr = fourad.parse("2d6 + 1d8 - d4 + 2")?
// expr.dice: Vec<fourad.DiceGroup> (each with count, sides, sign)
// expr.modifier: i64 (2)
```

Dice groups with a negative sign have `sign: fourad.Sign.Negative` (`Sign.as_i64()` returns `-1`).

## Development

```sh
blood test
blood check
blood lint
```
