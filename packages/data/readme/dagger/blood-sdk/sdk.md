# Blood SDK for Dagger

Write [Dagger](https://dagger.io) modules in [Blood](https://blood-lang.org), and call Dagger modules from any Blood program.

> [!WARNING]
> Experimental. Blood 0.0.20 is an early pre-alpha, and this SDK follows it. It targets Dagger v1.0.0.

## Quick start

At the root of a Git repository. Blood itself isn't needed: it runs in containers.

```sh
dagger module install github.com/dagger/blood-sdk
dagger module init blood --name ci-tools -y
dagger api call ci-tools container with-exec --args=pwd stdout
```

The last command prints `/src`. The module is in `.dagger/modules/ci-tools`:

| File | |
|---|---|
| `main.blood` | Your code |
| `package.blood`, `workspace.blood` | The Blood package. Yours too |
| `dagger-module.toml`, `dagger.gen.blood`, `dagger/` | Generated. `dagger generate` replaces them. Commit them |

A module's functions are the public functions of its main object, the struct with the module's name. Its `new` is the constructor; without one, its public fields are the constructor's arguments. Add a function to `main.blood`:

```blood
/// Counts the lines of the files in a directory.
pub fn CiTools.lines(
    m: CiTools,
    // The directory to read.
    // +ignore=[".git", "**/node_modules"]
    source: dagger.Directory,
) -> str needs { dagger.Engine } fails { dagger.Error } {
    dagger.container()
        .from(m.base_image)
        .with_mounted_directory("/src", source)
        .with_exec(["sh", "-c", "cat $(find /src -type f) | wc -l"])
        .stdout()?
}
```

An edit to a function's body runs at the next call. Run `dagger generate -y` after changing the module's API: its functions, their arguments, or the fields of its objects.

## Third-party modules and packages

**A Dagger module**, in any language. From the module's directory:

```sh
dagger module client add github.com/shykes/daggerverse/hello@v0.3.0 -y
```

Its API is then in `dagger.hello`, with `new` as its constructor. A local module works the same way, by path: `dagger module client add ../other -y`.

**A Blood package.** Add it to the `deps` of `package.blood`, then run `dagger generate -y`, which pins it in `package.lock`:

```blood
Dep { name: "humanize", source: .Git { url: "https://github.com/infinitytmbots/humanize.blood.git", tag: "v0.1.0" }, caps: [] }
```

One function that uses both:

```blood
pub fn CiTools.greet(m: CiTools, name: str = "Blood") -> str needs { dagger.Engine } fails { dagger.Error } {
    let _ = m
    let hello = dagger.hello.new().hello(name: name.clone(), shout: .Some(true))?
    let size = dagger.directory().with_new_file("hello.txt", hello).file("hello.txt").size()?
    "$hello (${humanize.bytes(size.to_u64() * 1000)})"
}
```

### Packages of your repository

A module can use a package from anywhere in its repository, and several modules can use the same one. Name its directory in `package.blood`, then run `dagger generate -y`:

```blood
Dep { name: "shared", source: .Path { path: "../../../lib/shared" } }
```

Don't add it to the module's `workspace.blood`. The packages that it uses come along: those it names by path, and those it finds by name in the `workspace.blood` around it. Edits to them run at the next call. Generate again after changing which packages are used.

A shared package can use the Dagger API: give it `Dep { name: "dagger" }`, which is the generated package of whichever module calls it.

This works in Dagger, but Blood on your machine can't check such a module from its own directory. Run it from the root of the repository, with a `workspace.blood` there that lists the module, its `dagger` directory and the shared packages. That workspace can list only one module that Dagger generates for: each has a package called `dagger`, and Blood wants names to be unique.

## The API in Blood

- A function that returns an object, such as `container()` or `.from(...)`, is lazy and pure. One that returns a value runs the pipeline: it `needs { dagger.Engine }` and `fails { dagger.Error }`.
- Required arguments go by position, and optional ones by name: `.with_exec(["cat"], stdin: "hi")`. An optional argument without a default is an `Option`: `platform: .Some(dagger.Platform.of("linux/arm64"))`.
- `dagger.Error` has the message, and for a failed exec `exit_code()`, `stdout()` and `stderr()`. Make your own with `fail dagger.error("no Dockerfile")`. A function can fail with your own error type too: derive `Show`, so that it can say what went wrong.
- `all { a()?, b()? }` runs pipelines at the same time. It `needs { std.tasks.Tasks }`.

| Blood | API |
|---|---|
| `str`, `i64`, `f64`, `bool` | String, integer, float, boolean |
| `Option<T>`, `Vec<T>` | An optional value, a list |
| `dagger.Container`, `dagger.Platform` … | The API's objects, enums and scalars |
| A `struct` or plain `enum` of the module | An object or enum of the module. A field without `pub` is kept between calls, and isn't in the API |
| A default value | An optional argument |

The comment above a declaration is its description. So is the `//` comment above a parameter. A line that starts with `+` configures it:

| On a function | |
|---|---|
| `+check` | `dagger check` runs it. It returns nothing, and fails when it finds a problem |
| `+generate` | `dagger generate` runs it. It returns a `dagger.Changeset` |
| `+up` | `dagger start` runs it. It returns a `dagger.Service` |
| `+cache=never`, `+cache=session`, `+cache="10m"` | How long a result is kept |
| `+deprecated="reason"` | |

| On a parameter | |
|---|---|
| `+default_path="/"`, `+default_address="..."` | What an omitted directory, file or other object is |
| `+ignore=["**/node_modules"]` | Files to leave out of a directory |
| `+deprecated="reason"` | |

## Tests without an engine

`dagger.Engine` is a Blood service, so a test can replace it:

```blood
namespace ci_tools

test "lines returns what the container printed" {
    // The answer to every query.
    let data = r#"{"container":{"from":{"withMountedDirectory":{"withExec":{"stdout":"3"}}}}}"#
    provide { dagger.Engine.Stub(data) } {
        let m = CiTools { base_image: "alpine", source: dagger.Directory.load("any") }
        assert m.lines(dagger.Directory.load("any"))? == "3"
    }
}
```

Put it in a file that ends with `_tests.blood`, which a module's build leaves out. The SDK has Blood in a container, to run it without installing it:

```sh
dagger api call blood-sdk toolchain with-directory --path=/src --source=.dagger/modules/ci-tools with-exec --args="sh,-c,blood pkg fetch && blood test" combined-output
```

## Programs that aren't modules

`dagger module client add` also works in a directory with a `package.blood` that isn't a module. The program needs `Dep { name: "dagger" }`, the generated `dagger` directory among the members of its `workspace.blood`, which can be one around it, and a session, which `dagger api with-session ./program` gives it. See [`e2e/fixtures/plain`](e2e/fixtures/plain).

## Upgrading

`dagger module update blood-sdk`, then `dagger generate -y`. If you also run Blood outside of Dagger, set `toolchain` in the module's `workspace.blood` to the release the SDK builds with, which is 0.0.20 now. In Dagger, modules build with the SDK's release whatever they pin.

## Settings

In the scope's `settings` in `dagger.toml`, or as options of `dagger module init blood`:

| Setting | |
|---|---|
| `template` | `default` or `empty` |
| `release` | `true` builds the module's process optimized. It takes about six times the CPU to build, and doesn't make a call faster unless the module computes a lot itself |

## Limits

- Interfaces and collections of the module's own aren't supported. Neither are calls of a module to its own API.
- Integers are `i64`. A parameter with a default comes after those without, as in all of Blood.
- On Linux arm64, the toolchain is tested under emulation, and the SDK isn't tested on an arm64 engine.
- A trait of yours with a method that has a common name, such as `get`, `len`, `read` or `decode`, makes Blood check much of its standard library again in every cold build. See [docs/performance.md](docs/performance.md).

## Working on the SDK

| Path | |
|---|---|
| `blood-sdk.dang` | The SDK module: finds and generates scopes |
| `codegen/` | The generator, in Blood: clients from schemas, a module's dispatcher and types from its source |
| `sdk/` | The library that modules get, in Blood. `core.gen.blood` comes from `hack/generate-core.py` |
| `entrypoint/` | What builds and runs a module, in Dang |
| `e2e/run.py` | Uses the SDK through the `dagger` CLI as this page does, and writes [`e2e/report.md`](e2e/report.md). `--sdk github.com/dagger/blood-sdk@<ref>` tests what is published instead of the checkout |
| `bench/run.py` | Compares the SDK with the Go and Ruby SDKs |
| `.dagger/modules/toolchain-image/` | Builds, tests and publishes the image of the Blood toolchain. It is a Blood module on this SDK |

### The toolchain image

`ghcr.io/dagger/blood` has what Blood opens to build a program, for amd64 and arm64: Blood and its standard library, LLVM and LLD, Clang and the C library's headers for packages with C code, and Git, on `debian:trixie-slim`. It has no C++.

```sh
dagger check 'dag://#ToolchainImage.test'                   # a few minutes: arm64 is emulated on amd64
dagger api call toolchain-image publish --dry-run           # to a registry that ends with the call
dagger api call toolchain-image publish                     # with your docker login of ghcr.io
```

For a new release of Blood, change its version and the two checksums in the module's `main.blood`, and publish. `publish` tests the image first and prints its address with its digest.

## License

[Apache 2.0](LICENSE). Blood, in the toolchain image, has [its own](https://github.com/anomalyco/blood/blob/dev/LICENSE).
