<div align="center">

<img src="assets/banner.svg" alt="vein.code — the lightweight agentic IDE being built in Blood. Code flows, agents assist, you approve." width="880">

[![Blood 0.0.23](https://img.shields.io/badge/Blood-0.0.23-8b0000?style=flat-square&labelColor=1a0505)](https://github.com/anomalyco/blood)
[![Status: 0.1.0-dev, unreleased](https://img.shields.io/badge/status-0.1.0--dev%20unreleased-b91c1c?style=flat-square&labelColor=1a0505)](#status)
[![License: MIT](https://img.shields.io/badge/license-MIT-8b0000?style=flat-square&labelColor=1a0505)](LICENSE)

[Website](https://californiaalmonds.github.io/vein-code/) ·
[Architecture](docs/architecture.md) ·
[Ship or Slop](https://www.youtube.com/@ShipOrSlopAI)

</div>

## What is Vein?

Vein is a lightweight code editor with an agentic AI panel, in the spirit of
Zed and VS Code — but written in
[Blood](https://github.com/anomalyco/blood), the pre-alpha systems language by
Anomaly, rendering as a native GPU window. No Electron. No web wrapper.

The agent works *with* you, not instead of you: it sees the file you're
editing, proposes changes as a diff, and **nothing is written or run until
you approve it**. Your code, your keys, your call.

> [!WARNING]
> **Vein is early.** The current build reports `0.1.0-dev` — unreleased, no
> binaries published — and Blood itself is pre-alpha (0.0.23, no backward
> compatibility promised before 1.0). Expect sharp edges. Do not use Vein —
> or Blood's unaudited crypto/TLS — in production yet.

## Status

**`0.1.0-dev` — in development, building in public. Not released; no
binaries published, nothing to download.** The code is on `main`
(branch-protected; changes land via pull request) and builds from source
with the Blood toolchain (below). 153 tests pass (91 core + 62 app,
headless), and CI is green on Linux, macOS and Windows — the Windows job
is continue-on-error while upstream Blood `ui` is experimental there, so
Windows is proven less strongly than Linux/macOS. The native window has
been rendered and screenshot-verified on Linux (software Vulkan under
Xvfb/lavapipe — see Screenshots). Documented security residuals in
[STATUS.md](STATUS.md) still block any release claim.

| Piece | State |
| --- | --- |
| Core logic: buffer, file tree, search, diff/patch, path guard | Done; 91 core tests |
| Native shell: tabs, editor surface, command palette, find | Done in dev build; GUI screenshot-verified on Linux |
| Agent layer (BYOK, diff apply/reject, command approval) | Done in dev build; synchronous, no streaming yet |
| Run panel + git panel | Done in dev build; run commands killed at a 60s deadline |
| Find in files (Ctrl/Cmd+Shift+F), dirty-quit guard | Done in dev build |
| CI: Linux / macOS / Windows | Green on all three (Windows experimental upstream, continue-on-error) |
| Editor clipboard, async agent/run | Blocked on upstream Blood `ui` surface |
| First release | Not yet — after security residuals close or are re-scoped |

Built in public on [Ship or Slop](https://www.youtube.com/@ShipOrSlopAI).

## Screenshots

Real captures of the `0.1.0-dev` window on Linux, rendered with software
Vulkan (lavapipe) under Xvfb — not a mockup, and not a GPU desktop. The
workspace shown is a throwaway test folder.

![Vein welcome screen: file tree, quick-open and command-palette shortcuts, and the approval-first agent note](assets/screenshot-welcome.png)

![Vein editor with syntax highlighting and the find bar showing two matches](assets/screenshot-editor-find.png)

![Vein editor with the agent panel open: "proposes, you approve"](assets/screenshot-agent.png)

## What works today (0.1.0-dev)

- **Editor** — open a workspace folder, file tree, tabs, multiline editing,
  dirty indicators, save, find/replace in file, find in files
  (Ctrl/Cmd+Shift+F), syntax highlighting, quick file switch, and a
  dirty-quit guard on Ctrl/Cmd+Q / palette Quit (save-all / discard / keep
  editing; the window close button cannot be vetoed yet — no upstream
  close-request hook).
- **Command palette** — keyboard-first actions, like you'd expect.
- **Agent panel** — bring your own key (any OpenAI-compatible endpoint).
  Chat with the current file/selection as context; proposed edits arrive as a
  diff you apply or reject. Agent-proposed commands are shown verbatim and run
  only on explicit approval (see the security model — approval is not a
  sandbox). Synchronous: the UI freezes during a call (120s timeout), no
  streaming yet.
- **Run panel** — run a command in the workspace, see stdout/stderr/exit code;
  commands are killed after a 60s deadline (synchronous, no mid-run cancel yet).
- **Git panel** — branch, changed files, diff view. Explicit per-workspace
  trust opt-in: git never runs just because you opened a folder.

Known limits: no editor clipboard yet (text fields only — upstream `ui`
does not expose the clipboard to `ui.run` callbacks), no streaming or
mid-run cancel, and the window-close veto above. Full list in
[STATUS.md](STATUS.md).

### Why Vein owns its buffer

Blood's `ui` editor widget can't yet expose edited text back to the app
(verified in 0.0.23), and an IDE that can't read its own buffer can't save
files. So Vein owns its buffer and renders visible lines itself —
which also gives real per-span syntax highlighting. Details in
[docs/architecture.md](docs/architecture.md).

## Architecture

<div align="center">
  <img src="assets/architecture.svg" alt="Vein architecture: vein.core pure logic feeds the native vein app shell; the bring-your-own-key agent connects through it, and an approval gate sits before anything is written" width="720">
</div>

Pure logic lives in `core/` (`vein.core`, no host access); the native shell
in `app/` owns host effects; the agent is bring-your-own-key. Full detail in
[docs/architecture.md](docs/architecture.md).

## Platforms

CI builds and tests Vein on all three platforms below. Only what CI
actually proves is claimed per platform — nothing more.

| Platform | Notes |
| --- | --- |
| **Linux** x86-64 | Native window needs Clang ≥ 19, Vulkan, `wgpu-native` v29, Wayland/XCB dev packages |
| **macOS** Apple Silicon | Xcode Command Line Tools ≥ 16.3 |
| **Windows** | Experimental upstream in Blood (Win32 / Direct3D 12 / DirectWrite) |

Dev/CI builds are unsigned/unnotarized; there is no release build yet.

## Build from source

You need the [Blood 0.0.23 toolchain](https://github.com/anomalyco/blood)
installed, plus the platform dependencies above. Then:

```sh
git clone https://github.com/californiaAlmonds/vein-code.git
cd vein-code

blood check
blood test core/
blood test app/
blood build vein.main --release -o dist/vein   # dist/vein.exe on Windows
./dist/vein [WORKSPACE_FOLDER]
```

On Linux, commands that compile the `ui` host C need Vein's compiler wrapper
(`BLOOD_CC=scripts/blood-cc`, plus a wgpu-aware clang shim) — follow
[CONTRIBUTING.md](CONTRIBUTING.md) for the exact Linux setup and why the
wrapper exists. Without the renderer pieces, headless tests still run;
opening a native window does not.

## Agent setup (BYOK)

The approval flow:

1. **You prompt** — current file and selection go as context.
2. **The agent replies** — chat and/or a proposed edit.
3. **You review the diff** — apply or reject it.
4. **Only then, disk** — rejecting writes nothing. Proposed commands are
   shown verbatim and run only on approval.

Vein never ships with anyone's API key. Configure your own endpoint:

```sh
export VEIN_AGENT_BASE_URL="https://api.openai.com/v1"   # any OpenAI-compatible API
export VEIN_AGENT_MODEL="your-model"
export VEIN_AGENT_API_KEY="…"                            # yours, stays on your machine
```

Keys live only in your environment or local config outside this repo — never
in the repo or the site.

## Security model

- The agent **never silently writes files or runs commands**.
  Every mutation is a diff you apply; every command is shown verbatim for your
  explicit approval.
- **Approved commands are not sandboxed.** They start
  in the workspace directory but run with your user privileges and can reach
  anything your account can. Read every command before approving it —
  approval is the only gate.
- Vein's own file writes are confined to the opened workspace;
  path-traversal and symlink escapes are rejected where detectable
  (residuals, including a check-then-act symlink-swap gap, are listed in
  [STATUS.md](STATUS.md)).
- Agent transport uses the system `curl` (Blood's TLS is
  unaudited upstream). The request body and a curl config file carrying the
  `Authorization` header are written to OS temp files created exclusively
  (`O_EXCL`) with mode `0600` and deleted after the call; the key is never
  passed in argv and Vein does not log it. HTTPS is enforced — plain HTTP
  is accepted only for `127.0.0.1`/`localhost` (local model servers), with
  an exact host boundary. Residual risk, stated plainly: the temp config
  briefly exists on disk (owner-only `0600` on POSIX; temp-dir ACLs on
  Windows), so a sufficiently privileged or same-user local process could
  still read it in that window.

## Roadmap

- **Now (`0.1.0-dev`)** — editor, palette, agent diffs, run + git panels,
  find in files, dirty-quit guard, 3-OS CI. Unreleased.
- **Next** — close or re-scope the security residuals; editor clipboard and
  async agent/run with cancellation (both wait on upstream Blood `ui`);
  streaming agent replies.
- **Later** — LSP support, real terminal, themes/settings UI, extensions,
  debugger, multi-root workspaces, signed/notarized releases.

## Independent project

Vein (vein.code) is an independent IDE project. It is not affiliated with
Anomaly (Blood's authors) or with other projects named "Vein" in the Blood
ecosystem. Built in public; feedback and issues welcome.

## License

[MIT](LICENSE) © Deepak Kumar

<div align="center">

**vein.code** — *code flows through it*

</div>
