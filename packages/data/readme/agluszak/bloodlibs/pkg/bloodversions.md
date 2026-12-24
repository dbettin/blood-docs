# bloodversions

Order versions and match constraints as npm, RubyGems, Maven and Go do. Each
ecosystem has its own namespace, because their rules differ. For Python, use
[bloodpypackaging](../bloodpypackaging/), for Debian
[blooddeb](../blooddeb/) and for Cargo Blood's `semver`.

```blood
test "choose the newest version that a range allows" {
    let range = bloodversions.npm.Range.parse("^1.2.0 || >=3", .Loose)?
    let newest: Option<semver.Version> = .None
    for text in ["1.2.0", "1.10.0", "2.0.0", "3.0.0-rc.1"] {
        let version = bloodversions.npm.parse_version(text, .Loose)?
        if !range.matches(version) { continue }
        if newest is .Some(best) && version.cmp_precedence(best) != .Greater { continue }
        newest = .Some(version)
    }
    assert newest is .Some(best) && best.to_str() == "1.10.0"
}

test "gem versions compare by value" {
    let requirement = bloodversions.gem.Requirement.parse("~> 1.9, != 1.10.3")?
    assert requirement.matches(bloodversions.gem.Version.parse("1.10")?)
    assert bloodversions.gem.Version.parse("1.0")? == bloodversions.gem.Version.parse("1")?
}
```

## API

All parsers fail with `bloodversions.Invalid`.

| Namespace | Version | Constraint |
| --- | --- | --- |
| `npm` | `parse_version(text, mode)` returns a `semver.Version` | `Range.parse(text, mode)`, `matches`, `to_str` |
| `gem` | `Version.parse`, `is_prerelease`, `release` | `Requirement.parse`, `matches` |
| `maven` | `Version.parse`, which accepts any text | `Constraint.parse`, `matches`, `recommended` |
| `golang` | `parse_version` returns a `semver.Version` | `ModulePath.parse`, `allows` |

- Compare `semver.Version` values with `cmp_precedence`. Their `<` and `==`
  also look at build metadata, which npm and Go ignore.
- npm's command line reads versions and ranges in `.Loose` mode. `.Strict` is
  the default of the `semver` JavaScript package.
- `npm.Range.to_str` returns the normal form of `semver.validRange`.
- `maven.Constraint.matches` treats a plain version as an exact one, like
  Maven's resolver. Maven only recommends such a version, so
  `recommended` returns it.
- A Go requirement is the lowest version it allows, so there is no constraint
  type. `golang.pseudo_version` returns the time and revision of an untagged
  commit, and `golang.escape` prepares a path for a module proxy.

## Coverage

The numbers in npm versions have JavaScript's limit of 2^53 - 1 and those in Go
versions the limit of 64 bits. Other numbers can have any length.

Not covered are npm's `includePrerelease` option, npm tags such as `latest`,
and choosing a version. In loose mode, npm treats the major version of `^00.1`
as a non-zero number, and this package as zero.

## Verification

`blood run compare_versions.main` generates 440,000 random cases and requires
the same results as the original implementations. Downloads are verified by
SHA-256.

| Namespace | Compared with | Program needed |
| --- | --- | --- |
| `npm` | `semver` 7.8.6 | `node` |
| `gem` | RubyGems 4.1.4 | `ruby` |
| `maven` | Maven Resolver 2.0.27 | `java` 11 or later |
| `golang` | `golang.org/x/mod` 0.44.0 | `go` |

## License

[MIT](../../LICENSE)
