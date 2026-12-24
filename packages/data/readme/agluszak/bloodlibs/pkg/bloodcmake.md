# bloodcmake

Parse CMake scripts, evaluate their arguments and conditions, and run whole
projects with open settings in Blood 0.0.22. The library uses only the standard library and needs no host
capabilities. It takes text and returns typed values.

```blood
namespace example

test "read a package request" {
    let script = "if(WITH_TLS AND NOT TLS_VERSION VERSION_LESS 3)\n  find_package(OpenSSL $${TLS_VERSION} REQUIRED COMPONENTS SSL)\nendif()\n"
    let nodes = bloodcmake.nest(bloodcmake.parse(script)?)?
    let vars = bloodcmake.Variables.new()
    vars.set(.Normal, "WITH_TLS", .Known("ON"))
    vars.set(.Normal, "TLS_VERSION", .Known("3.0"))

    let .If { branches, .. } = nodes[0] else { fail NotFound {} }
    let condition = bloodcmake.Condition.parse(bloodcmake.evaluate(branches[0].command.arguments, vars)?)?
    assert condition.evaluate(vars) == .True

    let .Command(command) = branches[0].body[0] else { fail NotFound {} }
    let args = bloodcmake.known_texts(bloodcmake.evaluate(command.arguments, vars)?) ?? (fail NotFound {})
    let package = bloodcmake.parse_find_package(args)?
    assert package.name == "OpenSSL" && package.requirement == .Required
    let version = package.version ?? (fail NotFound {})
    assert version.minimum == "3.0" && version.maximum is .None
    assert package.components[0].name == "SSL"
}
```

## Projects

`run_project` runs the `CMakeLists.txt` of a directory with everything that it
includes. `run_script` runs one script like `cmake -P`. They handle variables,
control flow, functions, macros, `include` and `add_subdirectory` themselves
and report every other command, such as `find_package` or `add_library`.

Settings stay open: a cache entry or environment variable without a given
value can be anything. Each command comes with the condition under which it
runs, and with whether it runs if nobody changes a setting.

```blood
namespace example

test "list what a project looks for" {
    let vars = bloodcmake.Variables.new()
    vars.set(.Normal, "WIN32", .Known("OFF"))
    let found: Vec<str> = []
    let problems = bloodcmake.run_project("/p", mut vars,
        { path => if path == "/p/CMakeLists.txt" {
            .Some("option(WITH_TLS \"\" OFF)\nset(TLS OpenSSL)\nif(WITH_TLS AND NOT WIN32)\nfind_package($${TLS} 3)\nendif()")
        } else { .None } },
        { _ => .Unknown },
        { made, mut _ => {
            if made.name == "find_package" && !made.rehearsal {
                let args = bloodcmake.known_texts(made.arguments) ?? []
                found.push("${args[0]} if ${made.guard.to_str()}, by default ${made.by_default == .True}")
            }
            false
        } })
    assert problems.is_empty()
    assert found == ["OpenSSL if WITH_TLS, by default false"]
}
```

The caller passes three functions:

- `read` returns the text of a file.
- `answer` answers questions of conditions, as in `evaluate_with` below.
- `call` receives each command. It returns `true` if it has set the variables
  that the command sets. Otherwise they become unknown.

A `Residual` is what is left of a condition: atoms joined by `all`, `any` and
`negate`. `to_str` writes it like a condition in `if()`, and `evaluate` decides
it from answers for its atoms. Each atom lists its inputs. Inputs with the
version `UNDECLARED` or `DECLARED` are settings, so evaluating the text of the
atom with values for them gives the result. Equal inputs always have equal
values.

A loop over an unknown list is reported once, with `repeated` set and with what
holds in each round. Commands with `rehearsal` set only prepare this and come
again.

### Assumptions

The result is exact only if these hold:

- The run does not end with a fatal error, unless a guard says so.
- Unknown values have no unbalanced brackets and no backslash at the end.
- A command that is not known sets only variables that its arguments name, and
  variables that never had a value. It sets no option that is declared later.
