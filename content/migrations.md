---
title: Migration files
description: A migration file lists renames and rewrites. blood rewrite applies them everywhere your code uses those names, resolving each name the way the compiler does.
---

The renames that `blood rewrite --to` applies for each Blood release come from migration files that ship with the compiler. You can write the same kind of file yourself:

- to rename a function in your own code along with its callers
- to rewrite calls to an old API into a new shape

Blood lists any places it couldn't fix. It matches names the way the compiler resolves them. A local variable that happens to share an old name is left alone.

## Writing a migration file

This project has a function to rename and one to replace:

```blood show title="main.blood"
namespace shop

pub fn total_cents(prices: [u64]) -> u64 {
    let sum: u64 = 0
    for p in prices { sum += p }
    sum
}

pub fn old_tax(cents: u64) -> u64 { cents / 10 }

pub fn main() -> u8 {
    let t = total_cents([100, 250])
    if t + old_tax(t) > 0 { 0 } else { 1 }
}
```

Save the rules outside the package's folder, because every `.blood` file in the folder is compiled as part of the package:

```blood show title="../shop-1.1.blood"
Migration {
    rules: [
        .Rename { from: "shop.total_cents", to: "shop.sum_cents" }
        .Replace { pattern: r#"shop.old_tax($x)"#, to: r#"($x + 9) / 10"# }
        .Note { symbol: "shop.old_tax", message: "use shop.tax, which rounds up" }
    ]
}
```

`blood rewrite FILE` prints the diff and changes nothing:

```text
$ blood rewrite ../shop-1.1.blood
--- main.blood
+++ main.blood
@@ -1,6 +1,6 @@
 namespace shop

-pub fn total_cents(prices: [u64]) -> u64 {
+pub fn sum_cents(prices: [u64]) -> u64 {
@@ -9,10 +9,10 @@
 pub fn main() -> u8 {
-    let t = total_cents([100, 250])
-    if t + old_tax(t) > 0 { 0 } else { 1 }
+    let t = sum_cents([100, 250])
+    if t + (t + 9) / 10 > 0 { 0 } else { 1 }
 }

notes (not edited automatically):
  main.blood:13:12: shop.old_tax: use shop.tax, which rounds up

1 file would change, 1 note. Nothing written (re-run with --apply).
```

Calls in other files and in tests are renamed as well. The call `old_tax(t)` has no `shop.` in front, but it matched the pattern `shop.old_tax($x)` because Blood compares what the names refer to.

Add `--apply` to write the changes. It refuses to run when Git has uncommitted changes, so that you can always see and undo its edits.

To skip that check, pass `--allow-dirty`. `--in DIR` limits the edits to one folder.

## The rules

