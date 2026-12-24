# blood-update

**Update checking against GitHub releases for Blood.** Builds the `releases/latest` API address, reads its JSON, compares versions and picks the installer to download. The library does no I/O: your program fetches the JSON and opens the link.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "update", source: .Git { url: "https://github.com/msalexms/blood-update", tag: "v0.1.0" }, caps: [] }
]
```

Then run `blood pkg lock`.

## Use

Here `OWNER` and `REPO` are the project you are checking. This caller runs `curl`, which ships with Windows 10 and later:

```blood
fn check_for_update(current: str) -> Option<update.Update> needs { std.sys.Process } {
    let .Some(api) = update.latest_release_url("OWNER", "REPO") else { return .None }
    let curl = std.sys.command("curl")
    for a in ["-fsSL", "--max-time", "15", "--max-filesize", "4194304", "-H", "User-Agent: my-app",
        "-H", "Accept: application/vnd.github+json"] {
        std.sys.arg(mut curl, a)
    }
    std.sys.arg(mut curl, api)
    try {
        let out = std.sys.Process.run(curl)?
        let release = update.parse_release(out.stdout)?
        update.check_update(release, current, "-x64.exe")
    } catch {
        _ => .None,
    }
}
```

`.None` here means "nothing to offer", including a failed check. Handle the errors of `Process.run` and `parse_release` separately if the user asked for the check and should be told it failed. Send a `User-Agent`: GitHub refuses requests without one.

## API

All names are in the `update` namespace.

| API | What it does |
| --- | --- |
| `latest_release_url`, `releases_page_url` | API and web addresses; `.None` for an invalid owner or repository name |
| `parse_release` | Reads the JSON into a `Release`; fails with `ParseError` |
| `check_update` | The `Update` to offer someone running `current`, if any |
| `pick_asset_url` | First asset URL ending with a suffix, ignoring ASCII case |
| `parse_version`, `compare_versions`, `is_newer`, `is_prerelease` | Version handling |
| `is_valid_owner`, `is_valid_repo`, `is_github_url` | The checks used above |

## Versions

A version is one to four numbers, with an optional `v` prefix, `-pre.release` part and `+build` part. Missing numbers count as zero. Pre-releases sort before the final release, following semantic versioning. If either side cannot be read, nothing is newer. Releases that GitHub marks as draft or pre-release are never offered.

## What is and is not checked

- Links are kept only if they start with `https://github.com/` and use a narrow set of characters: no query, fragment, spaces, backslashes, `..` segments or encoded dots and slashes. A link may still point to any repository on GitHub.
- `Update.version` parsed as a version. `Release.tag`, `Release.notes` and asset names are untrusted text: escape them before showing them in a terminal or a web view.
- Responses over 4 MiB are refused, and only the first 1000 usable assets are kept.
- Nothing verifies the downloaded file. Check a signature or checksum before running an installer.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
