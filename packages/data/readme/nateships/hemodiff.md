<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/logo/hemodiff-on-dark.svg">
    <img src="brand/logo/hemodiff.svg" width="360" alt="hemodiff">
  </picture>
</h1>

**Diff anything.**

hemodiff compares text, folders, Git changes, images, PDF, CSV, JSON, YAML, TOML,
SQLite, zip and tar archives and bytes, and it merges text files. It never makes a
script or an agent wait for a person. It is written in
[Blood](https://blood-lang.org).

![The hemodiff window: blue changes on the left join red changes on the right](docs/window.png)

## Install on macOS

The app has the CLI and the GUI, for macOS 15 or later on Apple silicon:

```sh
brew install --cask nateships/tap/hemodiff
```

Or download [hemodiff.dmg](https://github.com/nateships/hemodiff/releases/latest/download/hemodiff.dmg).

## Install on Linux

On Ubuntu 24.04, Debian 13 and later, the package has the CLI and the GUI, for
x86-64 and arm64:

```sh
curl -fsSLO "https://github.com/nateships/hemodiff/releases/latest/download/hemodiff-linux-$(uname -m).deb"
sudo apt install "./hemodiff-linux-$(uname -m).deb"
```

On other distributions with glibc 2.38 or later, such as Fedora and Arch, copy the
same files to `/usr/local`:

```sh
curl -fsSL "https://github.com/nateships/hemodiff/releases/latest/download/hemodiff-gui-linux-$(uname -m).tar.gz" | sudo tar xz -C /usr/local --strip-components=1 --no-same-owner
```

The GUI needs a Vulkan driver, and X11 or XWayland. It uses `xdg-desktop-portal` for the file
dialogs, `gio` for the Trash and Poppler for the pages of PDF files.

For a server, a container or CI, the CLI is also one file that needs no libraries:

```sh
curl -fsSL "https://github.com/nateships/hemodiff/releases/latest/download/hemodiff-linux-$(uname -m).tar.gz" | tar xz hemodiff
sudo install hemodiff /usr/local/bin/
```

## Benchmarks

Large inputs, on an Apple M5 Pro with macOS 27.3.1, December 27, 2026. Each time is a median:

| | 20,000 lines | 100,000 lines | 5,000 files | Python source |
| --- | --: | --: | --: | --: |
| hemodiff | 5.2 ms | 5.3 ms | 156 ms | 271 ms |
| GNU diff | 8.4 ms | 8.1 ms | 174 ms | 446 ms |
| git diff | 10.0 ms | 15.4 ms | 1,003 ms | 1,678 ms |
| Apple diff | 51.6 ms | 20.1 ms | 287 ms | 11,118 ms |
| delta | 418 ms | 176 ms | not timed | not timed |
| difftastic | 1,420 ms | 113 ms | not timed | not timed |

In the first two tests, 40% and 1% of the lines changed. In the third, 7% of the
files changed, are gone or are new. The last one compares the source of Python
3.13.0 and 3.14.0. delta and difftastic do a different job: delta adds color to
`git diff`, and difftastic compares syntax. The files of the first two tests are above
the limits of difftastic, so it changes to a line diff.

The GUI, from launch until the finished diff is on the screen:

| | Open 20,000 lines | Open 100,000 lines | Size of the app |
| --- | --: | --: | --: |
| hemodiff | 0.31 s | 0.33 s | 11 MB |
| Meld | 4.1 s | 15.4 s | 134 MB |

In 2,000 random merges, hemodiff and `git merge-file` agreed on every one. The
scripts are [bench.mjs](scripts/bench.mjs) and [window.mjs](scripts/window.mjs), and
[the site](https://hemodiff.nateships.dev/#speed) shows the versions of the tools.

## Compare with other tools

From the documentation and the source code of each tool, December 27, 2026. "–"
means no. "Not listed" means that the documentation does not mention it. Extensions
add more to VS Code. The macOS builds of Meld are unofficial.

| | hemodiff | [Kaleidoscope](https://kaleidoscope.app/help) | [Beyond Compare](https://www.scootersoftware.com/kb/feature_compare) | [Meld](https://meldmerge.org) | [VS Code](https://code.visualstudio.com/docs/sourcecontrol/overview) | [difftastic](https://difftastic.wilfred.me.uk) |
| --- | --- | --- | --- | --- | --- | --- |
| Folders | ✓ | ✓ | ✓ | ✓ | With an extension | ✓ |
| Three-way merge | ✓ | ✓ | Pro edition | ✓ | ✓ | – |
| All changes in a Git repo | ✓ | ✓ | With `git difftool -d` | ✓ | ✓ | In `git diff` |
| Images | ✓ | ✓ | ✓ | Side by side | Side by side | – |
| PDF | Text and pages | Text | Text | – | Pages | – |
| CSV as a table | ✓ | Not listed | ✓ | – | – | – |
| SQLite tables | ✓ | Not listed | Not listed | – | – | – |
| Inside zip and tar files | ✓ | With macOS Shortcuts | ✓ | – | – | – |
| Prints to the terminal | ✓ | – | To a file | – | – | ✓ |
| Syntax-aware diff | JSON, YAML, TOML | JSON | Ignores comments, JSON with an add-on | – | – | 49 languages, JSON, YAML, TOML |
| FTP and cloud storage | – | Not listed | FTP, and cloud in Pro | Not listed | – | – |
| Runs on | macOS, Linux | macOS | Windows, macOS, Linux | Windows, Linux | Windows, macOS, Linux | Windows, macOS, Linux |
| Price | Free, open source | From $8 a month | $35, Pro $70 | Free, open source | Free, mostly open source | Free, open source |

## Use

```sh
hemodiff old.txt new.txt          # print a unified diff and exit
hemodiff old/ new/                # compare two directories
hemodiff v1.tar.gz v2.zip         # compare the files in two archives
hemodiff old.db new.db            # compare the tables in two SQLite databases
hemodiff old.pdf new.pdf          # compare the text of two PDF files
hemodiff old.png new.png          # print how much two images differ
hemodiff --pixel-tolerance 8 old.png new.png # ignore small changes of color
hemodiff --as hex old.bin new.bin # print the bytes that changed
hemodiff --by-meaning a.json b.yml # print the values that changed
hemodiff --key id old.csv new.csv # find the partner of each row by its id
hemodiff --stat old/ new/         # print only the number of changed lines
hemodiff --html report.html old/ new/ # write the changes to a web page
git show HEAD:a.txt | hemodiff - a.txt # compare standard input with a file
hemodiff <(sort a.txt) <(sort b.txt) # compare the output of two commands
hemodiff -x node_modules old/ new/ # leave out a directory
hemodiff --open old.txt new.txt   # open the GUI and return immediately
hemodiff --open old/ new/         # browse two directories in the GUI
hemodiff --open                    # select what to compare in the GUI
hemodiff --open --git              # browse your changes in a Git repository
hemodiff --open --git --staged     # browse what the next commit gets
hemodiff --open --git main topic  # browse the changes between two revisions
hemodiff --open --git main...topic # browse the changes in topic since it left main

hemodiff mine.txt base.txt theirs.txt                       # print a three-way merge
hemodiff -o out.txt mine.txt base.txt theirs.txt            # write the merge to a file
hemodiff --open -o out.txt mine.txt base.txt theirs.txt     # merge in the GUI
```

For two images, the output is one line:

```text
Images old.png and new.png differ: 960x640, 3.6% of the pixels changed
```

The exit status is 0 for no differences, 1 for differences, and 2 for an
error, the same as `diff`. For a merge, 0 is a complete merge and 1 is a merge
with conflicts. `hemodiff --help` lists every option.

Use `-` for one of two files to read it from standard input. With `--open`, the
GUI shows this text as "Standard input", and you cannot edit that side.

### Filters

`-x PATTERN` leaves out files and directories by name. A pattern has the rules of
a line in `.gitignore`: `*.log` matches in each directory, `/build/` matches only
the top one, and `!keep.log` brings a file back. Use the option again for each
pattern. `--gitignore` also leaves out what the `.gitignore` files in the two
directories ignore. A file that one side ignores is left out on both sides.

hemodiff does not read a directory that is left out, so a comparison without
`node_modules` is also faster. The filters are off until you use them, and they
work for archives and in the GUI too.

### Moved files

`-M` finds the files that moved or got a new name. It compares the content of the
files that only one side has, and pairs two of them if they share half of their
lines or more. The two folders do not need Git.

```sh
hemodiff -M old/ new/
```

```diff
Moved old/notes.txt to new/docs/notes.md
--- old/notes.txt
+++ new/docs/notes.md
@@ -1,2 +1,2 @@
 Bring the red pen.
-Call on Monday.
+Call on Tuesday.
```

A binary file has a partner only if the two files are equal. Without `-M`, the
output shows one file that is gone and one new file, the same as `diff`. The GUI
always finds moved files.

### File types

hemodiff finds the type of each file by itself: an image, a PDF, JSON, YAML, TOML,
a CSV or TSV table, or the language of a text. All other files open as bytes. A file with an unusual name or no
extension, such as a temporary file, gets its type from its content. The type is
below each text in the GUI. Click it to select a different one. In the CLI,
`--as TYPE` does the same.

The CLI always prints a normal diff for text, whatever its type is, so scripts
and patches keep working. Use `--by-meaning` to compare the data.

### Ignore text that always changes

Two logs often differ only in their times. `--ignore-preset` ignores a type of
text, and `--ignore-text` ignores what matches your own pattern. You can use each
one more than one time:

```sh
hemodiff --ignore-preset time --ignore-preset uuid old.log new.log
hemodiff --ignore-text 'build \d+' old new
```

| Preset | Ignores |
| --- | --- |
| `time` | Dates and times, such as `2026-12-27T05:06:26Z`, `05:06:26.120` and `Dec 27 05:06:26` |
| `uuid` | UUIDs, such as `123e4567-e89b-12d3-a456-426614174000` |
| `address` | Memory addresses, such as `0x7ffee3b0` |
| `comments` | The comments of each language that has syntax colors |

The rest of the line still counts. A line with nothing else, such as a line with
only a comment, can be new or absent. Files that differ only in ignored text are
equal, also in folders, with `--stat` and with `--brief`, and the exit status is 0.
A diff always has the lines of the files. A pattern is a regular expression, and
it applies to one line at a time.

After you give something a new name in a whole folder, `--same-text` hides that
change and shows only the others:

```sh
hemodiff --same-text get_donor=find_donor old/ new/
```

It applies to each place that has the text, also inside a longer name, and it does
not matter which side has the old name. Use the option one time for each name.

In the GUI, select the presets and add your patterns and names in the settings.
"Ignore text" in the bottom bar then changes between the two comparisons.

### JSON, YAML and TOML

`--by-meaning` compares the values in data files. The order of the keys, the
format and the comments do not count, and the two files can have different
formats:

```text
The values, in the order of their keys. This is not a patch.
--- ward.json
+++ ward.yml
@@ -1,5 +1,5 @@
 alarm:
-  high: 6.0
+  high: 5.5
   low: 2.0
 beds: 24
 contact:
```

It also works for folders, with `--stat` and with `--brief`. A file with an
error, or in a different format, gets the usual comparison of its text. The
order of a list always counts, and so does the difference between `1`, `1.0` and
`"1"`.

In the GUI, click "By meaning" in the bottom bar or press ⌥⌘E to change between
the texts and their values. The values are read-only.

### Tables

Two CSV or TSV files open as tables in the GUI. Each cell that changed has a
mark, and the names of the columns stay at the top. Columns with the same name
are at the same place, so a new column or a different order of the columns does
not change every row. The separator can be a comma, a semicolon, a tab or `|`.

Click "Table" in the bottom bar or press ⌥⌘E to edit the text. In the CLI,
`--by-meaning` prints the tables:

```text
@@ -1,9 +1,9 @@
-donor │ name         │ visits │          │ city
+donor │ name         │ visits │ phone    │ city
 ──────┼──────────────┼────────┼──────────┼───────
- 1042 │ Ada Moreno   │     12 │          │ Lisbon
+ 1042 │ Ada Moreno   │     13 │ 555-0101 │ Lisbon
```

Usually the order of the rows counts. Three options change what counts in a
table, and each of them also selects the tables:

```sh
hemodiff --key id old.csv new.csv               # find each row by its id, in any order
hemodiff --skip-column updated old.csv new.csv  # leave a column out
hemodiff --number-tolerance 0.01 old.csv new.csv # 1.50 and 1.505 are the same
hemodiff --number-tolerance 1% old.csv new.csv  # up to 1% of the larger number
```

Use `--key` again if a row needs more than one column to identify it. A column has
its name or its number, and the first column is 1. A row without a partner is a new
or a deleted row. If two files do not have the column, the exit status is 2. In a
folder, a table without the column gets a comparison without that rule.

In the GUI, "Columns" in the bottom bar has the same options. They are for one
window, and a list of files uses them too.

### Archives

An archive is a folder, in the CLI and in the GUI. Compare two archives, or an
archive and a folder. hemodiff opens zip files and tar files, also with gzip, xz
or zstd. Other formats that are zip files inside, such as `.jar` and `.docx`,
open in the same way.

If all the files are in one folder with a different name on each side, such as
`app-1.0/` and `app-1.1/`, the comparison starts in that folder. Two archives with
the same files are equal, although the times or the compression can be different.
Use `--as text` to compare the archives and not their files.

The files stay in memory. hemodiff never writes them to the disk and never changes
an archive. It does not open an archive that has a path out of its folder, or that
is too large.

### SQLite databases

A database is a folder too, with a file for each table. `schema.sql` has the
statements that make the tables, and `donors.tsv` has the rows of the table
`donors`, in the order of their primary key. A table without one keeps the
order of the database. The GUI shows each table with its columns in
line. The CLI prints the rows, or tables with `--by-meaning`.

```text
--- old.db/donors.tsv
+++ new.db/donors.tsv
@@ -1,3 +1,3 @@
 id	name	visits	phone
-1042	Ada Moreno	12	NULL
+1042	Ada Moreno	13	555-0101
 1043	Bo Lindqvist	4	NULL
```

A text that looks like a different type has quotes, so the text `'NULL'` is not
the same as `NULL`. A long BLOB shows its first bytes, its size and a hash.

hemodiff reads a copy in memory, with the changes in the `-wal` file, and never
writes to the database. A different program can have it open. Use `--as hex` to
compare the bytes of the files.

### PDF files

hemodiff compares the text of two PDF files, in the order in which the file draws
it. A short rule is between two pages, and each change in the CLI has its page:

```text
The text of the PDF files. This is not a patch.
--- old.pdf
+++ new.pdf
@@ -1,4 +1,4 @@ page 1
 Ward report
-The office filed 12 units on Monday.
+The office filed 14 units on Monday.
 donor name visits
 1042 Ada Moreno 12
```

In the GUI, click "Pages" or press ⌥⌘E to compare the pages as pictures, with the
same views as for images. ⌥⌘↓ goes to the next change, also on a later page, and
⇟ goes to the next page. A new page does not move the pages after it, because each
page goes with the page that has the most words in common. If the text has no
changes, the GUI opens with the pages.

If the text is the same and only the pictures, the layout or the fonts changed,
hemodiff says so. Some fonts do not say which characters they show. hemodiff shows
"�" for these and prints how many there are. A scanned page has no text, but the
GUI shows its picture. A file with a password does not open. Select "Hex" below a text, or use `--as hex`, to see
the bytes.

### Text encodings

hemodiff reads UTF-8, UTF-16 and Windows-1252, which is the encoding of many older
files and includes Latin-1. It finds the encoding of each file itself. The GUI shows
it below the text, and it is bright if the two files do not have the same one. A
save keeps the encoding of the file. If that encoding does not have a character that
you added, the file stays as it is, and a message names the character.

The CLI shows the text of two files if one of them is UTF-16:

```text
The text of UTF-16 files. This is not a patch.
--- old.txt
+++ new.txt
@@ -1 +1 @@
-Hello world
+Hello World
```

The lines of a Windows-1252 file go into a diff as they are, so the diff stays a
correct patch.

### Other binary files

The GUI shows the bytes of two files that are not text, with 16 bytes on each row
and their characters next to them. Each byte that changed has a mark. If one file
has more bytes in the middle, the rows after them still line up. For a large file,
the view leaves out the long parts that are the same.

Select "Hex" from the types below a text to see its bytes, for example to find a
different line ending. ⌘L goes to a byte: type its place in base 16. The bytes are
read-only.

The CLI prints one line for binary files, so its output stays short. Use
`--as hex` to print the bytes:

```text
The bytes, with the place of each row in its file. This is not a patch.
--- old.bin
+++ new.bin
@@ -00000000 +00000000 @@
-00000000  48 65 6c 6c 6f 00 77 6f 72 6c 64 2c 20 61 6e 64 Hello.world, and
+00000000  48 65 6c 6c 6f 00 57 6f 72 6c 64 2c 20 61 6e 64 Hello.World, and
 00000010  20 6d 6f 72 65 0a                                more.
```

### Agents and scripts

The CLI cannot open the GUI without `--open`. The compiler checks this: the code
for the text output does not have the permission to open it. With `--open`, the
GUI is a separate process, so the command still returns immediately. Only
`--open --wait` waits for the window to close.

### Git

`hemodiff --open --git` lists every change in the repository, and needs no
configuration. See [Git changes](#git-changes).

hemodiff is also a tool for `git difftool` and `git mergetool`. To add it to
your Git configuration:

```sh
hemodiff --git-setup show   # print the settings and the values that they replace
hemodiff --git-setup on     # add them
hemodiff --git-setup off    # go back to your old settings
```

The app has the same steps on its start screen and in its settings. If you keep
your configuration in a dotfiles repository, copy the settings to it.

```sh
git difftool          # print the changes and exit
git difftool --gui    # open each file in the GUI
git mergetool --gui   # resolve conflicts in the GUI
```

`git mergetool` without `--gui` takes the changes that do not overlap, and
refuses a conflict. Then, if there are more files, Git itself asks if it must
continue.

## The GUI

Blue is the left text and red is the right text. A vessel joins the two sides
of each change, and stronger color marks the words that changed. Code has pale
syntax colors that stay clear of the blue and the red. Both texts are
editable, and the comparison follows each edit. The strips on the right,
one for each text, show all its changes and the part that you see. Click a mark
to go to that change.

The keys below are for macOS. On Linux, use Ctrl for ⌘ and Alt for ⌥, but only Alt
with the arrows: Alt+↓ goes to the next change, and Alt+→ copies it. Linux has no
menu bar, so the menu items have only their keys, and there is no check for updates.

| Key | Action |
| --- | --- |
| ⌥⌘↓ / ⌥⌘↑ | Go to the next or the previous change |
| ⌥⌘→ / ⌥⌘← | Copy the change to the right or to the left |
| ⌘F | Find and replace in the active text |
| ⌘G / ⇧⌘G | Go to the next or the previous match |
| ⌘L | Go to a line, or to a line and a column (`12:8`) |
| ⌥⌘E | Change between the texts and their [values](#json-yaml-and-toml) or their [tables](#tables) |
| ⌥⌘U | Hide or show the lines that did not change |
| ⌥⌘S | Swap the two sides |
| ⌥⌘P | Show or hide spaces, tabs and line endings |
| ⌥⌘C / ⇧⌥⌘C | Copy the change, or all changes, as a patch |
| ⌥⌘O | Open the file in your editor, at the same line |
| ⌘S | Save the texts that have changes |
| ⌘, | Show or hide the [settings](#settings) |
| ⌘Z / ⇧⌘Z | Undo or redo |
| ⌘W | Close (press again to discard unsaved text) |

The buttons between the texts also copy (← →) or remove (×) a change. An
arrow is next to the lines that it copies, and × is next to the lines that it
removes.

A search ignores the case of letters. A capital letter in the search makes it
exact. In the replacement field, ⏎ replaces one match and ⌘⏎ replaces all.

Below each text you see the place of the caret, the language, the encoding and
the line endings. Click the place to go to a line, and click the language to
use other syntax colors. The encoding and the line endings are amber if the
texts are not the same there. hemodiff opens only UTF-8.

**Collapse** in the bottom bar, or ⌥⌘U, hides the lines that did not change. Three
lines stay on each side of a change, and each hidden part is one row with its
number of lines. Click the row to open it. A search, Go to Line and the caret
open the part that they go to, and the strips on the right still show the full
files.

A swap keeps unsaved text, the undo history and your place. A patch has the texts
as you see them, also before you save, and `git apply` or `patch` can read it.

**File > Open in Editor**, or ⌥⌘O, opens the file of the active side at the line
of the caret. If that side is not a file on your disk, such as an old version in
Git, the other side opens. When you save in your editor, hemodiff shows the new
text.

In a comparison, if another program changes a file, the window shows the new text. If you also
have unsaved text in that file, hemodiff keeps your text and warns you before
it replaces the file.

### Start screen

![The start screen: a blue slot on the left, a red slot on the right, and the recent comparisons](docs/start.png)

Open hemodiff from Finder, the Dock, Spotlight or the menu of your Linux desktop, or use `hemodiff --open`, to
select what to compare. Drop a file or a folder on each side, or click a side.
The comparison starts when both sides have something.

- Two files open as a comparison, and two folders open as a list.
- **Paste** fills the next empty slot with copied text or opens files from
  the clipboard. You can also press ⌘V.
- **Merge three files** adds a slot for the base, and asks where to save the
  result.
- **Git repository…** shows your changes in a repository.

| Key | Action |
| --- | --- |
| ⌘O | Select files or folders (select two to compare them immediately) |
| ⇧⌘O | Select a Git repository |
| ⌘V | Use the files that you copied in Finder or your file manager, or the text that you copied |
| ↑ / ↓, ⏎ | Open a recent comparison |
| Esc | Empty the slots |
| ⌘N | Open a new window |

⌘W goes back from a comparison to the start screen. You can also drop files on
the Dock icon, or use **Open With** in Finder.

To compare from Finder, select two files or two folders, right-click, and select
**Compare with hemodiff**. The item can be in the **Services** submenu. With one
file or folder, the start screen opens with it on the left.

### Settings

![The settings next to a comparison, in the light look](docs/settings.webp)

⌘, or the last button in the bottom bar opens the settings next to the texts, so
you see each change immediately. hemodiff remembers them, and all its open
windows follow.

| Setting | Values |
| --- | --- |
| Look | The same as the system, dark (the default) or light |
| Font | Any fixed-width font on your computer |
| Size | ⌘+ and ⌘− change it, and ⌘0 goes back to 13 points |
| Tab width | 2, 4 or 8 |
| Collapse unchanged lines | Only in the bottom bar, or ⌥⌘U |
| Wrap long lines | Also in the bottom bar, or ⌥⌘L |
| Syntax colors | On or off |
| Show spaces, tabs and line endings | Off, only in changes, or in all lines. ⌥⌘P shows them in all lines |
| Ignore white space | Off, only the amount, or all. The button in the bottom bar and ⌥⌘I ignore all |
| Ignore blank lines, ignore case | On or off |
| Ignore text | Times, UUIDs, addresses, comments, your own patterns, and texts that are the same. "Ignore text" in the bottom bar is on or off |
| Editor | Automatic, or an editor on your computer: Visual Studio Code, Cursor, Zed, Sublime Text, Xcode, a JetBrains editor and more |

Automatic uses the app that Finder opens the file with, if hemodiff can give it a
line, and then the first editor that it finds. For a different editor, put the
path of your own command in `~/Library/Application Support/hemodiff/settings`, or in
`~/.config/hemodiff/settings` on Linux, as
`editor = /path/to/command`. The command gets the file and the line.

The settings are only for the GUI. The CLI always uses the options of the
command, so a script gets the same result on every computer. An option such
as `-w` together with `--open` applies to that window and does not change your
settings. A merge always compares the exact text.

### Version and updates

The start screen, the end of the settings and **About hemodiff** in the app menu
show the version. It is the same as `hemodiff --version`.

**Check for Updates…** in the app menu asks GitHub for the newest release and shows
how to get it. hemodiff asks only when you select this item. It never installs an
update, and it uses the network for nothing else.

### Folders

![The list of files: two folders side by side, with the changed files in color](docs/folders.png)

The list shows each file that is different, in the same colors. A file that
only one side has becomes a thin line on the other side. Open a file to compare
or edit it, and go on to the next file without a return to the list.

A file that moved or got a new name is one row, with the old path on the left and
the new name on the right. A copy of that row also copies the name.

The bar above the list filters it by a part of the path, and by the kind of
difference. The bar at the bottom counts the files that a filter hides, so a short
list never looks like two equal folders. A folder that `-x` or `--gitignore`
leaves out counts as one.

The list follows the disk. When another program changes, adds or removes a file, the
list shows it in about a second. Your selection and your closed folders stay, and
text that you did not save stays too. Changes in the folders that `-x` or
`--gitignore` leaves out do not cause a new read.

| Key | Action |
| --- | --- |
| ↑ / ↓ | Select a row |
| ← / → | Close or open a folder |
| ⏎ | Open the file |
| ⌥⌘↓ / ⌥⌘↑ | Go to the next or the previous file with a change |
| ⌥⌘→ / ⌥⌘← | Copy the file, the folder or the selection to the right or to the left |
| ⇧↑ / ⇧↓ | Select more than one row. ⇧-click and ⌘-click do the same |
| ⌘A | Select each row |
| ⌘F | Filter by name. ⏎ goes back to the list, and Esc also clears the filter |
| = | Show or hide the files that are the same |
| ⌘R | Read the folders again |

In an open file, ⌘W or Esc goes back to the list. After the last change, a
second ⌥⌘↓ goes to the next file. When a copy replaces or removes a file, the
old file goes to the Trash.

A copy of a folder or of more than one row shows a list first: the files that it
replaces, the files that it removes, and the new files. Nothing changes before you
accept the list. If a file changed on disk since then, hemodiff shows a new list. A
file that a filter hides is never in the list. In the list of Git changes, the same
keys restore many files.

### Git changes

`hemodiff --open --git [REV [REV]]` shows the same list for a Git repository. The
left side is a revision, `HEAD` if you do not name one. The right side is your
files on disk, which you can edit, or a second revision. New files are in the
list, and ignored files are not.

`--staged` compares `HEAD` with the index, the same as `git diff --cached`. A
range such as `main...topic` starts at the last common commit, the same as
`git diff main...topic`. The bar above the list changes between all changes, the
staged changes and the commits since your main branch. Revisions and staged
versions are read-only.

The list also follows your edits, `git add` and new commits.

- ⌥⌘→ restores a file from the left revision. The file with your changes goes to
  the Trash, and so does a new file that you remove.
- A file with merge conflicts is amber and opens as a merge. If you save it with no
  open conflict, hemodiff marks it as resolved with `git add`.
- hemodiff does not commit or stage any other change.

### Images

![Two images side by side: a frame marks each place that changed, and red and blue bands join them](docs/images.png)

Two images open in the same window, from the CLI, the start screen, a list
of files or Git. hemodiff reads PNG, JPEG, GIF, WebP, BMP and QOI. There are
four views:

- **Side by side** puts a blue frame on the left and a red frame on the right of
  each place that changed.
- **Wipe** puts the right image over the left one. Drag the line between them.
- **Changes** shows each changed pixel in color on a gray image.
- **Blink** shows one image and then the other at the same place, so a small
  movement is easy to see.

Point at a pixel to see its exact color in both images, below them.

A strong compression changes most colors a little. Click **Tolerance** to count
only the pixels with a larger change. In the CLI, `--pixel-tolerance 8` does the
same: red, green, blue and alpha go from 0 to 255, and a pixel counts if one of
them changes by more than 8.

| Key | Action |
| --- | --- |
| 1 / 2 / 3 / 4 | Side by side, wipe, changes or blink |
| Space | Stop the blink view, and change to the other image |
| ⌥⌘↓ / ⌥⌘↑ | Go to the next or the previous change |
| ⌘+ / ⌘− | Zoom in or out. Pinch, or ⌘ and scroll, also zoom |
| ⌘0 | Show one image pixel on one screen pixel |
| 0 | Fit the images in the window. A double click changes between the two |
| ← ↑ ↓ → | Move the images, or the line of the wipe with ← and → |

The two images always have the same zoom and position. If their sizes are not the
same, they share the top left corner, and the pixels that only one image has count
as changed. If another program saves an image again, the window shows the new
one.

### Web page

`hemodiff --html report.html old/ new/` writes the changes to one file that opens in
any browser. Attach it to a ticket or keep it with a CI run. It works for files,
folders, archives, databases, tables, PDF files, images and bytes, and it uses the
same comparison options as the text output. The exit status is the same too.

The page has the two versions side by side, a list of the files, and a light and
a dark look. The images are in the file. It has no scripts and loads nothing from
the network, and code in a compared file shows as text. The page contains the
compared lines and paths, so share it as you would share the files.

### Merge

![The merge window: two conflicts in amber between the left and right versions](docs/merge.png)

The result is in the middle, between the two versions. hemodiff has already
merged each change that only one version has. Amber marks a conflict, and the
result shows the base text there until you choose. The footer counts the
conflicts that are left.

| Key | Action |
| --- | --- |
| ⌥⌘↓ / ⌥⌘↑ | Go to the next or the previous conflict |
| ⇧⌥⌘↓ / ⇧⌥⌘↑ | Go to the next or the previous change |
| ⌥⌘→ / ⌥⌘← | Use the left or the right version |
| ⇧⌥⌘→ / ⇧⌥⌘← | Add that version after the text that you chose |
| ⌥⌘↩ | Keep the base text |

You can also edit the result. If you save with an open conflict, the file gets
the usual conflict markers there.

## Limits

- The GUI does not work with screen readers on Linux.
- Images do not use their color profiles, so two files with the same pixels and
  different profiles look the same. For an animation, hemodiff compares the first
  frame. A photo from a camera is upright if it is a JPEG file. SVG files
  open as text.
- hemodiff compares two images in a size that holds both: the larger width times
  the larger height. If this size has more than 67,108,864 pixels, hemodiff does
  not compare the pixels. The CLI prints the two sizes, and the GUI shows the bytes.
  If another program saves an image that makes this size too large, the window
  keeps the last image.
- hemodiff does not read the text of a PDF file if its pages need more than 4 GB of
  drawing instructions. Each use of a form adds its size again. The fonts of one
  file can give 16,777,216 glyph widths. After that, a glyph has the default width
  of its font, so the spaces between words can change.
- hemodiff does not open archives with bzip2 or a password, or an archive in
  another archive. The limits are 512 MB for an archive, 256 MB for one file in
  it, 200,000 files, and 1 GB of files for tar or 4 GB for zip.
- hemodiff does not open databases that use UTF-16 or a password, or a database in
  a folder, an archive or Git. The limits are 512 MB for a database with its
  `-wal` and `-journal` files, and 1 GB for its rows as text, with 256 MB for one
  table.
- hemodiff reads each text that is not UTF-8 or UTF-16 as Windows-1252. The
  characters of other old encodings, such as Shift JIS, look wrong, but a save keeps
  the bytes that you did not change.
- The view of the bytes stops after 262,144 rows for each file.
- hemodiff does not merge images or other binary files. A merge conflict in one of
  them stays in the Git list.
- The Git list shows links, submodules and deleted files in a conflict, but it does
  not open them.

## Develop

[mise](https://mise.jdx.dev) installs the tools and runs the tasks.

`mise run install` installs your build as **hemodiff dev**, with the CLI
`hemodiff-dev` in `~/.local/bin`. It has its own settings and Finder entries, so
you can keep the released hemodiff next to it.

```sh
mise install
mise run setup     # packages and git hooks
mise run check     # lint and tests, the same as CI
mise run install   # build, then install hemodiff dev and hemodiff-dev
mise run e2e       # use the built command, the app and Git, and check pictures
```

Commits follow [Conventional Commits](https://www.conventionalcommits.org).
release-please makes the changelog and the releases from them. Each release
has a signed and notarized `hemodiff.dmg`, and packages with the app and the CLI for Linux. A manual
run of the Release workflow builds the same files and publishes nothing.

The end-to-end tests compare the window with the pictures in `e2e/pictures`.
After a change that you want, look at `build/pictures` and run
`mise run e2e:approve`.

`mise run linux` builds the CLI for Linux. It needs Linux, `clang` and
`musl-dev`.

## Artwork

The [brand kit](brand/README.md) includes the logo, macOS icon, interface
icons and release artwork.

## License

[GPL-3.0](LICENSE)
