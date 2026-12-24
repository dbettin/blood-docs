# Blood Writer

**A complete little word processor in a single file of about 1 MB, written from scratch in
[Blood](https://github.com/anomalyco/blood).**

Blood is a brand-new programming language, and it is amazing. Blood Writer was made to push it to its
limit, and Blood kept up: no libraries, no framework, no installer. Just one small file that opens in
the blink of an eye.

### [Download Blood Writer.exe](https://github.com/inertia026/blood-writer/raw/main/Blood%20Writer.exe)

Copy it to a USB stick, open it on a 64-bit Windows 10 or 11 PC, and write.

![Blood Writer with a document open](images/writing.png)

## Lightning fast

| | |
|---|---|
| Size of the whole program | **1.15 MB** (1,154,048 bytes), logo and spelling dictionary included |
| Opens in | **about 0.15 seconds** |
| Opens a 33-page Word document in | **about 0.26 seconds** |
| Memory in use after starting | **about 31 MB** |
| Files to install | **none** |

Measured on a 2019 laptop (Intel Core i7-8665U, Windows 11), from starting the program to a window
ready for typing.

## Why Blood is amazing

- **Tiny programs.** A word processor with its own DOCX, DOC, RTF, CSV, Markdown and PDF code,
  picture reading, font drawing, spelling dictionary and interface fits in about 1 MB.
- **Real speed.** Blood compiles to native code and has no garbage collector to make it pause.
- **It can do everything itself.** ZIP packing, PNG and JPEG reading, TrueType font drawing, page
  layout, the spell checker, even the logo: all of it here is Blood code.
- **Memory safety without the ceremony.** Ownership is checked while compiling, with no lifetime
  notes to write.
- **Honest functions.** A function says what it uses, such as files or the screen, in its first line.
  Tests can swap those for stand-ins, so page layout is tested without a window or a font.
- **Tests are built in.** `blood test` runs this project's 97 tests and skips those whose result
  cannot have changed.
- **One small tool.** Checking, testing and building all come from the single `blood` command, and it
  builds this Windows program from Linux.
- **Pleasant to read.** About 16,000 lines of plain code make up the whole app.

Blood is still very young (this uses version 0.0.20, a pre-alpha), which makes what it can already do
all the more impressive.

| Upright and sideways pages together | Eight themes, two of them dark |
|---|---|
| ![A sideways page with a table](images/pages.png) | ![The Midnight theme](images/dark.png) |

## What it does
- **Files:** opens and saves DOCX, RTF, TXT, CSV and Markdown (MD), opens the older Word DOC, exports PDF, prints, saves by itself every minute
  (off until you turn it on), recent files, drop a file on the window, insert text from a file
- **Text:** fonts, sizes, bold, italic, underline, double underline, strikethrough, superscript,
  subscript, text colour, highlight, change case, clear formatting, copy formatting (the paint roller)
- **Paragraphs:** headings and other styles, alignment, line spacing, space before and after,
  first-line indent, six bullet and five number styles, indents, shading, borders, A to Z sorting,
  formatting marks
- **Insert:** pictures (PNG, JPEG, GIF, BMP), links, footnotes, page breaks, lines, symbols, date,
  time, contents list, headers, footers, page numbers, page count
- **Tables:** drag any border to resize columns and rows, even sizes, rows and columns anywhere,
  merged and split cells, cell colours
- **Rulers:** across and down, in centimetres or inches; drag margins, indents, tab stops, table
  columns, header and footer
- **Page:** size, direction, margins, upright and sideways pages in one document, one to three columns, paper colour, page border
- **Checking:** spelling with suggestions, fixes for common slips while typing, word count
- **Look:** eight themes, background colour, zoom, focus mode, find and replace, go to page

The title bar with the file's name hides itself. Move the mouse to the top edge to see it, and drag
it there to move the window. Click the open side tab again to fold its panel away.

## Dragging
- **Table borders:** point at a border until it lights up, then drag. Dragging the left edge moves it.
- **Rulers:** drag the ends of the white part for margins, the top arrow for the first line, the bottom
  arrows for the left and right of the text. Click the ruler to add a tab stop, click the stop to
  change its kind, drag it off to remove it. Click the corner to switch between cm and inches.
- **Header and footer:** double-click one, then drag its label or line up or down. The purple handle on
  the ruler at the side does the same. Every page follows.
- Hold Alt to move freely, without steps. Esc cancels a drag, Ctrl+Z undoes it. View > Rulers hides them.

## Keys
Ctrl+N/O/S/P, F12 save as, Ctrl+Z/Y, Ctrl+X/C/V, Ctrl+Shift+V paste words only, Ctrl+A, Ctrl+F find,
F3 next, Ctrl+B/I/U, Ctrl+Shift+U double underline, Ctrl+= subscript, Ctrl+Shift+= superscript,
Ctrl+L/E/R/J align, Ctrl+[ and ] size, Ctrl+1/2/3 headings, Ctrl+0 normal, Ctrl+Shift+L bullets,
Ctrl+M indent, Ctrl+K link, Ctrl+D date, Ctrl+Enter page break, Ctrl+Shift+C copy formatting,
Ctrl+8 formatting marks, Ctrl+Space clear formatting, Shift+F3 change case, F7 next misspelled word,
F11 focus mode, Ctrl+wheel zoom. Double-click a page's top or bottom to edit its header or footer;
Esc goes back. Ctrl+click opens a link. Tab moves between table cells and adds a row at the end.

## Limits
- Opens the older `.doc` but saves it as a new DOCX or another kind, so the original stays as it is.
  Files from before Word 97 only give their words. No files locked with a password.
- CSV files keep only the words. A CSV with more than 63 columns opens as plain text.
- Markdown keeps headings, lists, bold, links, code and tables. Pictures in it are not shown.
- CSV and Markdown files are not saved by themselves every minute, only when you save.
- No comments, tracked changes, text boxes, charts or equations. It asks before saving over a file
  that contains them.
- Page settings cannot change in the middle of a page. Parts of a file keep their own headers and
  footers, but the app cannot yet add a second one to a document.
- Size, margins, Portrait and Landscape apply to all pages of the same kind as the one you are on.
  "Turn only these pages" turns the page you are on, or the selected pages.
- No right-to-left or joined scripts such as Urdu and Arabic, and no OpenType CFF (.otf) fonts.
- Spelling is English only.
- Theme, background, recent files and added words are kept in `Blood Writer settings.txt` beside the
  program.

## Running it
- Needs 64-bit Windows 10 or 11. Nothing else.
- Windows may say "Windows protected your PC", because the file is not signed by a registered
  publisher. Choose **More info**, then **Run anyway**.
- It has been run on Windows 11 only so far. Reports from Windows 10 are welcome.

## What comes from Windows
Everything on screen, all file formats, picture reading, font drawing, spelling and the open and save
windows are Blood code in this folder. Windows supplies only what a program cannot do alone: the
window with its mouse, keyboard and timers, copying the finished picture to the screen, the
clipboard, the printer, handing web links to the browser, and the font files themselves.
`package.blood` lists every Windows function used.

## Source
`doc` document and editing, `smart` typing help and contents, `layout` line and page breaking,
`rtf` `docx` `old` (DOC) `marks` (CSV and Markdown) `pdf` `build` file formats, `pack` packing, ZIP and XML, `photo` pictures, `font` fonts,
`pixel` drawing, `icons` `theme` `logo` looks, `spell` `squeeze` `dict` spelling, `win` Windows calls,
`ui` panels and menus, `ruler` rulers and dragging edges, `draw` pages and printing, `browse` file window, `app` commands, `main` window
and input. The word list comes from the English spelling file that ships with the Vim editor.

## Building it
You need Linux or WSL with [Blood](https://github.com/anomalyco/blood) 0.0.20, and the Windows import
libraries for `user32`, `gdi32`, `shell32` and `winspool`. Set `BLOOD_WINLIBS` to their folder if it is
not `/opt/blood/winlibs-gui`. Then, in this folder:

    blood test
    bash release.sh

`release.sh` puts the finished `Blood Writer.exe`, with its logo inside, in `release/`. The logo is added
by `brand`, a second small program in this folder. The release is built with short file, namespace and
function names, because every function's name is stored in the program.

## Credits
This app was made using AI, including GPT 6.3 Astra.

Made with [Blood](https://github.com/anomalyco/blood) by Anomaly. The English word list comes from the
[Vim](https://www.vim.org) editor. Their licences are in
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

## Licence
Blood Writer is free to use, change and share under the [MIT licence](LICENSE). The parts listed in
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) keep their own licences.
