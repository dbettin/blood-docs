# bloodpypackaging

Python packaging formats in Blood 0.0.22: versions, specifiers, requirements,
markers, dependency groups, distribution filenames, tags, core metadata, entry
points, and the `WHEEL` and `RECORD` files of a wheel. The library uses only the standard library and needs no host
capabilities. It takes text or bytes and returns typed values.

```blood
namespace example;

test "choose a version" {
    let set = bloodpypackaging.SpecifierSet.parse("~=2.1, !=2.3")?
    assert set.contains("2.4.post1", .Auto)
    assert set.filter(["2.0", "2.2", "2.3", "2.5rc1", "3.0"], .Auto) == ["2.2"]

    let version = bloodpypackaging.Version.parse("1.0-ALPHA.2+Ubuntu-1")?
    assert version.to_str() == "1.0a2+ubuntu.1"
    assert version < bloodpypackaging.Version.parse("1.0")?
}
```

## Versions and specifiers

`Version` implements `Eq`, `Ord`, `Hash` and `Show`. Numeric parts are decimal
strings without leading zeros, so they have no size limit. `canonical_str` also
drops trailing zeros from the release.

`SpecifierSet` supports `~=`, `==`, `!=`, `<=`, `>=`, `<`, `>`, `===` and
wildcards. `contains` and `filter` take a prerelease policy:

- `Auto` accepts prereleases if a clause names one. Otherwise `filter` returns
  prereleases only when nothing else matches, and `contains` accepts them.
- `Allow` always accepts them.
- `Exclude` never does.

## Requirements and markers

```blood
namespace example;

test "conditional requirement" {
    let r = bloodpypackaging.Requirement.parse("Tool[fast]>=2; python_version < '3.11' or extra == 'Dev'")?
    assert r.name == "Tool" && r.extras == ["fast"]
    assert r.to_str() == "Tool[fast]>=2; python_version < \"3.11\" or extra == \"dev\""

    let .Some(marker) = r.marker else { assert false; return }
    let variables: Map<str, str> = Map.new()
    variables.insert("python_version", "3.13")
    let env = bloodpypackaging.Environment { variables, extra: .Some(["dev"]) }
    assert marker.evaluate(env)?

    let other = bloodpypackaging.Marker.parse("os_name == 'nt'")?
    assert (try other.evaluate(env)) == .Err(.UndefinedName("os_name"))
}
```

`Marker` is a tree of `Test`, `And`, `Or` and `Group`. Evaluation uses only the
supplied `Environment`. Set `extra` to an empty list to evaluate without an
extra; leaving it as `None` makes the name undefined. `extras` and
`dependency_groups` hold sets for `"name" in extras`. Every comparison is
evaluated, so an undefined name is always reported.

Syntax errors give the part that failed and its byte offset. Parentheses can
nest 200 deep.

## Dependency groups

```blood
namespace example;

test "nested groups" {
    let groups: Vec<bloodpypackaging.DependencyGroup> = [
        bloodpypackaging.DependencyGroup { name: "test", items: [.Requirement("pytest>=8")] },
        bloodpypackaging.DependencyGroup { name: "dev", items: [.Include("Test"), .Requirement("ruff")] },
    ]
    assert [r.to_str() for r in bloodpypackaging.resolve_group(groups, "dev")?] == ["pytest>=8", "ruff"]
}
```

The caller supplies the table. Names are compared in normalized form.
Duplicate names, missing groups, cycles and invalid requirements are separate
errors. An expansion may copy at most 65,536 requirements.

## Files

```blood
namespace example;

test "distribution files" {
    let wheel = bloodpypackaging.WheelFilename.parse("My_Tool-1.2-py2.py3-none-any.whl")?
    assert wheel.name == "my-tool" && wheel.version.to_str() == "1.2"
    let .Some(tags) = wheel.tags.expand(100) else { assert false; return }
    assert [tag.to_str() for tag in tags] == ["py2-none-any", "py3-none-any"]

    let m = bloodpypackaging.Metadata.parse("Metadata-Version: 2.4\nName: My-Tool\nVersion: 1.2\nRequires-Dist: attrs\n\nReadme\n")?
    assert m.name()? == "My-Tool"
    assert m.requires_dist()?[0].name == "attrs"
    assert m.body == "Readme\n"

    let entries = bloodpypackaging.parse_entry_points("[console_scripts]\ntool = my_tool.cli:main\n")?
    assert entries[0].module == "my_tool.cli" && entries[0].attribute == "main"
}
```

