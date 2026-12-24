# bloodelf

Inspect ELF32 and ELF64 objects in either byte order, compare exported symbols
and edit existing loader strings in memory. The library uses the official
`binfmt` package and declares no capabilities. Callers supply all input bytes.

## Install

Using Blood 0.0.22, run this from your project directory.

```sh
blood pkg add github:agluszak/bloodlibs --path pkg/bloodelf --tag bloodelf-v0.1.0
```

Commit the resulting `package.blood` and `package.lock`. The library's public
namespace is `bloodelf`.

## Workspace

The `bloodelf` package keeps binary layouts and table readers in `pkg/bloodelf/src/format`,
symbol and archive analysis in `pkg/bloodelf/src/analysis`, and size-preserving edits in
`pkg/bloodelf/src/edit`. In-memory fixtures, tests and benchmarks live in `pkg/bloodelf/src/tests`.
The separate `compare_elf` program in `tests/compare_elf` owns filesystem access,
external builds and differential checks. Both use the same toolchain pin
in `workspace.blood` and the same locked `binfmt` revision.

## Run the checks

Use Blood 0.0.22 from the workspace root. After fetching dependencies,
the unit tests, seeded fuzz cases and benchmarks run offline.

```sh
blood pkg fetch
blood check
blood lint pkg/bloodelf/src tests/compare_elf
blood test --frozen
blood test --asan -k fuzz --seeds 0:4096
blood bench --json --samples 9
```

The seeded tests mutate headers and tables, truncate inputs and check rewrite
round trips. Replay a failing seed with `blood test -k fuzz --seed N --asan`.
Benchmark JSON includes allocations, heap bytes and buffer copies per iteration
for a synthetic library with 65,536 dynamic symbols and a 4,096-member archive.

### Compare with elfutils and GNU binutils