| Rule | Does |
|---|---|
| `.Rename { from, to }` | Renames a public item and every use of it. If the item is in your workspace, its definition moves too |
| `.Replace { pattern, to }` | Rewrites each expression that matches `pattern`. `$x`, `$y` and so on stand for any expression and carry over to `to` |
| `.Note { symbol, message }` | Changes nothing, and prints `message` next to every use of `symbol` |
| `.Pass { name: "NAME" }` | Runs one of the [built-in passes](#built-in-passes). Add `from_before: "X.Y.Z"` to run it only when upgrading from a version older than X.Y.Z. For a file you pass yourself, give that version with `--from` |

A rule can add `origin:` to say where the old name lives:

- `.Workspace` for your own code.
- `.Std` for `std`.
- `.Blood` for the packages that ship with Blood.
- `.Git` for a Git dependency.

When you rename something you don't own (say, a dependency function that was renamed upstream), Blood changes only your calls to it.

Besides `rules`, a `Migration` takes three optional fields:

- `schema_version` is `1`, the only format there is. Any other value is refused.
- `to` names the release the file brings code up to.
- `bridge: true` makes `--to` stop there.

[Shipping a file with a library](#shipping-a-file-with-a-library) shows `to` and `bridge`.

Whatever order you list the rules in, Blood runs them in this order:

1. The `drop-batches` pass, which edits `package.blood` before Blood reads the workspace.
2. `.Rename` and `.Note`.
3. `.Replace`, on the renamed code. Write its patterns with the new names.
4. The `leading-dot` pass, which needs type checking.
5. The other passes, which only change syntax.

## Built-in passes

`blood rewrite --list` prints the passes, and `blood rewrite --pass NAME` runs one. Each pass is safe to run twice: the second run changes nothing.

| Pass | Does |
|---|---|
| `namespace-semicolon` | Removes the `;` at the end of a `namespace` line |
| `explicit-visibility` | Adds `pub` to top-level items and struct fields that have no `pub` or `priv`. It skips `test` and `impl` items, and fields of a `priv struct` |
| `bare-match-variant` | Drops empty `{}` and `{ .. }` after a leading-dot variant in `match`, `is` and `let ... else` patterns |
| `leading-dot` | Shortens `Enum.Variant` to `.Variant` where the code still type-checks afterwards |
| `callable-type` | Rewrites old closure types such as `\|A\| -> R` as `A -> R`, and drops the parentheses around a single parameter type |
| `attribute-syntax` | Rewrites `@target(os = "linux")` as `@target(os: "linux")`, and drops empty `()` after an attribute |
| `drop-batches` | New in 0.0.26. Removes a `batches:` field from `package.blood` when it selects the same files as leaving it out, and keeps the rest of the file's formatting and comments |

Blood won't rename a method like `cart.Cart.total` when code calls it as `c.total()`, because it can't yet tell which type the receiver has. Instead the command names the call and writes nothing. Rename the method yourself, or change the call to `Cart.total(c)` and run it again.

## Shipping a file with a library

If you publish a package and rename part of its API, put a migration file in the release with `origin: .Git` on each rule:

```blood show title="migrations/to-0.2.0.blood"
Migration {
    to: "0.2.0"
    rules: [
        .Rename { from: "money.parse_amount", to: "money.parse", origin: .Git }
        .Note { symbol: "money.parse_loose", message: "removed; use money.parse and handle Malformed", origin: .Git }
    ]
}
```

Your users run it before they upgrade, because Blood has to resolve the old names to find them. Once `money.parse_amount` is gone from the dependency, their code no longer compiles, and `blood rewrite` stops at the first unknown name:

```sh
blood rewrite money-0.2.0.blood --apply   # still on money 0.1.0
# change the Dep's tag to v0.2.0 in package.blood, then:
blood pkg update money
```

Keep the file somewhere that isn't part of the user's package, or it won't compile. Blood's own files for each release are in [`releases/migrations`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/releases/migrations).

The `to` field names the version the file brings code up to. With `bridge: true`, `blood rewrite --to` stops at that release before it applies later ones.

`--to` can also read names that a release removed. A file you pass yourself can't.

## Upgrading to a new release

`blood rewrite --to VERSION` applies every migration file that ships with the compiler, from the version you're on up to VERSION, and raises the `toolchain:` pin. To go from a 0.0.26 pin to 0.0.27:

```sh
BLOOD_TOOLCHAIN=local blood pkg update
git commit -am "Update package.lock for 0.0.27"
BLOOD_TOOLCHAIN=local blood rewrite --to 0.0.27           # preview
BLOOD_TOOLCHAIN=local blood rewrite --to 0.0.27 --apply
```

- Run `blood pkg update` first. Blood's own packages are locked to the release's tag, so a `package.lock` from the older release stops even the preview, with exit 1: ``package.lock: `csv` exceeds its package.blood edge: the ref pin (expected refs/tags/v0.0.27 for toolchain 0.0.27; run blood pkg update)``.
- Since 0.0.27 every `Grant` needs a `source`, and 0.0.26 refuses one that has it. If your manifest has grants, add `source: .Blood` (or the `.Git` source) to each before `blood pkg update`, and run every command with `BLOOD_TOOLCHAIN=local` until the pin says 0.0.27.
- Commit `package.lock` before `--apply`. `--apply` refuses to run on uncommitted changes, and the updated lock is one.
- Since 0.0.26, a pin older than 0.0.26 exits 2 unless you set `BLOOD_TOOLCHAIN`. `BLOOD_TOOLCHAIN=local` runs the compiler you invoked instead. Once the pin is 0.0.26 you don't need it.
- `--to` reads the starting version from the `toolchain:` pin in the root `package.blood` or `workspace.blood`, and nowhere else. If that manifest has no pin, pass `--from VERSION`. Pass `--from` too if you already raised the pin with `blood toolchain use`.
- `--to` applies each release's file in order, from the one after the starting version up to the target. It stops early at a `bridge: true` release, and runs a release with `.Replace` rules on its own.

## Limits

- `blood rewrite` with a file, `--pass` or `--to` runs on Linux and macOS. On Windows it exits with status 2.
- If the new name of a `.Rename` already exists, Blood can't move the definition. It says so in a note and still points every caller at the existing item. Read the notes before you add `--apply`, and run `blood check` afterwards.
- Your rules don't edit `package.blood`. If a rename moves code into a package you don't depend on yet, add it with `blood pkg add`. Only `--to` raises the `toolchain:` pin (unless you pass `--in`), and the `drop-batches` pass removes `batches:` entries that do nothing.
