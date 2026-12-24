# bloodpkgconfig

Read pkg-config `.pc` files and resolve modules to compiler and linker flags.
Built with Blood 0.0.22. The library takes text and returns typed values. It
uses only the standard library and needs no host capabilities, so the caller
finds and reads the files.

```blood
namespace example

test "resolve a library" {
    let environment = bloodpkgconfig.Environment {}
    let modules = bloodpkgconfig.Modules.new()
    let app = r#"
prefix=/opt/app
Name: App
Description: Example application library
Version: 2.1
Requires: codec >= 1.4
Cflags: -I${prefix}/include
Libs: -L${prefix}/lib -lapp
"#
    let codec = "Name: Codec\nDescription: Example\nVersion: 1.10\nLibs: -lcodec\nLibs.private: -lm\n"
    assert modules.add(bloodpkgconfig.parse("app", "/opt/app/lib/pkgconfig", app, environment)?)
    assert modules.add(bloodpkgconfig.parse("codec", "/usr/lib/pkgconfig", codec, environment)?)

    let shared = modules.resolve("app >= 2", bloodpkgconfig.Options {})?
    assert bloodpkgconfig.render(shared.cflags) == "-I/opt/app/include"
    assert shared.libs[0].kind() == .LibraryDir && shared.libs[0].value() == "/opt/app/lib"
    assert bloodpkgconfig.render(shared.libs) == "-L/opt/app/lib -lapp -lcodec"

    let options = bloodpkgconfig.Options { linking: .Static }
    assert bloodpkgconfig.render(modules.resolve("app", options)?.libs) == "-L/opt/app/lib -lapp -lcodec -lm"
}
```

## Modules

`parse(name, dir, text, environment)` reads one file. `name` is the file name
without `.pc`, and `dir` becomes `pcfiledir`. `Environment` holds a sysroot,
literal variable overrides and the value of `pc_top_builddir`. A `ParseError`
has a problem and the line where the failing statement starts. The line is zero
if the whole module is at fault, for example without a `Version`.

A `Module` has its version, dependency lists and flag lists as typed fields.
`field` returns other descriptive text, such as `URL` or `License`, and
`variable` expands one variable.

```blood
namespace example

test "read one module" {
    let environment = bloodpkgconfig.Environment { sysroot: "/target" }
    environment.variables.insert("prefix", "/usr")
    let text = r#"
prefix=/opt
includedir=${prefix}/include
Name: Z
Description: Example compression library
Version: 1.3
License: Zlib
Requires.private: m, atomic >= 2
Cflags: -I${includedir} -DNAME='a b'
"#
    let module = bloodpkgconfig.parse("z", "/target/usr/lib/pkgconfig", text, environment)?
    assert module.field("License") == .Some("Zlib")
    assert module.variable("includedir")? == .Some("/target/usr/include")
    assert module.required_private[1].comparison == .AtLeast
    assert module.cflags[1].words() == ["-DNAME=a b"]
    assert bloodpkgconfig.render(module.cflags) == "-I/target/usr/include -DNAME=a\\ b"
}
```

## Flags

`parse_flags` splits shell-quoted text into fragments. `kind` is an include
directory, system include directory, definition, library directory, library or
other flag. `value` is the unescaped argument and `words` gives the arguments
for a process. A flag such as `-framework` keeps its argument, and a
`-Wl,--start-group` run stays in one piece.

`render` escapes a list as pkgconf prints it. It leaves `$`, `(` and `)` bare so
that make variables work. Pass `words` to a process instead of giving this text
to a shell.

## Resolution

`Modules.add` keeps the first module of each name, so add files in search order.
`resolve` takes a query such as `gtk4 >= 4.10, zlib`. It follows `Requires`,
`Requires.private`, `Requires.internal` and `Requires.shared`, and it applies
`Conflicts` and versioned `Provides`. The solution lists the chosen modules, with
dependents first, and the merged flags. `Options` selects shared or static
linking and names the system directories to drop from `-I` and `-L`.

`compare_versions`, `parse_dependencies` and `is_module_name` are also public.

## Differences from pkgconf

The behaviour follows pkgconf 3.0.11 with these exceptions:

- Unbalanced quotes, variable cycles, oversized expansions, an operator without
  a version and a dependency without a name are errors. pkgconf drops the field
  or entry, sometimes with a warning.
- A relative directory gets no sysroot. pkgconf turns `-Iinclude` into
  `-I/sysrootinclude`.
- A bare `-I`, `-L`, `-l`, `-D` or `-F` always takes the next word, as in a
  compiler. After several blanks pkgconf keeps the two apart, so `-I  /a` is an
  empty `-I` and a separate `/a`. An empty variable between them has the same
  effect.
- When equal flags remain more than once, the last copy moves. pkgconf picks one
  by binary search, so its choice depends on the C library.
- Static linking always needs the modules in `Requires.internal`. pkgconf
  ignores a missing one if only compiler flags are requested.
- A dependency chain of more than 255 modules is an error. pkgconf stops there
  and returns a partial result.
- An unknown operator such as `==` in a query is an error. In a file it means
  any version, as in pkgconf.
- `render` escapes a quote or other special character right after a dash.

## Not supported

- Search paths, environment variables and reading files.
- `-uninstalled` modules, relocation by `--define-prefix`, and the built-in
  `pkg-config` and `pkgconf` modules.
- Queries for a file path instead of a module name.
- License expressions and `Link.ABI`, which are available only as text.
- MSVC flag syntax.

## Verification

Run `blood test`, `blood check` and `blood lint pkg/bloodpkgconfig/src tests/compare_pkgconfig`.

`blood run compare_pkgconfig.main` downloads the pkgconf 3.0.11 source, verifies its
SHA-256 digest, builds it in a temporary directory and compares 37345 results.
This needs `curl`, `tar` with xz support, `make` and a C compiler. To reuse a
download, run `blood run compare_pkgconfig.main -- --archive pkgconf-3.0.11.tar.xz`.

The cases cover the module files and plain queries of the upstream tests, and
generated versions, dependency lists, variables, flags and dependency graphs.
For a generated file with stray quotes, the driver finds the reported line,
removes what pkgconf drops and compares the rest. Lines that the binary search
affects are compared without order, and there must be exactly 73 of them. That
number assumes glibc. The generator avoids most of the other differences. The
driver skips seven upstream modules or queries that need an unsupported feature
or that the library rejects.

## License

[MIT](../../LICENSE)
