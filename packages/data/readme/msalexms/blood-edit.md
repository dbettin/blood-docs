# blood-edit

**A full-screen terminal text editor for Windows and Linux, written in Blood.** Run it in a terminal tab:

```sh
edit [OPTIONS] <path>
```

A path with nothing there opens an empty document that is created on the first save.

Requires Blood 0.0.19, and on Windows, Windows 10 or later. Blood is pre-alpha, so expect this program to change with it. The editing itself comes from [blood-editor](https://github.com/msalexms/blood-editor), the colours from [blood-highlight](https://github.com/msalexms/blood-highlight), log times and searches in big files from [blood-logtime](https://github.com/msalexms/blood-logtime) and [blood-filesearch](https://github.com/msalexms/blood-filesearch), and the terminal itself from [blood-console](https://github.com/msalexms/blood-console); this package is the front end.

## Build

```sh
blood pkg lock
blood build edit.main -o edit      # edit.exe on Windows
```

## Options

| Option | Does |
| --- | --- |
| `+LINE` | Opens on that line |
| `--spaces=N` | Indents with N spaces, from 1 to 16; 4 when nothing is said |
| `--tabs` | Indents with tabs |
| `--no-indent` | Enter doesn't keep the indentation |
| `--wrap` | Long lines go on in the next row |
| `--trim` | Saving drops the spaces and tabs at the end of each line |
| `--final-newline` | Saving ends the text with a line break |
| `--positions=FILE` | Opens each file on the line where it was left, kept in `FILE` for the last 300. `+LINE` wins, and files over 10 MB have none |
| `--sync=FILE` | Editors started with the same `FILE` can move together by time: F6 |
| `--no-numbers` | No line numbers |

A file that already indents with tabs gets tabs whatever the options say. The path is always the last argument.

## Keys

| Key | Does |
| --- | --- |
| Ctrl+S | Save |
| Ctrl+Q, Ctrl+W | Quit; with unsaved changes, press it twice |
| Ctrl+Z, Ctrl+Y | Undo, redo |
| Ctrl+F | Find (ASCII case ignored). Enter or Down: next; Up: previous; Esc: close |
| Ctrl+H | Replace (case-sensitive): `y` or Enter replaces, `n` skips, `a` replaces all, Esc stops |
| Ctrl+G | Go to a line, or to a time in a log (`06:55`, `17/12/2026 06:55:30`) |
| Ctrl+L | List only the lines with a text (`ERROR \| WARN` for either). Enter goes to the line, Esc goes back |
| Ctrl+T | Follow the file: what is added shows by itself while the cursor is on the last line. Read-only until Ctrl+T again |
| F8, Shift+F8 | Next and previous line with an error: a word such as `ERROR`, `fatal` or `exception` |
| F7, Shift+F7 | The same with warnings |
| F6 | Move together with the other editors that share `--sync=FILE`: when the cursor of one lands on a line of a log with another time, the rest go to that time. F6 again, in any of them, stops it |
| Ctrl+F2 | Put or remove a bookmark on the line; it follows its line while you edit |
| F2, Shift+F2 | Next and previous bookmark |
| F9 | Wrap long lines or scroll them sideways. Wrapped, the vertical keys move by rows and Home and End by whole lines |
| Ctrl+C, Ctrl+X, Ctrl+V | Copy, cut, paste with the editor's own clipboard; without a selection, the whole line |
| Ctrl+A | Select all |
| Ctrl+D | Duplicate the selected lines |
| Tab, Shift+Tab | Indent, outdent |
| Arrows, Home, End, PgUp, PgDn | Move; with Shift, select |
| Ctrl+Left, Ctrl+Right, Ctrl+Home, Ctrl+End | Word and document movement |
| Delete, Ctrl+Delete | Delete a character or a word forward |

## Mouse

Click to place the cursor, drag or Shift+click to select, and use the wheel to scroll. A click on the line numbers puts or removes a bookmark. While the editor has the mouse, most terminals select text themselves if you hold Shift.

When a log or a file with bookmarks doesn't fit on the screen, the last column is a map of the whole file: red for errors, yellow for warnings, blue for bookmarks and a thin line for the part on the screen. Click on it to go there. A log over 1 MB is mapped only while it is read-only, and a file over 10 MB is mapped only for the part in memory.

## Pasting

Text pasted by the terminal itself (bracketed paste) is inserted as it is, without auto-indent. Many terminals keep Ctrl+V for that, so the editor's clipboard may not be reachable with it. Ctrl+Backspace sends the same byte as Ctrl+H, so it opens Replace.

## Colours

Code is highlighted according to the file name, or else its first lines; `.txt`, `.text`, `.csv` and `.tsv` stay plain. Only the terminal's own 16 colours are used, so they follow its theme. Selected text is shown reversed and without colour. Multi-line comments and strings are followed from the top of the file; an edit recomputes only from the changed line to the bottom of the screen.

## Files

- Files of at most 10 MB are edited, and must be UTF-8: any other encoding is refused and left untouched.
- A bigger file opens read-only at its end. 1 MB of it is in memory at a time, and the window follows the cursor. Finding, going to a line or time and listing lines read the whole file; the editor does not answer meanwhile (about 4 seconds per GB here).
- A save writes a temporary file beside the target and renames it over it. A symbolic link is followed.
- CRLF and LF are kept, as is a byte order mark. A file that mixes both is warned about, and saving writes CRLF everywhere.
- A read-only file is not replaced. On Linux the new file keeps the permissions of the old one.
- If the file changed on disk since it was read, the first Ctrl+S only warns.
- Control characters, escape sequences and bidirectional overrides in a file are shown as `^X` or `�`, never sent to the terminal.

## Input that is not a console

When stdin is not a terminal, it is left as it is and the bytes are read as typed keys, on an 80 by 24 screen when stdout is not a terminal either. At the end of input the editor exits, with status 2 if there are unsaved changes. Exit status 1 means the file was refused or the arguments were wrong.

## Limits

- A list of lines stops at 10,000. Following looks at the file size about once a second, so a change that keeps the size is not seen.
- One file, one cursor, no split views.
- Tabs are 4 columns wide.
- Widths are per character, not per grapheme cluster: emoji joined with skin tones or zero-width joiners may put the cursor off on their line. Zero-width joiners are shown as `�`.
- Highlighting is a line scanner, not a parser, so it is approximate. Lines over 20,000 bytes are shown without colours. The language is picked when the file is opened.
- Bookmarks are not saved, and files over 10 MB have none.
- There is no recovery file: closing the terminal loses unsaved changes, and a crash can leave the terminal in raw mode (`reset` fixes it on Linux).
- A save replaces the file, so on Windows its custom permissions and alternate data streams are not carried over, nor on Linux its owner, ACLs and extended attributes.
- Each key works on a copy of the text: near the 10 MB limit a key takes tens of milliseconds.

## Develop

```sh
blood test
powershell -ExecutionPolicy Bypass -File e2e.ps1
```

`.github/example.sh` does the same on Linux, on a pseudo-terminal. `e2e.ps1` builds `edit.exe`, drives it through stdin against files under `%TEMP%` and compares the saved bytes. `-Blood` names the compiler command and `-NoBuild` reuses the built program.

## License

MIT, see [LICENSE](LICENSE).
