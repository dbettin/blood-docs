# lothal-broker

A message broker built step by step in Blood.

## Requirements

- Windows with WSL2 + Ubuntu 24.04
- Blood 0.0.20 inside WSL (`~/.local/blood/blood`)
- Clang 18 + LLD + glibc sysroot installed under the user's home in WSL
- `blood.cmd` wrapper for calling Blood from PowerShell (`C:\Users\utkudemir\.local\bin\blood.cmd`)

## Commands

From the project root in PowerShell:

```powershell
blood test
blood test -k "hello_world" main_tests.blood
blood check
blood lint
blood build broker.main -o broker.exe
pwsh -File scripts/verify.ps1
```

To run the `broker.exe` binary built inside WSL:

```powershell
wsl -d Ubuntu -- ./broker.exe
```

## Agent-assisted development

This project follows test-driven development (TDD) with agent support:

- `AGENTS.md` — binding working rules for all agents
- `docs/tdd-workflow.md` — Red → Green → Refactor flow, roles, and test layers
- `docs/broker-scope.md` — Phase 2A scope, API, and non-goals
- `docs/phase-2b-scope.md` — Phase 2B scope, acknowledgement, redelivery, and non-goals
- `docs/roadmap.md` — phases and their status
- `queue.blood` / `queue_tests.blood` — `Message` and `InMemoryQueue` (FIFO with in-flight tracking)
- `.opencode/agents/` — `tdd-planner`, `test-author`, and `reviewer` subagents
- `opencode.jsonc` — project permissions (open this repository as the OpenCode project root)
- `scripts/verify.ps1` — test + check + lint + build verification gate

Test files are separate from production code: tests go in `*_tests.blood` files.

## Status

- Phase 1: Hello World application and test (completed)
- Phase 2A: `Message` and in-memory FIFO `InMemoryQueue` (completed)
- Phase 2B: In-flight tracking with `ack` / `nack` and redelivery (completed)
- Next phase: Phase 3 — persistence (awaiting user approval)
