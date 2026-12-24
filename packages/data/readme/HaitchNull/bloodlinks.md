# bloodlinks 🩸

`bloodlinks` is a native [Blood](https://github.com/anomalyco/blood) tool for decoding Microsoft
Defender for Office 365 ATP Safe Links URLs. Copy a Safe Links URL from an email, run `bloodlinks`,
and it prints both the wrapped Safe Links URL and the original destination URL, then puts the
decoded URL back on your clipboard.

```text
$ bloodlinks
ATP Safe Links URL: https://nam02.safelinks.protection.outlook.com/?url=https%3A%2F%2Fexample.com%2Fpath%3Fa%3D1%26b%3D2&data=05%7C...&reserved=0
Original URL: https://example.com/path?a=1&b=2
```

## Requirements

- Blood compiler (`blood`) for building.
- macOS, Linux, or Windows at runtime.
- Linux clipboard support uses one of `wl-copy`/`wl-paste`, `xclip`, or `xsel`.
- Windows clipboard access uses PowerShell (`Get-Clipboard`) and `clip`.

## Build

```sh
blood build bloodlinks.main -o bloodlinks
```

The project declares no network capability (only environment, stdio, and process access for the
local clipboard helpers).

## Releases

Prebuilt binaries are attached to GitHub Releases:

| Target | Asset |
| --- | --- |
| Linux x86-64 | `bloodlinks-<version>-linux-x64.tar.gz` |
| macOS Apple Silicon | `bloodlinks-<version>-macos-arm64.tar.gz` |
| Windows x86-64 | `bloodlinks-<version>-windows-x64.zip` |

Each archive contains the binary, `LICENSE`, and `README.md`. `SHA256SUMS.txt` is published with
each release. The Linux build is produced on Ubuntu 24.04 and requires glibc 2.39 or newer. Intel
Macs are not prebuilt yet; build from source with a Blood compiler on that machine.

Releases are built by `.github/workflows/release.yml` on native Linux, macOS, and Windows runners
when a `v*` tag is pushed.

## Usage

```text
bloodlinks [OPTIONS] [SAFE_LINK]

Arguments:
  SAFE_LINK        ATP Safe Links URL to decode. If omitted, read from the clipboard.

Options:
  -n, --no-copy    Decode and print only; leave the clipboard unchanged
      --no-color   Disable ANSI colors
  -h, --help       Show help
  -V, --version    Show version
```

Examples:

```sh
# Copy an ATP Safe Links URL, then decode it and replace the clipboard with the original URL
bloodlinks

# Decode a URL directly without touching the clipboard
bloodlinks --no-copy 'https://safelinks.protection.outlook.com/?url=https%3A%2F%2Fexample.com%2F&data=...'

# Copy an ATP Safe Links URL to the clipboard first (macOS)
printf '%s' 'https://.../?url=https%3A%2F%2Fexample.com%2F&data=...' | pbcopy
bloodlinks
# Now paste the decoded URL with Cmd+V
```

Exit codes:

- `0` decoded successfully
- `1` clipboard error, decode error, or clipboard write error
- `2` invalid command-line usage

## How it works

1. Reads the clipboard (or the `SAFE_LINK` argument) as text, up to 1 MiB.
2. Finds the first `url=` query parameter and takes its value up to the next `&`.
3. Percent-decodes the value using `std.enc.push_percent_decode_lossy`. `+` is preserved as a
   literal plus; invalid UTF-8 is replaced with U+FFFD.
4. Prints the Safe Links URL in green and the original URL next to a red label.
5. Writes the decoded original URL back to the clipboard unless `--no-copy` was supplied.

The clipboard helpers are:

| Platform | Read | Write |
| --- | --- | --- |
| macOS | `/usr/bin/pbpaste` | `/usr/bin/pbcopy` |
| Windows | `powershell ... Get-Clipboard -Raw` | `clip` |
| Linux | `wl-paste`, `xclip`, then `xsel` | `wl-copy`, `xclip`, then `xsel` |

## Limitations

- A Safe Links URL must contain a percent-encoded `url=` parameter. Plain URLs and malformed links
  are rejected with a descriptive error.
- The decoded URL is copied as text and printed as-is. `bloodlinks` does not open the URL or make
  any network request.
- Clipboard contents may be readable by other applications. Do not leave sensitive clipboard
  contents around longer than needed.
- GitHub does not yet recognize `.blood` files as the Blood language for language statistics.

## Layout

- `decode.blood` - `url=` extraction and percent decoding.
- `clipboard.blood` - platform clipboard helper bridge.
- `main.blood` - CLI argument parsing, colored output, and exit codes.
- `bloodlinks_tests.blood` - decoding tests.
- `README.md`, `LICENSE`, `package.blood`.

## License

MIT. See [LICENSE](LICENSE).