The Blood program verifies SHA-512 digests before extracting the
[elfutils 0.196](https://sourceware.org/elfutils/ftp/0.196/) and optional
[GNU binutils 2.46.1](https://sourceware.org/pub/binutils/releases/) sources.
It builds static libelf and links a small independent C reader against it.
Run on Linux with a C/C++ toolchain, GNU Make, tar, bzip2, xz, zlib development
headers and curl for downloads. The system `libelf-dev` package is unnecessary.

```sh
blood run compare_elf.main
blood run compare_elf.main -- --binutils
```

For offline comparisons with AddressSanitizer, build the runner and supply
local copies of both release archives. Supplying only `--archive` runs the
elfutils checks.

```sh
blood build compare_elf.main --asan -o /tmp/bloodelf-compare
/tmp/bloodelf-compare --archive /path/to/elfutils-0.196.tar.bz2 \
  --binutils-archive /path/to/binutils-2.46.1.tar.xz
```

The runner compares headers, symbols, relocations, version records, dynamic
strings and archive members with libelf. It reads expected build IDs, debug
links, decompressed bytes, dependencies and relocation sizes from upstream
test scripts as data. It also checks GNU property notes and GCC LTO markers.
The GNU suite compares symbol inventories with `nm`, member order with `ar`,
and interpreter paths, CPU properties and sectionless runtime symbols with
`readelf`. Builds and fixtures stay in a temporary directory. The runner
never executes the fixture binaries.

## Inspect an object

Call `bloodelf.parse(bytes)?` once. The result borrows the input. Its `layout` gives
the class and byte order, and `headers` holds normalized ELF header values.
Keep the bytes alive while using tables, symbol names or version records.

This example counts COPY relocations referring to a named symbol. Passing
`.Rel`, `.Rela` or `.Plt` selects the corresponding runtime relocation table.

```blood
namespace client

pub fn count_copies(bytes: [u8], source: bloodelf.RelocationSource, name: [u8]) -> u64 fails { bloodelf.ElfError } {
    let img = bloodelf.parse(bytes)?
    let relocations = img.dynamic_relocations(source)?
    let symbols = img.dynamic_symbols()?
    let count: u64 = 0
    for i in 0u64..relocations.count {
        let r = relocations.read(i)?
        if !r.is_copy { continue }
        let symbol = symbols.read(r.symbol_index)?
        if std.bytes.eq(symbol.name, name) { count += 1 }
    }
    count
}

test "reject a truncated header" {
    assert (try count_copies(b"ELF", .Rela, b"example")).is_err()
}
```

### Tables and symbol identity

| Operation on `img` | Result |
| --- | --- |
| `dynamic()` | Needed libraries, SONAME, RELR presence and size, and ordered RPATH and RUNPATH records. Uses a section only when the segment is absent. |
| `symbols(i)` | A checked view of `SHT_SYMTAB` or `SHT_DYNSYM` at section index `i`. |
| `relocations(i)` | A REL or RELA section with its linked symbol-table index. An implicit addend and an explicit zero remain distinct. |
| `dynamic_symbols()` | Runtime symbols using a matching section or the SysV or GNU hash table. |
| `dynamic_relocations(source)` | REL, RELA or PLT relocations from dynamic tags, including images without section headers. |
| `versions()` | GNU version definitions and requirements. `read(symbol.ordinal)` returns the version index, hidden bit and optional record. |
| `classify(symbol)` and `nm_code(symbol)` | ELF symbol class and the corresponding common GNU nm letter as an ASCII byte. |
| `build_id()` | Raw GNU build ID bytes from a note segment or section. |
| `debug_link()` | Raw separate-debug filename and the recorded CRC32 in host numeric form. |
| `hardening()` | PIE, optional executable-stack permission, RELRO and immediate binding. |

Walk tables from zero to `count` exclusive with `read(i)?`. A malformed entry
fails at lookup. Propagate the error to avoid returning a partial inventory.
A symbol's table index and ordinal identify it within an image. Table index
zero identifies symbols recovered without a matching section. Names retain
their exact bytes. `shndx` retains special selectors and `section_index`
resolves ordinary and extended indices when section headers are available.

For versioned symbols, `record.name` gives the version and `record.provider`
identifies the required library for an import. A definition has no provider.
Indices zero and one have no per-symbol record. The `records` vector also
includes base definitions. COPY detection covers x86-64, i386, AArch64 and ARM.

Classification uses section flags, binding and type. Unknown classes yield
`?`. Without section headers the reader cannot reliably distinguish writable
data, read-only data and BSS. A sectionless GNU hash with no populated bucket
cannot establish the symbol count on its own. The reader reports `Missing`
unless another count is available.

Hardening fields describe file metadata. PIE requires ET_DYN with an interpreter
or DF_1_PIE. A missing GNU stack header leaves stack permission unknown.
A nonempty GNU RELRO segment gives partial RELRO, upgraded to full when
immediate binding is requested. These flags do not verify runtime enforcement.

### Symbol inventories and ABI comparisons

`img.inventory(.Ordinary)?`, `img.inventory(.Dynamic)?` and
`img.inventory(.Both)?` preserve table order, unnamed symbols and imports.
Each entry has a raw symbol, classification letter, table kind, COPY marker
and optional resolved GNU version. Use `entry.exported()` to select visible
dynamic definitions. It excludes COPY references and local version indices.

`bloodelf.compare_abi(before, after)?` requires matching machine, byte order and
word size. It returns both SONAMEs and lists added, removed and changed
exports. Identity is the raw name and version name. Renaming a version
removes one identity and adds another. A default-version switch, changed
binding, visibility, symbol type or object/TLS size appears in `changed`.
Code sizes and addresses may vary freely. This comparison cannot infer
function signatures or type layouts. Callers decide which changes to allow.

`img.requirements()?` groups VERNEED records by provider even without a
symbol count. For provider index `i`, use `requirements.providers[i].name`,
`requirements.versions(i)?` and `requirements.highest(i, "GLIBC")?`.
The latter compares dotted numeric suffixes for any family such as
`GLIBCXX`, `CXXABI` or `GCC`. Other names remain available in the full list.

### Sections, notes and packed relocations

Walk `img.section(i)?` from 1 to `img.headers.shdrs.len()` exclusive.
Each section exposes its name, header and raw bytes. NOBITS has no file
payload. `section.contents(limit)?` decodes gABI zlib and Zstandard sections
and legacy GNU `.zdebug` data. For compressed symbol or string tables, call
`img.expand_sections(limit)?` and parse the returned scratch bytes. The
budget covers all appended data and padding. Keep the original file for edits.

`img.notes()?` returns raw owners, types and descriptors once per file
offset across segments and sections. `img.properties()?` exposes optional
x86 ISA masks for required and used levels, x86 and AArch64 feature masks,
and `ibt()`, `shstk()`, `bti()` and `pac()` predicates. Bits 0 through 3 in
the x86 ISA masks denote baseline, v2, v3 and v4.

`img.relr(index, limit)?` and `img.dynamic_relr(limit)?` expand packed RELR
into relocation addresses. The limit counts output addresses.

## Edit loader strings

`img.interpreter()?` reads a single NUL-terminated PT_INTERP path.
`rewrite_interpreter(path)`, `rewrite_soname(name)` and
`rewrite_needed(ordinal, name)` replace existing values. A needed ordinal
indexes `img.dynamic()?.needed`. Replacements must be nonempty, fit the
existing storage and contain no NUL. Shared strings, including library
names referenced by version requirements, can prevent an edit.


`img.rewrite_search_path(ordinal, replacement)?` returns a new byte vector
of the original length. Select the zero-based occurrence from
`img.dynamic()?.search_paths`. An occurrence contains its original tag and
complete value, including literal `$ORIGIN`, delimiters and empty components.

- `.Some("$$ORIGIN")` in Blood replaces that value with the literal `$ORIGIN`.
  Equal or shorter replacements keep the tag kind and erase leftover bytes.
- `.Some("")` keeps an empty path. `.None` removes the tag, shifts subsequent
  entries through the terminator and erases the original string.
- Reparse the returned bytes before further edits. Removing a tag changes later
  ordinals. The operation never adds a tag, grows a string or moves a section.

The editor checks for overlapping metadata and shared references from dynamic
tags, symbol names and GNU version records. It conservatively refuses suffixes
of other strings. Use it on ordinary linked ELF files. It does not update
external checksums, build IDs, signatures or package manifests.

## Archives and ELF64 entry points

Parse archives with `binfmt.parse_ar`. Keep the member ordinal or header offset
alongside its name. For ordinary members, pass the slice from
`bloodelf.ar_member_bytes(bytes, archive, ordinal)` to `bloodelf.parse`. Indexes, name
tables, thin references and invalid ranges return `None`. Supply external
object bytes separately. Equal names can identify different objects.

For a regular archive, `bloodelf.archive_inventory(bytes, archive, .Both)?`
returns a compact list of payload members. For list index `i`,
`inventory.members[i].ordinal` is the original archive ordinal and
`inventory.symbols(i)?` returns the corresponding entries. The separate
`bloodelf.archive_index(bytes, archive)?` reader handles GNU 32- and 64-bit
symbol indexes. Its `lookup(name)` returns every match in index order.

Use `bloodelf.is_bitcode(bytes)` for standalone LLVM bitcode and
`img.code_format()?` for embedded LLVM and GCC LTO markers. The archive
inventory records these per member. Standalone bitcode has no ELF symbols.
A marker warns that the inventory may be incomplete. An unmarked image
provides no guarantee about how it was built.

Callers already using `binfmt.parse_elf64` can use the little-endian
`elf64_symbol_table`, `elf64_relocation_table`, `elf64_dynamic_section` and
segment-only `dynamic_info` functions with the original bytes and parsed
headers. These functions and table `get` methods return `Option`.

## Failures and limits

Use `bloodelf.diagnose(bytes)` for a structural scan of headers, symbols,
section relocations, dynamic strings, version indices, notes and interpreter
metadata. A finding gives the first failed field, record or table offset,
context and error. The scan does not exercise every optional decoder or
establish that a loader will accept the file.

The typed API raises `bloodelf.ElfError`. `Unsupported` identifies an unknown format,
encoding or version. `Missing` indicates unavailable metadata, `Malformed`
indicates an invalid structure or ordinal and `Limit` indicates a resource
limit. Edits can also fail with `SharedString` or `WouldGrow`.

| Resource | Limit |
| --- | ---: |
| Headers per program or section table | 1,048,576 |
| Entries per dynamic, symbol, extended-index or relocation table | 16,777,216 |
| Bytes per symbol name, excluding NUL | 65,536 |
| Dynamic paths and needed names | 4,096 of each |
| Bytes per dynamic or version string, excluding NUL | 4,096 |
| Total bytes of paths, needed names and SONAME | 4 MiB |
| Notes and GNU property records scanned | 65,536 each |
| Entries per inventory or expanded RELR table | 16,777,216 |
| GNU version string references | 131,072 |

Opening a symbol table scans the section headers once for extended indices.
Reuse that view for linked relocation sections. Fixed-size record access takes
constant time. Name lookups scan the referenced string. Every dynamic string
occurrence counts against the aggregate budget, even when offsets repeat.

## License

[MIT](../../LICENSE)