- `WheelFilename.parse` and `SdistFilename.parse` take a filename without its
  directory.
- `TagSet` keeps compressed tags as three lists. `expand` returns `None` if
  the result would exceed the given limit.
- `Metadata.parse` keeps every header in order, including repeated and unknown
  ones. Folded values keep their indentation. Line endings become LF.
  `get_all` and `get` read raw values. Typed readers cover `Metadata-Version`,
  `Name`, `Version`, `Requires-Dist`, `Requires-Python`, `Provides-Extra` and
  `Dynamic`, and validate only the field they read.
- `normalize_name`, `is_valid_name` and `is_normalized_name` handle project,
  extra and group names.

## WHEEL and RECORD

```blood
namespace example;

test "check a wheel" {
    let w = bloodpypackaging.WheelMetadata.parse("Wheel-Version: 1.0\nRoot-Is-Purelib: true\nTag: py3-none-any\n")?
    let version = w.wheel_version()?
    assert version.major == 1 && version.minor == 0
    assert w.root_is_purelib()?
    assert w.tags()?[0].contains(bloodpypackaging.Tag { interpreter: "py3", abi: "none", platform: "any" })

    let code = bloodpypackaging.RecordEntry.compute("tool/a,b.py", "abc")
    let record = bloodpypackaging.RecordEntry { path: "tool-1.0.dist-info/RECORD" }
    let text = bloodpypackaging.render_record([code, record])?
    assert text == "\"tool/a,b.py\",sha256=ungWv48Bz-pBQUDeXa4iI7ADYaOWF3qctBD_YfIAFa0,3\ntool-1.0.dist-info/RECORD,,\n"

    let entries = bloodpypackaging.parse_record(text)?
    assert entries[0].check("abc").is_verified()
    assert entries[0].check("abd").hash == .Mismatch
    assert entries[1].check("abc").hash == .Absent

    let members: Vec<str> = ["tool/a,b.py", "tool/new.py", "tool-1.0.dist-info/RECORD"]
    let report = bloodpypackaging.compare_members(entries, members, "tool-1.0.dist-info/RECORD")
    assert report.unlisted == ["tool/new.py"] && report.missing.is_empty()
}
```

- `WheelMetadata.parse` reads headers like `Metadata.parse`. Typed readers cover
  `Wheel-Version`, `Root-Is-Purelib`, `Tag`, `Build` and `Generator`.
  `wheel_version` returns unsupported versions too. The wheel specification
  asks installers to refuse a greater major version than they support and to
  warn about a greater minor version.
- `parse_record` and `render_record` keep the order of entries. Errors give the
  row and the column that failed. Rendering quotes only the fields that need
  it and ends rows with LF.
- `RecordEntry.compute` hashes bytes with SHA-256 by default. SHA-384, SHA-512,
  SHA3-256, SHA3-384, SHA3-512, BLAKE2b and BLAKE2s are available too.
- `RecordEntry.check` reports the hash and the size separately. An absent value
  and an unsupported algorithm are not matches. `md5` and `sha1` are
  unsupported because wheels must not use them.
- `compare_members` compares paths with a list of archive member names. It
  reports missing, unlisted and duplicate paths, and signature files that
  `RECORD` lists although it must not. `RECORD` and its `.jws` and `.p7s`
  signatures may be unlisted. It does not check hashes, so call `check` for
  each member except `RECORD` and its signatures.

`parse_record` accepts absolute paths and `..`, which installed projects use.
Check paths before writing files to them.

## Differences from packaging

