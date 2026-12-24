# bloodpurl

Parse and build [Package URLs](https://www.packageurl.org/docs/purl/introduction)
in Blood 0.0.22. The library uses only the standard library and needs no host
capabilities.

```blood
namespace example;

test "package identity" {
    let package_url = bloodpurl.parse("pkg:npm/@babel/core@7.26.0")?
    assert package_url.namespace_segments == ["@babel"]
    assert package_url.to_string()? == "pkg:npm/%40babel/core@7.26.0"

    let wheel = bloodpurl.Purl {
        package_type: "pypi",
        name: "My_Package",
        version: "1.0+local",
    }
    assert wheel.to_string()? == "pkg:pypi/my-package@1.0%2Blocal"
}
```

## API

- `parse` returns decoded, normalized components. It accepts mixed-case
  qualifier keys and extra slashes, drops empty qualifier values, and skips
  empty, `.` and `..` subpath segments.
- `parse_canonical` also requires the exact spelling produced by `to_string`.
- `Purl.to_string` validates decoded fields and percent-encodes UTF-8.
  Provide `namespace_segments` and `subpath` as lists of individual segments,
  and `qualifiers` as a list of `bloodpurl.Qualifier { key, value }` pairs.
  Empty lists and the empty version string mean absent. Qualifiers are sorted
  by lowercase key.
- All three operations can fail with `bloodpurl.Error`, including for malformed
  escapes, invalid UTF-8, duplicate qualifier keys or invalid path segments.

## Go modules

The default `Profile.Spec` follows the [Go package definition](https://github.com/package-url/purl-spec/blob/7c32581565c36dcd5b84b01caf5593160a8225ea/types/golang-definition.json).
It lowercases the path and requires a namespace. For Go module identity,
use `Profile.GoModules` for both parsing and formatting. It preserves path
case and accepts single-component modules. Other package types keep the
same rules. The profile belongs to the operation, so calling `p.to_string()`
always applies the default rules.

```blood
namespace example;

test "module paths" {
    let modules = bloodpurl.Profile.GoModules
    let input = "pkg:golang/example.org/Team/Tool@v1.2.3"
    let p = modules.parse_canonical(input)?
    assert modules.format(p)? == input
    assert modules.parse("pkg:golang/example.org")?.namespace_segments.is_empty()
}
```

## Coverage

The implementation follows the [PURL specification and examples](https://github.com/package-url/purl-spec/tree/7c32581565c36dcd5b84b01caf5593160a8225ea).
It enforces namespace requirements for Cargo, Debian, RubyGems, GitHub, Go,
Maven, npm and PyPI. It normalizes PyPI name separators and lowercases Debian,
GitHub and Go names and namespaces using simple Unicode lowercase mapping.

Other types use the generic component rules. The library does not check the
full type registry or interpret versions, checksums or other qualifier values.

## Verification

Run `blood test`, `blood check` and `blood lint pkg/bloodpurl/src tests/compare_purl` for local checks.

`blood run compare_purl.main` checks 192 official **parse**, **build** and **validate**
cases from the [pinned upstream suite](https://github.com/package-url/purl-spec/tree/7c32581565c36dcd5b84b01caf5593160a8225ea/tests).
It covers the core specification, the eight types above and `generic`. The
driver uses `curl` to fetch the source archive, verifies its SHA-256 digest,
and extracts the test data with `tar` in a temporary directory. To reuse a
download, run `blood run compare_purl.main -- --archive purl-spec.tar.gz`.
The same digest check applies.

Upstream gem-001 recommends normalizing `Platform` to `platform`, while
gem-002 requires rejecting the same input. The driver reports this difference.
It requires `parse_canonical` to reject every invalid parse example. If `parse`
accepts one, the same upstream suite must recommend that exact input and
canonical output in a validation example.

### Check a corpus

Read one UTF-8 PURL per line from standard input. The driver reports every
rejected or changed line and exits unsuccessfully for any mismatch or empty
input. The second command selects Go module identity for a mixed corpus.

```sh
blood run compare_purl.corpus.main < purls.txt
blood run compare_purl.corpus.main -- --go-modules < purls.txt
```

## License

[MIT](../../LICENSE)
