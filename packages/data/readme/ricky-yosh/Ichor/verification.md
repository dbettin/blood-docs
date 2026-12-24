# Two-client scene edit pilot

Run from the checkout root with Blood 0.0.19 and its matching test dependency.
Build both the production and development servers and their clients first.

```sh
mkdir -p build
blood pkg fetch
blood build ichorcmd.cli.main --dev -o build/ichor
blood build ichorcmd.server.main --release -o build/ichord
blood build ichordev.cli.main --dev -o build/ichor-debug
blood build ichordev.server.main --dev -o build/ichord-dev
BLOOD_NO_VERDICT_CACHE=1 ICHOR_EVIDENCE="$PWD/build/evidence" \
    blood test verification/ --engine native --timeout 600 --show-output
```

Use `ICHOR_BIN_DIR` to select another build directory. The process cases require
the binaries. Missing operations, omitted reads, gaps and absent fault
witnesses make the pilot incomplete. Use `verification/qualify.sh` for the
additional planted build and fresh command replays. Standalone runs build clients
and servers in private working copies. [Full CI](../tools/ci/README.md#what-verified-means)
uses `--ci-server` to reuse the scanned production server after checking the source
manifest. It checks the server hash again after replay. A one-line change in the
separate mutant copy publishes the old name after a valid batch. The script retains both
source manifests, their SHA-256 digests, the patch, build commands,
binaries, and traces. Each copy, test run and replay has a fresh Blood store.

## Scope

The model starts with one root in scene-main at project revision 0, catalog
cat-1, generation cg-1. Both clients can write. Names and positions range
over the initial value and two replacements in the exact graph. The graph
admits two commits, then continues to check plans and typed rejections.
State identity includes per-field versions, the last competing write and
both plans. Exploration checks every reachable state and all offered edges,
including self-loops. No fairness or scheduling claim follows from it.
The longer model campaign uses four replacements, seed 41 and 256 trials of
up to 64 actions. The native histories use fixed regressions and seeds
8, 15, 22 and 30. Each group must hit the complete ordinary pilot case set.

Every native trial starts a fresh process with a new, private project.
Ordinary histories and the mutation run against the production server.
The adapter calls the normal CLI in order and checks both state reads and
the transaction stream after each operation. The fault case and its
unarmed control use the disposable development server. The test checks
that B can commit while A's failure remains armed,
then verifies consumption at precommit, unchanged state, a successful retry
with a fresh key and a separate unarmed control. Two negative controls
discard an observed event segment or the fault witness before checking.

## Replay

Each trial records the symbolic actions, token, redacted invocation sequence
and first divergence under `ICHOR_EVIDENCE` or a private temporary directory.
On failure, run the emitted command from the checkout with the original
binaries. The native test decodes the token itself and checks the suite,
seed, exact consumption, operation and divergence fingerprint. Reduction
uses at most 128 candidates, each valid trial using new grants and newly
bound plan digests. A changed failure cannot replace the witness. A clean
build must pass the same token without the failing fingerprint.

These checks sample SES-TYPE-002, SES-CONFLICT-005, SES-ATOMIC-019,
AG-EDIT-001 and AG-EDIT-005. Restricted projections, content generation
changes, crashes, durable recovery and uncontrolled schedules need separate
checks. Retain the working copy and provenance with the project
[evidence record](../PROGRESS/evidence.md#evidence-record).