The reference is [`packaging` 26.4](https://github.com/pypa/packaging/tree/26.4).

- The prerelease policy is an argument of each call and is not stored in a set.
- Specifier sets are equal if they contain equivalent clauses. Range
  operations such as subset and satisfiability tests are not provided.
- A marker comparison between two variables or two literals parses, but
  evaluating it fails with `UndefinedComparison`.
- Rendered marker values escape backslashes, control characters and mixed
  quotes, so the output parses to the same tree. `\N{...}` escapes and lone
  surrogates are rejected.
- `Metadata.parse` rejects files that are not UTF-8. The `Metadata-Version`
  reader accepts any `major.minor` version.
- A line starting with `From ` among the headers ends them, like any other line
  that is not a header. Python's email parser skips it and reads on.
- Folded header values use LF even if the file uses CR or CRLF.
- `Content-Type` and `Content-Transfer-Encoding` are ordinary fields. The body
  is never decoded.
- Group resolution and typed metadata readers stop at the first error.
- Unicode case mapping and identifier checks outside ASCII are approximate.

`parse_entry_points` follows `importlib.metadata`, but also accepts `;`
comments and reports the line of any malformed entry.

## Differences from installer

The reference for `WHEEL` and `RECORD` is
[`installer` 1.1.0](https://github.com/pypa/installer/tree/1.1.0). Where it is
more lenient than the [wheel](https://packaging.python.org/en/latest/specifications/binary-distribution-format/)
and [`RECORD`](https://packaging.python.org/en/latest/specifications/recording-installed-packages/)
specifications, the library follows the specifications.

- `Wheel-Version` must be two numbers. `installer` accepts any text that starts
  with `1.`.
- `Root-Is-Purelib` must be `true` or `false`. `installer` treats every other
  value, and a missing field, as `false`.
- Repeating `Wheel-Version`, `Root-Is-Purelib` or `Build` is an error.
  `installer` uses the first value.
- A digest must be canonical unpadded urlsafe base64, and a size must be plain
  ASCII digits that fit in 64 bits. `installer` keeps any digest text and
  accepts whatever Python's `int` does.
- A quoted field without a closing quote is an error. Python's `csv` module
  accepts it.
- An unknown hash algorithm is reported by `check`. `installer` rejects the
  entry, and it verifies `md5` and `sha1`.
- Backslashes in paths are kept. `installer` turns them into slashes.
- Quoted line breaks in paths are kept. `installer` loses them when it reads
  `RECORD` from a wheel.
- `compare_members` reports paths missing from the archive and duplicate
  entries, which `installer` ignores. It accepts an unlisted `RECORD`, which
  `installer` does not. A repeated member is a duplicate, while `installer`
  calls the second copy unlisted. Only signatures next to `RECORD` are exempt, while
  `installer` also exempts them in subdirectories.
- `installer` also reports members listed without a hash or size, and a
  `RECORD` entry that has either for `RECORD` itself. Here the caller looks for
  `Absent` in the result of `check` and at the fields of the `RECORD` entry.
- `render_record` keeps the given order. `installer` sorts by path.

## Unsupported

The library does not open archives, install files, generate scripts or rewrite
their `#!` lines. It does not generate `WHEEL` files, write metadata, read TOML,
or detect the tags or marker values of the running platform. Only the metadata
fields listed above have typed readers. There is no equivalent of
`packaging.licenses`, `packaging.pylock`, `packaging.direct_url` or
`packaging.ranges`.

## Verification

Run `blood test`, `blood check` and `blood lint pkg/bloodpypackaging/src tests/compare_pypackaging` for local checks.

`blood run compare_pypackaging.main` compares 120,704 results with Python. The inputs are the
strings in the test suites of both reference projects, seeded edits of the
valid ones, and generated files.

| Results | Reference |
| --- | --- |
| Versions, specifiers, markers, requirements, names, filenames, tags, dependency groups, typed metadata | `packaging` |
| Metadata bodies and `Description` headers | `email` |
| Entry points | `importlib.metadata` |
| `WHEEL` headers, `RECORD` rows and paths, contents against a hash and size, unlisted members, listed signatures | `installer` |
| `WHEEL` tags and build tags | `packaging` |
| Quoted line breaks and CSV quoting in `RECORD` | `csv` |
| Computed digests | `hashlib` and `base64` |

The reader applies the stricter rules listed above to the reference results. It
computes missing and duplicate paths itself, and listed signatures that the
archive lacks, because neither project reports them. It ignores the reports
from `installer` about absent hashes and sizes. The comparison leaves out
`From ` lines, malformed entry points, `;` comments, and signatures in
subdirectories. It converts line endings in folded values to LF before
comparing them. It checks marker values that need escaping only by parsing the
rendered text again.

The program needs Python 3.12.8, 3.13.1 or later, `curl` and `tar`. It verifies the SHA-256
digests of both source archives and extracts them in a temporary directory. To
reuse downloads, run the following command. The same digest checks apply.

```sh
blood run compare_pypackaging.main -- --archive packaging-26.4.tar.gz --installer-archive installer-1.1.0.tar.gz
```

## License

[MIT](../../LICENSE)