- A command that sets a variable with a wholly unknown name, such as
  `set(${name} 1)`, sets none that has a value. `run_project` reports these
  commands as `UnknownName`. If a part of the name is known, all variables that
  fit become unknown. Only names that start with `CMAKE_` or `PROJECT_` do not
  if the start is the unknown part.
- A word in a comparison is text unless the script or the caller gave a
  variable of this name a value.
- A module comes from the first known directory of `CMAKE_MODULE_PATH` that has
  it.

### Limits

- `Find` modules, modules of CMake itself, regular expressions, `file`,
  `try_compile` and generator expressions are left to the caller.
- Files whose path is not known are not followed, for example after
  `file(GLOB)` or below a directory that a setting changes.
- In a value with several unknown parts, the text can have a semicolon next to
  a part that is empty. CMake leaves it out. Such a value has an input without
  a name.
- A run stops after `MAX_STEPS` commands. Calls deeper than `MAX_CALL_DEPTH`,
  and recursion that no known condition ends, are not followed. Both are
  reported as `LimitExceeded`.

## Syntax

- `parse` returns commands in order. Every argument keeps its kind, raw text,
  line, column and byte span. Comments are dropped. A `SyntaxError` carries a
  kind and a one-based line and column.
- `nest` groups commands into `if` branches and `foreach`, `while`, `function`,
  `macro` and `block` bodies. It refuses mismatched and unclosed blocks.

## Evaluation

`Variables` holds normal, cache and environment values. Each one is `Known`,
`Unset` or `Open`. An open value has the text that is left, the inputs that
decide it, and its default if no setting is changed. A name that was never set
is unset, or open after `assume_unknown` for its domain.

- `expand` replaces the references and escapes in one text.
- `evaluate` expands a command's arguments and splits unquoted ones into list
  elements. An argument that refers to an open value is `Open` too.
  `known_texts` returns plain strings if there are none.
- `configure` replaces references in a template like `string(CONFIGURE)`.
- `Condition.parse` reads evaluated `if()` arguments with CMake's precedence.
  `evaluate` returns `True`, `False` or `Unknown`, and `residual` returns what
  is left to decide.
- `split_list`, `compare_versions`, `is_on` and `is_off` are also available.

`evaluate_with` passes questions about files, commands, policies, targets,
tests, paths and regular expressions to the caller:

```blood
namespace example

test "answer a question" {
    let vars = bloodcmake.Variables.new()
    let commands = bloodcmake.parse("if(TARGET zlib OR EXISTS /missing)")?
    let condition = bloodcmake.Condition.parse(bloodcmake.evaluate(commands[0].arguments, vars)?)?
    assert condition.evaluate(vars) == .Unknown
    let result = condition.evaluate_with(vars) { question => match question {
        .Test { predicate, operand } => if predicate == .Target && operand == "zlib" { .True } else { .Unknown },
        _ => .Unknown,
    } }
    assert result == .True
}
```

## Commands

These functions take expanded arguments and return typed values, or an
`ArgumentError` for arguments that CMake refuses:

- `parse_find_package` reads both signatures, including version ranges.
- `parse_find` reads `find_file`, `find_library`, `find_path` and `find_program`.
- `parse_pkg_config_check` reads `pkg_check_modules` and `pkg_search_module`.
- `parse_option` and `parse_set` read `option` and every form of `set`.

## Traces

`parse_trace` reads the output of `cmake --trace-format=json-v1`, with or
without `--trace-expand`. It lists the numbers of lines that are not records.
`parse_trace_line` reads a single record.

```blood
namespace example

test "read a trace" {
    let trace = bloodcmake.parse_trace(r#"{"version":{"major":1,"minor":2}}
{"args":["ZLIB","REQUIRED"],"cmd":"find_package","file":"/p/CMakeLists.txt","frame":1,"global_frame":1,"line":4,"time":1.5}"#)?
    let call = trace.calls[0]
    assert call.command == "find_package" && call.line == 4
    assert bloodcmake.parse_find_package(call.arguments)?.name == "ZLIB"
}
```

