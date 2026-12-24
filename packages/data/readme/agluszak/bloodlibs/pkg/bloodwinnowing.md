# bloodwinnowing

Generate source similarity fingerprints from arbitrary bytes in pure Blood.
The package uses only the standard library and requires no host capabilities.

```blood
test "comments do not change the fingerprint" {
    let source = Vec.filled<u8>(93, 'a')
    source.push_str(" /* generated */")
    let clean = bloodwinnowing.strip_comments(source)
    assert bloodwinnowing.samples(clean) == [4035769874]
}
```

`samples(source: [u8]) -> Vec<u32>` uses [winnowing](https://theory.stanford.edu/~aiken/publications/papers/sigmod03.pdf):

1. Keep ASCII letters and digits, folding uppercase to lowercase.
2. Hash every 30 consecutive retained bytes.
3. Choose the 30 bytes with the smallest hash in each window of 64 of them.
4. Emit a second, independent hash of each chosen run.

Two texts that share 93 retained bytes in a row share at least one sample. About one sample comes
from every 33 retained bytes, and inputs with fewer than 93 retained bytes yield none. The result preserves
order and can contain duplicates. Fingerprint matches are candidates for further comparison.
Collisions are possible.

The parameters are those of SCANOSS, but the values are not. SCANOSS emits the smallest hash itself.
The minimum of 64 numbers is a small number, so unrelated files often agree by chance. Its rolling
checksum also makes every step wait for the one before, while this package hashes eight runs at once.

`strip_comments(source: [u8]) -> Vec<u8>` optionally masks C/C++ line and
block comments with spaces, preserving LF bytes, offsets, quoted literals
and C++ raw strings. It makes a copy of the input. It skips preprocessing
such as backslash-newline splicing and does not recognize numeric digit
separators. Unterminated block comments extend to EOF. A raw string without
a matching terminator follows ordinary quote rules.

## Header versions

Pass comment-stripped bytes to `library_versions(source: [u8]) -> Map<str, str>`.
The scanner reads single-line ASCII macro names containing `VERSION` and
keeps the last definition of each. It accepts both LF and CRLF headers.

```blood
test "read header versions" {
    let source = """
        #define APP_VERSION "v2.3.1-rc1"
        #define ABI_MAJOR_VERSION (8U)
        #define ABI_MINOR_VERSION 4
        """
    let versions = bloodwinnowing.library_versions(bloodwinnowing.strip_comments(source))
    assert versions.get("APP_VERSION")? == "2.3.1"
    assert versions.get("ABI_VERSION")? == "8.4"
}
```

A quoted dotted version may have a leading lowercase `v` and a trailing
suffix. Component families require a decimal `MAJOR` and at least one of
`MINOR` or a patch component. The first defined patch component wins in
the order `PATCH`, `RELEASE`, `MICRO`, `REVISION`. A nonliteral component
invalidates its family. The scanner does not expand macros, evaluate
expressions or resolve conditional compilation.

## Checks and benchmarks

Run `blood test`, `blood check` and `blood lint pkg/bloodwinnowing/src` with Blood 0.0.22. Run
`blood bench` to measure each operation independently against a generated header containing 1,024
declarations.

## License

[MIT](../../LICENSE)
