# blood-agent

English | [简体中文](README.zh-CN.md)

Application-layer building blocks for agents written in Blood: agent loop, tool registry, memory, RAG retrieval and DAG workflows — one package, exported by module.

Secondary to the general libraries: Blood is a language AI agents write code in, and this package is for the cases where that code is itself an agent.

Blood is a language AI agents write code in, and most Blood code is
AI-generated with little human review. This package is designed for
that: predictable names, simple signatures, structured machine-readable
errors, copyable examples, deterministic behaviour, no hidden global
state, and inline tests as the specification (`blood test` verifies
every module). One big package on purpose — an agent does not care how
large a package is, only whether the function it needs works.

Tested on Blood 0.0.21 and 0.0.22 (CI matrix) (pre-alpha). Zero dependencies beyond `std`.

## Install

```sh
blood pkg add github:monikalnbo/blood-agent@v0.1.0
# or vendor locally with blood-pip:
blood-pip install blood_agent --target my-app
```

## Modules

| Module | File | API size |
|---|---|---|
| `blood_agent.agent` | `agent.blood` | 38 public items |
| `blood_agent.tools` | `tools.blood` | 38 public items |
| `blood_agent.memory` | `memory.blood` | 39 public items |
| `blood_agent.rag` | `rag.blood` | 19 public items |
| `blood_agent.workflow` | `workflow.blood` | 22 public items |

Call functions by qualified name, e.g. `blood_agent.<module>.function(...)`.
There are no imports in Blood.

## Example

```blood
// Register tools, then drive the loop step by step; see agent.blood tests
// for a full simulated trajectory (tool call -> result -> final answer).
```

More copyable examples live in each module's inline tests.

## Tests

```sh
blood test   # runs every module's inline tests
```

CI (`.github/workflows/ci.yml`) runs the same on push and pull requests.

## Contributing

Pull requests are reviewed before merge. A PR must: pass `blood test`
(CI shows the status), explain what changed and why, and add or update
inline tests for new behaviour. AI assistance is welcome — disclose it
in the PR description.

### Early launch incentive

As an early launch incentive for early contributors: **three merged
PRs = $0.50**. Submit three PRs across the five Blood ecosystem
packages (blood-kit, blood-graphics, blood-net, blood-agent,
blood-pip); only PRs that pass CI and are merged count, trivial or
spam PRs do not. Rewards are paid out together by the maintainer,
lnbo, on the project's first anniversary. To claim yours, email
3874471438@qq.com and confirm the payout channel privately — please
do not post payment details in PRs or issues.

## Limitations & compatibility

- Blood is pre-alpha (tested 0.0.21 / 0.0.22): no back-compat before 1.0, APIs may need
  adjustment per Blood release. Only core language + `std` services are
  used, to stay portable.
- Blood ships official packages (`pkg/math`, `pkg/http`, `pkg/ui`, …)
  and a rich `std`. This is a lightweight, readable, agent-friendly
  alternative set, not a replacement for the official packages.
- Module-specific limits are documented at the top of each `.blood` file.

## License

APACHENC-1.0 (Apache License 2.0 + NO CLAUDE exclusion) — **source-available**,
not OSI open source. See [LICENSE](LICENSE).