Expanded traces do not split unquoted arguments into list elements, and do
not record which arguments were quoted.

## Differences from CMake

The behavior follows CMake 4.4.4 with every policy set to NEW.

- Input must be UTF-8.
- Blocks nest to 256 levels and parentheses in conditions to 128. Expanding
  the arguments of one command, or one template, stops at 16 MiB.
- A condition with one false side of `AND` is false even if the other side is
  unknown. CMake could still stop there, for example on an invalid regular
  expression. `OR` works the same way.
- Numbers that break off, such as `1e` or `0x`, can make `LESS`, `EQUAL` and the
  like unknown. CMake reads numbers with C's `scanf`, and glibc 2.39 takes `1e`
  as 1 while glibc 2.44 takes it as no number.
- `MATCHES` makes the `CMAKE_MATCH_` variables unknown to the rest of the
  condition.
- `configure` does not process `#cmakedefine` lines. It treats
  `CMAKE_CURRENT_LIST_LINE` as an ordinary variable.
- `parse_set` returns a cache value as written. CMake normalizes the elements
  of `PATH` and `FILEPATH` values and drops empty ones when it stores them.
- `parse_find` refuses `ENV VAR` in place of a name or option value.
- `parse_find` does not check that a `VALIDATOR` function exists.
  `parse_find_package` does not check whether `UNWIND_INCLUDE` is allowed in
  the calling file.
- Generator expressions remain plain text.

## Verification

Run `blood test`, `blood check` and `blood lint pkg/bloodcmake/src tests/compare_cmake` for local checks.

`blood run compare_cmake.main` checks the library against the
[CMake 4.4.4 release](https://github.com/Kitware/CMake/releases/tag/v4.4.4)
for x86-64 Linux. The driver uses `curl` to fetch the archive, verifies its
SHA-256 digest and unpacks it with `tar` in a temporary directory. To reuse
a download, run
`blood run compare_cmake.main -- --archive cmake-4.4.4-linux-x86_64.tar.gz`.
The same digest check applies.

The runner has CMake execute generated scripts and compares the results:

- All 1,524 parseable `.cmake` modules of the release: names, line ranges, raw
  arguments and expanded arguments of 58,059 commands. The remaining module is
  a template, and the runner checks that CMake refuses it too.
- 8,000 mutated and random scripts, including 2,402 syntax errors and 591
  expansion errors, plus 2,000 block structures and 3,687 templates.
- 10,348 conditions from the modules and 61,008 generated ones, with 12,847
  refused. For the 3,889 that evaluate to `Unknown`, it checks only that CMake
  accepts them.
- 17,200 generated calls to `find_package`, the four find commands, the two
  pkg-config commands, `set` and `option`, with 6,351 refused.
- The trace of a small configured project with a subdirectory and a deferred
  call.
- 1,000 random programs with functions, macros, loops, blocks and computed
  names. The interpreter must report the same 6,592 messages that CMake prints.
- 1,500 random programs with open settings, each run by CMake with four choices
  of settings. The guards must explain all 36,265 messages that CMake prints
  and allow no others. Over all runs, they decide 66,819 times whether a
  reported command runs.

It fails on any mismatch, and if any of these counts change. One module
condition is skipped because its regular expression is invalid when evaluated
on its own.

For some command fields the runner checks only that CMake accepts the call.
These are the search locations, `CONFIGS`, registry view, search options,
`GLOBAL`, `BYPASS_PROVIDER`, `NO_POLICY_SCOPE` and `OPTIONAL` of `find_package`,
the `NAMES_PER_DIR`, `REGISTRY_VIEW`, `VALIDATOR` and search options of the
find commands, and `FORCE` in `set`. It does not cover `QUIET` or `REQUIRED`
for `pkg_search_module`, which shares its parser with `pkg_check_modules`.

## License

[MIT](../../LICENSE)
