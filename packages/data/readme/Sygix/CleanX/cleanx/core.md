# CleanX

**See what fills your disk, and clean it without fear.**

![A home folder in CleanX: its folders on the left, the same folders as a map on the right](https://github.com/user-attachments/assets/703a692c-88cf-4d50-9de2-4a27257f9cd2)

- **Exact sizes.** Totals match `du`, with hard links, sparse files and mounted disks counted correctly.
- **Explore at once.** Open folders and watch the map fill while the scan is still running.
- **Easy to read.** One folder at a time, as a list and as a map, with the largest files one click away.
- **Trash first.** Permanent deletion is a separate choice, checked again and confirmed every time.
- **Hard to misuse.** System folders, mounted disks, your home folder itself and anything you could not fully remove are refused, with the reason.
- **Honest reports.** CleanX tells you what moved, what was really freed and what stayed in place.
- **Private.** No network, no account. The history stays on your computer and can be erased.

| | |
|---|---|
| ![The free space, the other disks and the last scans](https://github.com/user-attachments/assets/7ebcc1e6-778e-4010-bd24-6717e0d083c8) | ![A scan in progress, already open to explore](https://github.com/user-attachments/assets/2fb94fa4-b898-402e-9566-598f3a701d72) |
| Start with your home folder, a disk or any folder. | Look around before the scan ends. |
| ![Confirmation of a permanent deletion](https://github.com/user-attachments/assets/7bf620d1-eef8-4222-8ee2-51faeb1c1abf) | |
| Nothing is erased for good without this. | |

## Try it

CleanX runs on Linux and is built from source for now. Its interface is in French.

1. Install [mise](https://mise.jdx.dev) and the libraries listed in the [developer guide](docs/developers.md#set-up).
2. Run `mise install`, then `tools/setup.sh`, then `tools/build.sh`.
3. Start `dist/cleanx`, or `dist/cleanx /a/folder` to scan it at once.

Keep backups. CleanX is young, and so is [Blood](https://github.com/anomalyco/blood), the language it is written in. macOS and Windows are not supported yet.

[User guide](docs/guide.md) · [Developer guide](docs/developers.md)

## License

CleanX is free software under the [GNU AGPL, version 3 or later](LICENSE). It includes packages from Blood, under the MIT license, copyright 2026 Anomaly.
