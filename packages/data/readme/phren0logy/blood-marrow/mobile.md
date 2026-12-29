# Marrow

Marrow is a local notebook with two places to write and one library.
It saves as you type and keeps earlier versions of your notes.
Once built, it needs no account, server or network connection.

It is an experiment for people comfortable with a command line, and for
developers studying how a note editor can avoid losing text. It is written in
[Blood](https://github.com/anomalyco/blood), an early-stage programming language.

**Use invented notes and disposable folders only.** There is no general
release. One executable, `marrow`, provides Quick Capture, Scratchpad,
Notes and command line operations.
Earlier desktop trials covered Linux and macOS in isolation. On Linux
with Wayland, it can fail to notice that a keyboard was disconnected
([Blood #11641](https://github.com/anomalyco/blood/issues/11641)).
See the [Linux trials](CLAIMS.md#linux-release-review--desktop-hold) and
[Mac offscreen test](CLAIMS.md#mac-offscreen-capture-and-tagging--observed-once).

## Where did my writing go?

| If you want to… | Open | What happens |
| --- | --- | --- |
| Catch a thought | **Capture** | Close to keep it here. **Add to Inbox** creates one note and clears Capture. |
| Keep working on one idea | **Scratchpad** | Reopen the same work in progress. **Move to Inbox** keeps its identity and history. |
| Find or revise a note | **Notes** | Choose an Inbox note and edit its first line to rename it. **Done** returns to Notes. |

Switching spaces leaves your writing where it was. If you start a list in
Capture, open Capture again to finish it. To put that list in your library,
choose **Add to Inbox**. A click or tap gives you **Open note**. The desktop
Ctrl+Enter shortcut saves to Inbox and closes immediately.

On desktop, [search and filter the Inbox](docs/trials.md#browse-linked-drafts-and-review-a-proposal)
or follow links between notes. Archive and Trash keep notes available for
recovery. See the [iPhone guide](docs/mobile.md#writing-and-finding-notes)
for touch controls and current limits.

## What stays private

- Marrow keeps your notes in a **profile**, a folder you name. It holds
  unfinished text, old versions and removed drafts. It is not encrypted.
- Saving to the Inbox is local. It never publishes a Markdown file, sends a
  copy or lets another program search the text.
- Trash hides a draft. **It does not erase the text.**

## Try a disposable profile

This first run stays on the command line. You build Marrow, save one invented
note and add it to the Inbox. No window opens, and you need no other project.

### Build Marrow

Marrow is written in Blood. Blood uses Clang to build the executable.
Neither compiler is needed to run it.
Follow Blood's [setup steps](https://github.com/anomalyco/blood#get-started)
and check `blood --version`. Use the newest official
[release](https://github.com/anomalyco/blood/releases), including prereleases.
On Linux Blood itself supports Clang 16+, but its [desktop UI package](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/ui/README.md)
requires Clang 19 or newer. On macOS use Xcode Command Line Tools
16.3 or newer.

On Linux you can build Marrow for command-line use without installing
desktop packages. For a window too, [install the desktop dependencies](docs/trials.md#start-a-desktop-trial)
before building. The same executable then provides both interfaces and
needs its linked libraries even when you run a terminal command.

The first `blood` command downloads the packages Marrow uses. Stop if
`git diff` reports a change. The executable goes in `.marrow-lab`, a private
folder that Git ignores, because `marrow/` holds the source package.

```sh
git clone https://github.com/phren0logy/blood-marrow.git &&
cd blood-marrow &&
blood pkg fetch &&
git diff --exit-code HEAD -- package.lock &&
blood pkg fetch --frozen &&
umask 077 &&
mkdir -p .marrow-lab &&
blood build desktop.main --opt 1 -o "$PWD/.marrow-lab/marrow"
```

The last line should start with `ok: built desktop.main`.

Clang 23.1.5 can miscompile some loops at higher optimization levels, so this
uses `--opt 1`. For higher optimization on the Clang 23 line, use 23.1.8 or newer.

### Save a note

Stay in `blood-marrow` and use the same shell for every example below.
`umask 077` keeps the new files readable only by you. Stop on any error.

```sh
lab=$(mktemp -d "$PWD/.marrow-lab/run.XXXXXXXX")
profile="${lab:?}/swifts"
./.marrow-lab/marrow --profile "$profile" init
./.marrow-lab/marrow --profile "$profile" apply <<'EOF'
{"Edit":{"base":{"Capture":{"generation":0}},"note":{"text":"Swifts","tags":["roof"],"flagged":true}}}
EOF
./.marrow-lab/marrow --profile "$profile" status
```

`init` prints a random account token. Keep it private. `apply` reads one
command as JSON. In the `status` reply, check that `capture` shows generation 1
and the exact note above, and that `inbox` is empty. The note is saved, but
still counts as unfinished text.

### Send it to the Inbox

The `request` number is yours to choose. Use a new one for each new submission.

```sh
./.marrow-lab/marrow --profile "$profile" apply <<'EOF'
{"Submit":{"request":9,"displayed":{"version":{"Capture":{"generation":1}},"note":{"text":"Swifts","tags":["roof"],"flagged":true}}}}
EOF
./.marrow-lab/marrow --profile "$profile" draft 1
```

Expect these two replies.

```text
{"Saved":{"id":1}}
{"version":{"Inbox":{"id":1,"revision":0}},"note":{"text":"Swifts","tags":["roof"],"flagged":true},"history":[]}
```

Your note is now draft 1 at revision 0. Each edit raises the revision.
Repeating the identical submission returns ID 1 again. It does not create a
second draft. See the [CLI tests](marrow/main_tests.blood) and
[bounded replay proof](CLAIMS.md#proved-within-the-model).

## Work with the local library

```sh
./.marrow-lab/marrow --profile "$profile" library
./.marrow-lab/marrow --profile "$profile" search 'Swifts' roof flagged
./.marrow-lab/marrow --profile "$profile" quick-open 1 0
```

`library` lists every draft by location. The [search](docs/search.md) should
return `[{"id":1,"revision":0}]`. `quick-open` takes that ID and revision and
prints only the current text, here `"Swifts"`. Use the same two numbers to
[preview the draft as a web page](docs/markdown.md) or to
[add text at the start or end](docs/passage.md).

To put a draft away, read `account` and `order` from `library`. Then run
`archive ACCOUNT ORDER ID REV`, or `trash` with the same four values. Both hide
the draft from search and keep its history. To bring it back, read `library`
again and use `return-to-inbox ACCOUNT ORDER ID REV` with the Archive or Trash
entry. It returns to the top.

## Open Marrow in an isolated desktop session

The window is for testing only. First [prepare a private session](docs/trials.md#start-a-desktop-trial)
and initialize a disposable profile there. The flag alone provides no isolation.

```sh
MARROW_ISOLATED=1 ./.marrow-lab/marrow --profile "$profile"
```

Marrow opens Quick Capture by default. Append `capture`, `pad` or `inbox`
to choose the starting view. Switch with **Ctrl+1** for Quick Capture,
**Ctrl+2** for Scratchpad or **Ctrl+3** for Notes. Use Command on macOS.
See the [desktop trials](docs/trials.md) for filing, tagging and proposal review.

### If a test copy is already installed

An installed test copy is also called `marrow`. With no `--profile`, it uses
the private test profile named in `~/.config/marrow/profile`. Start with
`marrow` to capture a note, `marrow pad` to resume the Scratchpad or
`marrow inbox` to browse. The three views share one owner per profile.
Run `marrow --help` for the entry points. Reading or writing notes from the
command line still takes an explicit profile.

Shared tags are optional and need [Fibril](https://github.com/phren0logy/blood-fibril),
a separate catalogue of tags. Once it is configured, Ctrl+Shift+Enter in
Capture saves to Inbox and opens the tag picker. Cancelling keeps the note.
If someone edits or archives it while you choose, the shared tag still
belongs to that same note. Check Notes for its current text and location.
Choose **Review tags** to try again or **Open note** to edit that same note
without making a copy. Plain Ctrl+Enter saves locally. On Mac use
Command+Shift+Return and Command+Return. The trusted, user-owned
`~/.config/marrow/fibril.json` names the absolute paths `api`, `binary` and
`store` for the command line program, picker and catalogue. Marrow only uses
this file for the configured test profile.

## Recover a local save

Check the exit code after each command.

| Exit | Meaning | What to do |
| --- | --- | --- |
| 0 | It worked | Read the reply. An empty search is also a success. |
| 2 | The command or its input was wrong | Correct it and try again. |
| 3 | Marrow refused, often because the draft changed | Read `library` or `draft ID` and decide again. |
| 4, or no reply | The result is uncertain | Reopen the same profile with `status` before retrying. |

- **A submission may not have finished.** Check `draft ID` first. If you retry,
  use the **same request number and the same displayed note**.
- **`stale` means you were looking at an old version.** Keep your text and
  compare. To edit a saved draft, use its current `Inbox` version as the `Edit`
  base. Never submit that Inbox draft again.
- **The profile looks damaged.** Keep it for recovery.

Each `apply` reads one JSON command up to 1 MiB. Every note needs `text`,
`tags` and `flagged`. For a longer working page, send `"OpenPad"` to open a
Scratchpad and read the active pad from `status`. Submitting a pad keeps its ID.

## Optional workflows

Try each of these in a disposable profile.

- [Back up and restore](docs/backup.md) a whole profile. The backup includes
  removed drafts and unfinished text.
- [Copy selected drafts](docs/transfer.md) to another profile, with a review
  on each side.
- [Create a Markdown file from a draft](docs/weftbook.md#review-and-publish-a-new-file)
  after checking the exact text. Let only one person or program choose file
  names in a folder. [Exit 4](docs/weftbook.md#cli-outcomes) can mean the file
  is already visible.
- [Replace one passage](docs/proposal-edits.md) in a Markdown file already
  marked as a draft. Marrow keeps the previous file for recovery.
- [Try the desktop window](docs/trials.md) in an isolated session. It has
  [three layouts](docs/trials.md#choose-a-desktop-layout) and can
  [show linked drafts and review a new file](docs/trials.md#browse-linked-drafts-and-review-a-proposal).
- [Show a draft count in the Omarchy tray](docs/tray.md) or
  [open Marrow from a keyboard shortcut](docs/private-launcher.md).
- [Try Marrow on iPhone](docs/mobile.md) in a disposable development environment.

## Where other projects fit

Marrow does not need any of these.

- [Fibril](https://github.com/phren0logy/blood-fibril) is a catalogue of tags
  for files, links and drafts from different programs. Marrow's desktop window
  can [give it a reference to a saved draft](docs/trials.md#confirm-a-shared-tag).
  The text and Marrow's own tags stay here. If the reply is lost, check whether
  the tag is there before retrying it. Never resubmit the draft. You can
  [test this recovery](docs/trials.md#fibril-editor-recovery) with both
  command line programs.
- [Circulation](https://github.com/phren0logy/blood-circulation) is a library
  for exchanging selected records between devices. A separate
  [two-note trial](docs/trials.md#selected-note-transfer-lab) can use it.
- Weftbook is a separate set of rules for handling shared notes. Its repository
  needs permission to open, so the
  [rules Marrow follows are written here](docs/weftbook.md).

See [how the five Blood projects fit together](docs/blood-ecosystem.md).

## Check your copy

The [workflow](workflow/main.blood) checks the code, runs the tests that need
no window, looks for style problems and rebuilds `marrow`.

```sh
blood run workflow.main -- verify
```

Without Clang, run `blood check` and
`blood test --engine vm marrow/owner_tests.blood` once the packages are
downloaded. This runs eight tests of the saving rules. The larger Inbox proof
exceeded the step limit in this mode.

[Design and ownership](DESIGN.md), [evidence and gaps](CLAIMS.md) and
[contributor instructions](AGENTS.md) cover the experiment and its limits.

## License

[MIT](LICENSE) © 2026 Andrew Nanton. The bundled Blood skill carries its
[own MIT notice](.agents/skills/blood/LICENSE).
