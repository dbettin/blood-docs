# sayan 0.1.0

Deploy static sites to [Sayan Pages](https://sayanserver.ir/dashboard/pages) from a terminal or CI. The CLI uses Blood for HTTPS, credentials, TOML and ZIP packaging. It uses the system browser for dashboard links. It needs no curl, external archiver or FFI binding.

## Build and try it

Use Blood 0.0.19 with the native build prerequisites for your platform. The lockfile pins a compatible HTTP package revision.

```sh
blood pkg fetch
blood build --release
blood run -- pages --help
```

Run `./sayan` on Unix or `.\sayan.exe` on Windows. The examples assume the executable is on your PATH. Start with an offline check from a project containing a built site.

```sh
sayan pages deploy ./dist --dry-run
```

A dry run builds the actual ZIP and lists its files and sizes. It requires no credentials or network. Review this list before publishing a directory.

## Publish with a personal token

After login, run `sayan pages deploy index.html` in an unlinked directory. Choose a project by number, enter your own site name, or select the random name shown in the menu. Press `Q` to cancel. The CLI saves the project ID for future deploys. If your token cannot list projects, enter the dashboard ID. To restart setup after saving the wrong ID, run `sayan pages unlink` and deploy again.

1. Run `sayan auth login`. Sign in on the [API tokens page](https://sayanserver.ir/dashboard/settings?tab=api-tokens), create a scoped token and paste it into the hidden prompt. Choose a local passphrase when prompted.
2. Run `sayan pages list` to find an existing site or create one with the commands below.
3. Replace `PROJECT_ID` with the returned ID. Link the project directory once. A personal-token link defaults to preview.

```sh
sayan pages check my-site
sayan pages create my-site --name "My Site"
sayan pages link PROJECT_ID --use-token
sayan pages deploy ./dist
sayan pages open --preview
```

For subsequent changes, rebuild your site and run `sayan pages deploy`. Run `sayan pages deploy --production` to publish to the live site. For a one-off preview use `sayan pages deploy ./dist --project PROJECT_ID`. This leaves the saved link unchanged.

Personal-token deployment uploads an immutable site version, then requests deployment using the current environment revision. It uses the static handler with SPA mode off. A pending deployment can return a receipt with `active: false`. Check `sayan pages versions` before retrying an uncertain write. The CLI does not replay writes automatically.

### Token grants

Each [Sayan API grant](https://docs.sayanserver.ir/#tag/api-tokens) is a method and a path template. Grant only the routes you need. Account permissions also apply.

| Task | Routes |
| --- | --- |
| List, inspect, open and review versions | `GET /api/pages` |
| Check an address | `GET /api/pages/availability` |
| Create a site | `POST /api/pages` |
| Read deployment revisions | `GET /api/workers/{workerId}` and `GET /api/workers/{workerId}/environments` |
| Upload and deploy with a token | `POST /api/workers/{workerId}/pages` and `POST /api/workers/{workerId}/environments/{environment}/deployments` |
| Publish a saved version | `GET /api/pages`, `GET /api/workers/{workerId}/environments` and `POST /api/workers/{workerId}/environments/{environment}/deployments` |
| Manage Git | `GET /api/pages` for status and key rotation. `PUT /api/pages/{workerId}/git` for setup or rotation. `DELETE /api/pages/{workerId}/git` to disconnect. |
| Inspect files, download an asset or save the thumbnail | `GET /api/pages/{workerId}/versions/{versionId}/files`, `/file` or `/thumbnail` under the same version |
| Read or edit text | `GET` or `POST /api/pages/{workerId}/versions/{versionId}/source`. Edits also need `GET /api/workers/{workerId}`. |

## Inspect and publish saved versions

Run `sayan pages versions` to see which versions are active. Replace `VERSION` below with a version ID. These commands use a personal token. The version commands accept `--project ID` if you have no directory link.

```sh
sayan pages files VERSION
sayan pages download VERSION index.html --output edited.html
sayan pages thumbnail VERSION --output thumbnail.html
sayan pages source VERSION
```

Downloads require a new destination file. Sayan returns thumbnails as HTML. Treat them as untrusted content. The source command lists editable text files. Adding `--json` prints their full contents.

After editing the downloaded file, run `sayan pages save VERSION index.html --from edited.html`. The command creates an unpublished version. Add `--spa` for single-page routing. Use its returned ID in the following commands.

```sh
sayan pages publish NEW_VERSION --preview
sayan pages open --preview
sayan pages publish NEW_VERSION --production
```

Publishing reuses the exact saved version. To roll back, choose an earlier ID. The default target is preview. Only `--production` makes a saved version live.

## Publish with a project key

For an existing Git-configured site, run `sayan pages link`. Enter its dashboard URL or ID, then paste the deploy key at the hidden prompt. You can also start with `sayan pages deploy index.html` and follow the first-run prompts.

**A deploy key publishes to the destination configured in Sayan, which may be production.** Explicit `--preview`, `--production` or `--project ID` switches to personal-token deployment. Use `sayan pages info [PROJECT]` to inspect the configured destination. The info, open and versions commands accept the linked project, a project ID or a slug.

Use `sayan pages link --generate-key` only if you intend to **revoke the previous key**. After you type `replace`, the CLI resubmits the site's existing Git settings, then saves the new key locally. Any CI workflow using the previous key must be updated. Run `sayan pages unlink` to remove just the local link.

Run `sayan pages git status` to inspect the Git settings. To connect a repository, use `sayan pages git connect https://github.com/OWNER/REPO --branch main --output dist --project PROJECT_ID`. The CLI accepts GitHub and GitLab HTTPS URLs. Add `--spa` for single-page routing or `--production` for live deploys. The default target is preview.

Connecting replaces the deploy key and links this directory. Running `sayan pages git disconnect` revokes the key and removes matching local key links. Both operations require typed confirmation.

## Choose files

- `sayan pages deploy index.html` sends one file as the root `index.html`.
- `sayan pages deploy .` or `sayan pages deploy ./dist` includes nested assets. The directory must contain a root `index.html`.
- Without a path, the CLI uses the configured directory, then `dist/` if it contains an index, then a single `index.html`.

Optionally place `sayan.toml` in the project root. The CLI searches the current directory and its parents up to the Git root. The directory is relative to the config. Explicit paths are relative to the working directory. The optional project ID guards against publishing with a mismatched link or CI override. Keep all secrets out of this file.

```toml
[pages]
directory = "dist"
project = "YOUR_PROJECT_ID"
```

The packer skips symbolic links, special files, hidden names except `.well-known`, common credential files, dependency folders and `sayan.toml`. It cannot detect every secret. Add a `.sayanignore` to the **directory being uploaded**, such as `dist/.sayanignore`.

```text
# Match a filename anywhere
*.map
# Match a directory anywhere
drafts/
# Match a path from the upload root
/internal/notes.txt
```

Matches are case-sensitive. A star matches within one path component. Paths containing a slash are root-relative. Negation, character classes, question marks and double stars are unsupported. The limits are 2,048 files, 8 MiB per file, 32 MiB expanded and 16 MiB zipped.

## Credentials and automation

Run `sayan auth test-gui` to preview the masked dialog with dummy text. Sayan discards the input without accessing your credentials.

For AI agents running on your desktop, add `--gui` to the command, for example `sayan --gui invoice list --json`. Enter secrets directly in the masked Sayan CLI dialog. The agent receives the command result. Only approve prompts you expect.

The flag covers vault passphrases, API tokens and Pages deploy keys. An unlocked session or environment credentials can avoid a prompt. `--with-token` and `--with-key` still read stdin. Supply a project ID for `sayan --gui pages link PROJECT`. Other questions and destructive confirmations still require a terminal.

Dialogs use Windows PowerShell, macOS `osascript`, or `/usr/bin/zenity` on Linux. Each prompt needs a desktop session. Cancellation, a five-minute timeout or a missing helper stops the command without a terminal fallback.

By default, each command that needs saved credentials asks for the passphrase once. To share an unlock across terminals, run the following after login.

```sh
sayan auth unlock --ttl 30m
sayan auth status
sayan pages list
sayan auth lock
```

`sayan auth unlock` defaults to **15 minutes**. Choose a whole number of seconds, minutes or hours from `1s` to `24h`. The deadline stays fixed as you work. Unlocking again requires your passphrase and starts a fresh session. Closing the terminal leaves the session running. The agent exits when time runs out or you run `sayan auth lock`.

`sayan auth status` reports the remaining time without prompting. While the vault is locked, it hides the saved token source and directory links. Use `--json` to read `credentials` and `remainingSeconds`. Locking preserves the saved login. Logging out with `sayan auth logout` also deletes the saved token and all local links. Neither command revokes remote credentials, cancels work already in progress, or clears environment variables.

### How the local agent works

The native executable starts a background copy of itself and passes a derived vault key through a private pipe. The agent keeps that key in memory, listens only on IPv4 loopback and authenticates requests with a fresh challenge and HMAC-SHA256. Responses use AES-256-GCM. The agent checks expiry and revocation before sending a key.

**Any local process that can read the temporary `agent.bin` file can use the unlocked vault.** The file contains a port and a random session secret. Keep the profile directory private. Avoid timed unlocks on shared accounts. The agent removes the file at expiry or lock. A stale file after a crash cannot unlock the vault on its own. The empty `agent.bin.lock` file coordinates agent ownership.

Blood 0.0.19 provides secret input, random bytes, memory wiping, Argon2id and AES-GCM. Its standard library has no native OS keychain interface. Each vault uses a random salt. Each save uses a fresh AES-256-GCM nonce. Argon2id uses 64 MiB, three iterations and one lane. **Blood's cryptography and TLS are pre-alpha and unaudited.**

Use a long, unique passphrase of at least 12 bytes. An existing plaintext store migrates atomically on its next successful read. Despite its legacy name, `auth.json` now contains encrypted binary data. The path is `%LOCALAPPDATA%\sayan\auth.json` on Windows or `$XDG_CONFIG_HOME/sayan/auth.json` on Unix (default `~/.config/sayan/auth.json`). The session file lives alongside it. Windows inherits profile permissions. Unix uses mode `0600`. There is no passphrase recovery. If necessary, log out to clear the file and sign in again.

### Automation

For CI, inject secrets through your CI secret manager. Choose one workflow.

- Set `SAYAN_API_TOKEN` and use `sayan pages deploy ./dist --project PROJECT_ID --preview`.
- Set both `SAYAN_PAGES_PROJECT` and `SAYAN_PAGES_KEY` and run `sayan pages deploy ./dist`.

These credentials override the saved values. Partial Pages overrides are rejected. To access a saved store noninteractively, supply `SAYAN_PASSPHRASE` through a secret manager. The commands `sayan auth login --with-token` and `sayan pages link ID --with-key` read secrets from stdin. Use `--no-browser` for manual browser setup.

## CLI conventions

Run `sayan --version`, `sayan help pages` or `sayan pages deploy --help`. Use `--json` for scripts. Errors go to stderr. Exit codes are `0` for success, `1` for operational failures and `2` for usage errors. Color defaults to interactive terminals. Use `--no-color`, `NO_COLOR`, or `--color auto|always|never`. JSON output never includes terminal styling.

Generate shell completions with `sayan completion powershell`, `bash`, `zsh` or `fish`. To enable them for the current PowerShell session, run the following with a trusted local build.

```powershell
. ([scriptblock]::Create((sayan completion powershell | Out-String)))
```

Public commands include `sayan status`, `sayan incidents`, `sayan catalog list` and `sayan catalog offers`. A scoped personal token also enables instance inspection, confirmed stop and restart actions, Docker logs, wallet balances and invoices. Run a command group with `--help` for its options.

## Development

[core](core/) contains reusable API, archive, configuration and storage operations. [cli](cli/) handles arguments, terminal presentation and prompts.

### Test the CLI

Run `blood check`, `blood lint cli core tests` and `blood test --timeout 150` from the repository root. The suite uses fixture credentials and stubbed Sayan responses. It needs the Blood compiler on PATH, native build tools and local loopback access. It never needs a Sayan account.

- Blood's `verify` package generates arguments, Unicode ignore patterns and site archives. An independent matcher checks ignore rules. Archive tests unpack the ZIP and compare file contents.
- The deployment tests cover 288 combinations of project selection, credentials, environment and dry run. They also inject failures at each HTTP step and check exactly which requests went out.
- [The release test](tests/release_tests.blood) builds a fresh executable in a temporary directory. It runs separate processes for offline packaging, JSON errors, login, unlocking, linking, expiry and logout. It leaves the installed CLI and your profile alone.

Before a release, run this in PowerShell 7 to bypass cached verdicts and stop on the first failed command. Blood 0.0.19 runs tape tests in the VM. The guarded native run excludes those tests, then the last two commands exercise them separately.

```powershell
$previous = $env:BLOOD_NO_VERDICT_CACHE
try {
    $env:BLOOD_NO_VERDICT_CACHE = '1'
    blood test --release --guard --skip-tag vm --timeout 150 &&
        blood test --tag vm --seeds 1024 &&
        blood test --tag vm --fuzz 1000
} finally {
    $env:BLOOD_NO_VERDICT_CACHE = $previous
}
```

To reproduce a tape failure, run the exact `blood test` command Blood prints with the seed or replay token. For a failing `verify.property`, use its replay token in the property's `replay` option. Keep the smallest failing case as a regression test.

### Offline OpenAPI contracts

Run `blood test --tag contract` to test responses from the [pinned snapshot](tests/sayan-responses.json). The regular suite includes these tests. No command in the test suite fetches the reference or contacts Sayan.

The snapshot comes from the OpenAPI 3.0.3 document in [Sayan's API reference](https://docs.sayanserver.ir/). It covers 499 operations on 430 paths, 1,222 response entries and 529 referenced schemas. The [HTTP tests](tests/response_tests.blood) exercise 1,236 cases because some statuses support multiple media types.

- For 974 JSON cases, the [fixture generator](tests/schema_tests.blood) builds representative values and exercises the CLI's JSON response handling. It selects one union branch, uses synthetic IDs and stops recursive arrays at an empty list.
- For 26 binary cases, tests check byte preservation. The bytes are synthetic and do not represent valid images.
- For 236 entries without a documented body schema, tests use an empty body and check status handling. The 40 `default` responses use HTTP 500 as a representative status.

The [Pages tests](tests/pages_contract_tests.blood) send every declared success and error for the 11 `/api/pages` operations through the implementation. The [command tests](tests/command_contract_tests.blood) check text and JSON output for public, billing, instance and Docker commands. Routes the CLI does not implement receive HTTP coverage only. Generated examples cannot cover every valid payload, undocumented response or server-side behavior.

To refresh the snapshot, save the public reference page as HTML or obtain its OpenAPI JSON. Run the standalone [Blood exporter](tools/snapshot.blood) from the repository root. For example, in PowerShell 7, run the following commands. Only the download step needs network access.

```powershell
$doc = New-TemporaryFile
try {
    Invoke-WebRequest https://docs.sayanserver.ir/ -OutFile $doc.FullName -ErrorAction Stop
    blood run tools/snapshot.blood -- $doc.FullName
} finally {
    Remove-Item -LiteralPath $doc.FullName
}
```

Review `git diff -- tests/sayan-responses.json`. Run `blood test --tag contract` with `BLOOD_NO_VERDICT_CACHE=1` after changing the snapshot. Investigate changes in the expected counts and model transitions before updating assertions.

### Offline model checking

Run `blood test --tag model` for just the model checks. The regular and guarded release suites include them. Neither suite needs a live site, account or API token.

- [Key revocation](core/key_model_tests.blood) covers all 125 ways three folders can link to two projects by token or deploy key, including unlinked folders. Blood checks 2,125 transitions against an in-memory credential store. Revoking one project's keys must preserve token links, other projects and the account token.
- [Pages publishing](core/publish_model_tests.blood) explores seven states and 44 transitions. The four Worker operations supply the response shapes and 26 error transitions. Blood checks that every modeled sequence of replies terminates. It replays each transition against the real publisher with stubbed HTTP for both preview and production. The test checks request order, revisions, activation target and receipts. A timeout, conflict, malformed response or mismatched response must stop the operation without another write.

Both tests require Blood's `.Proved` verdict and assert the graph sizes. These guarantees apply to the modeled inputs and transitions. The tests cannot detect upstream API changes or establish what permissions a particular token has.

See [API feasibility notes](docs/cli-feasibility.md) for the wider feature set and future MCP integration.
