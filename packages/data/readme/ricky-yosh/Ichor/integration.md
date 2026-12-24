# Blood process checks

[Build](../docs/getting-started.md) · [Reproduce CI](../tools/ci/README.md) · [Evidence](../PROGRESS/evidence.md)

Run from the repository root as an ordinary user with Blood 0.0.19 and
the locked packages fetched. Build matching release and development tools
with `sh tools/build.sh dev`. Set `ICHOR_BIN_DIR` to the absolute binary
directory if you use another build. Use a disposable checkout for CI.

```sh
export BLOOD_NO_VERDICT_CACHE=1
blood test integration/ --list --json
blood test integration/ipc_tests.blood --engine native --timeout 600
blood test 'ichorchecks.launcher test_create_edit_reopen' --engine native --timeout 600
```

The [driver](driver_tests.blood) creates a private directory and runs real
processes. Its [guard](cleanup.sh) can clean up even when a failed assertion
bypasses deferred cleanup. [Storage](storage_tests.blood) also checks file
identity, private SQL state and two real kills. Keep [model exploration and
replay](../verification/README.md) separate. Test helpers and adapters stay
outside shipped binaries.

## Selection

The [migration inventory](python-coverage.tsv) maps 38 Python sources
to 150 active cases. The historical comparison includes 39 additional
cases for the retired Projections tools. Prefix the last column with
`ichorchecks.` for an exact selector. Legacy paths identify the baseline.
Native-only controls need no legacy row.

CI verifies that every mapped case is discoverable and checks each selected
group against fresh native observations. **Smoke** and **full** are CI
groups. Other names in the group column are Blood tags. Select one tag at
a time. A bare `blood test integration/` would also request every manual
platform gate.

| Group | What runs |
| --- | --- |
| smoke | Raw debug rejection, delegation and launcher reopen |
| full | Smoke plus portable process cases, including crash recovery, delivery and recordings |
| tools, progress | Tool APIs and generated documentation in disposable copies |
| bench, timed | [Agent workflow](../tools/agent-bench/README.md) in full CI and [compiler delay](build_wait_tests.blood), on demand |
| graphics | [CPU editor settings](graphics_tests.blood) across restart |
| rune, lldb, bundle, platform | [Host-specific pairs](../PROGRESS/native-parity.md) |

The process drivers use Blood and ordinary system tools. Tests of existing
Python tooling invoke the real command or use [narrow API adapters](fixtures/observe.py).
Blood owns the inputs,
actions and assertions. Record the selected revision, tool versions and any
unavailable gate with the [verification evidence](../PROGRESS/evidence.md).
