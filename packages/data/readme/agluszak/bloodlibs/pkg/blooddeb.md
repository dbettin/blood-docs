# blooddeb

A pure Blood library for Debian packages. Built with Blood 0.0.22.

## Reading package metadata

```blood
namespace example

test "check a dependency" {
    let control = "Package: example\nDepends: libc6 (>= 2.34),\n python3:any | pypy3\n"
    let records = blooddeb.parse_deb822(control)?
    let groups = blooddeb.parse_relations(records[0].get("depends") ?? "")?
    let candidate = blooddeb.Version.parse("2.39-0ubuntu8.3")?
    assert groups[0].alternatives[0].accepts_version(candidate)
    assert groups[1].alternatives.len() == 2
}
```

- `Version.parse` splits the epoch, upstream version and Debian revision. It rejects malformed versions, including epochs above 2147483647. `a.compare(b)` returns Blood's `Ordering` and handles tildes, arbitrary-length digit runs and missing revisions (equal to zero).
- `parse_deb822` collects UTF-8 control paragraphs. It keeps field order and spelling, trims the first value line and preserves continuation indentation and dot markers with LF line endings. Duplicate names are rejected case-insensitively. Syntax errors carry a one-based physical line number.
- `parse_relations` reads a relationship field of a binary package: comma-separated groups, pipe-separated alternatives, optional architecture qualifiers and `<<`, `<=`, `=`, `>=`, `>>` constraints. Empty groups are skipped. `accepts_version` checks the version alone. Callers handle package selection and virtual packages.
- `parse_source_relations` also reads the architecture restrictions and build profiles of source fields such as `Build-Depends`. `applicable(groups, architecture, profiles)` keeps what a build needs.
- `architecture_matches("armhf", "any-arm")` compares an architecture with a name or wildcard. It knows the architectures of dpkg 1.22.
- `expand_variables(text, values)` replaces substitution variables such as `${shlibs:Depends}` before a field is parsed. It fails for undefined variables and for values that contain themselves.

```blood
namespace example

test "find the packages that a build needs" {
    let field = "debhelper-compat (= 13), libaio-dev [linux-any], python3-pytest <!nocheck>"
    let groups = blooddeb.applicable(blooddeb.parse_source_relations(field)?, "arm64", ["nocheck"])
    assert groups.len() == 2
    assert groups[1].alternatives[0].name == "libaio-dev"
}
```

## Repository indexes

`parse_release` reads a Release file. `parse_inrelease` extracts the cleartext
from an InRelease envelope. **Neither authenticates the publisher.** Verify
the signature on the original bytes separately. Look up a relative index
path in `release.files` and call `info.matches(compressed_bytes)` to check
the size and all advertised SHA-256 and SHA-512 digests before decompression.

Feed decoded bytes to `ParagraphReader` in chunks. Drain `next()` until it
returns `.None` after each push, then call `finish()` and drain again.
Memory usage depends on the chunk size and largest paragraph. A chunk can
end in the middle of a UTF-8 character or a CRLF pair.

```blood
namespace example

test "read a package index in chunks" {
    let reader = blooddeb.ParagraphReader.new()
    reader.push("Package: hello\nVersion: 1.0\nArch")?
    assert reader.next()?.is_none()
    reader.push("itecture: all\nFilename: pool/hello.deb\nSize: 3\n")?
    reader.push("SHA256: ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")?
    reader.finish()
    let record = reader.next()? ?? (fail NotFound {})
    let pkg = record.package()?
    assert pkg.source.name == "hello"
    assert pkg.file.matches(b"abc")
    assert reader.next()?.is_none()
}
```

`record.package()` validates the name, version, architecture, filename, size
and checksums. Missing source names and versions default to the binary values.
It decodes Depends, Pre-Depends, Breaks, Conflicts and Provides. Versioned
virtual packages require an exact version. Additional fields remain available
through `record.get`.

## Binary packages

`blooddeb.parse_deb(bytes)?` returns a view of a Debian 2.x binary package.
Keep the input alive while using its `control` and `data` members.
`pkg.metadata(limit)?` reads the control record without unpacking the data
tarball. The limit bounds the size in bytes of the decoded control tarball.
`pkg.control_text(limit)?` returns the original control text.
`blooddeb.parse_control(text)?` requires one paragraph, a valid package name
and version, and nonempty architecture, maintainer and description fields.

Each member exposes its original bytes and compression format.
`pkg.data.unpack(limit)?` returns the tar bytes in memory. Plain, gzip, xz
and Zstandard members are supported. Legacy bzip2 and standalone LZMA data
remain accessible as compressed bytes only. No package scripts run.

`pkg.data.walk(limit) { header, offset, bytes => ... }?` visits entries in
order. The header includes the path, file kind, mode, size and link target.
Offsets start at zero per file. Directories, links and empty files each
produce one empty chunk. Data slices are valid only during the callback.
The reader checks paths, duplicate entries and link targets. Discard partial
results if a later entry or trailer fails validation. `walk` also refuses names
that are unsafe on Windows, with a backslash or a drive prefix. Some packages
contain such names, for example systemd (`system-systemd\x2dmute\x2dconsole.slice`)
and Perl modules (`B::Hooks::EndOfScope.3pm.gz`).

For read-only inspection, `pkg.data.inventory(limit)` uses the same callback
and accepts absolute symlink targets such as `/dev/null` as opaque text.
It treats backslashes and colons as ordinary characters.
It never follows links. Entry names and hardlink targets must still be
archive-relative. Both operations require hardlinks to refer to earlier
files. Never use inventory results to extract an archive.

The original package stays in memory. Plain, gzip and Zstandard input is
processed incrementally. The XZ decoder needs a full bounded output buffer.
The limit includes tar headers and padding.

## Verification

Run `blood pkg fetch`, `blood check`, `blood lint pkg/blooddeb/src tests/compare_deb`
and `blood test` with Blood 0.0.22.

`blood run compare_deb.main` uses curl, Perl, GNU tar with xz support and find to read
the [dpkg 1.22.22 source and amd64 package](https://deb.debian.org/debian/pool/main/d/dpkg/).
Both downloads must match their pinned SHA-512 digests. It runs dpkg's Perl
modules from that source on 60,000 generated relationship fields, architecture
wildcards and substitution variables and requires equal results. The driver checks
43 version comparisons from `Dpkg_Version.t`, 280 binary control fixtures
including six invalid records, and 45 nonempty dependency fields. It also
checks the packaged metadata, 299 archive entries and the decoded data tarball
against the digest of the stream from `dpkg-deb --fsys-tarfile`.

The same command checks pinned [Ubuntu 24.04 release data](https://archive.ubuntu.com/ubuntu/dists/noble/)
including 870 file records and 6,099 main amd64 packages. The comparison
checks the compressed index against both its own pin and the Release table.
To check another index, run `xz -dc Packages.xz | blood run --release compare_deb.index.main`.

For offline checks, put `dpkg_1.22.22.tar.xz`, `dpkg_1.22.22_amd64.deb`,
`InRelease` and `Packages.xz` in one directory and run
`blood run compare_deb.main -- /path/to/directory`.

## License

[MIT](../../LICENSE)
