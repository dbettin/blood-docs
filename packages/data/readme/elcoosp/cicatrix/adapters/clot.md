# cicatrix.adapters.clot (R27 / G27) — delivered in clot

The memoised migration-planner adapter this lane scoped now ships in **clot** itself, as
`pkg/clot.cicatrix` (clot v0.15.0, tag `v0.15.0` = `4fe506b26ea5d1f7d5dcb2288323b94ec4879d01`), by
agreement with CLOT-1 (they keep it as the single carrier of the adapter; this folder keeps the frozen
contract constants only).

- Inputs: `clot.catalog` (key `schema`), `clot.replay` (key `migrations`), `clot.dialect` (key `dialect`).
- Queries: `clot.migration.diff` v1, `clot.migration.files` v1, `clot.migration.report` v1.
- Surface: `clot.cicatrix.plan(project_dir, tables, replay, dialect) -> PlanOutcome { plan, files,
  blocking, executions, hits, cutoffs }`.
- Result reported by CLOT-1: first run executes, second run 0 executions (hits), replay absorbs the
  files, a model edit re-executes the affected queries.

The blocker that stopped this lane (clot 0.14.0 declared `caps: [.Clock]` while its own migration
definitions need `.Fs` / `.Env`) was fixed in clot v0.15.0 (`pkg/clot/package.blood` now declares
`caps: [.Clock, .Env, .Fs]`). See [evidence/G27.md](../../evidence/G27.md).
