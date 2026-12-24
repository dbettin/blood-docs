# Aorta

![Aorta logo](assets/aorta.svg)

[Release history](CHANGELOG.md) · [Contributing and Git Flow](CONTRIBUTING.md)

Aorta is a single-file **desktop editor for Blood**. All application code, including the library bindings, is Blood. It uses GTK 3 and GtkSourceView 4 for the native window, file dialogs, text input, selection, clipboard, scrolling, and undo/redo. There is no terminal UI or web runtime.

## Launch

```sh
./aorta                 # untitled document
./aorta main.blood      # existing file or new path
./aorta ./src           # browse a folder
```

The **Explorer** on the left shows directories first, then regular files. Click a directory to enter it, **↑** to go up, or **↻** to refresh. **Open Folder** changes the directory without closing the document. Click a file or use **Open** to edit regular UTF-8 text. **Save** opens a file picker for an untitled buffer. A dot next to the filename indicates unsaved changes. Closing the window or opening another file offers Save, Discard, or Cancel. Aorta refuses to overwrite a file if its contents changed externally.

| Shortcut | Action |
| --- | --- |
| Ctrl+O / Ctrl+S | Open / Save |
| Ctrl+B / Ctrl+Up / Ctrl+R | Open folder / Parent directory / Refresh |
| Ctrl+Space | Accept the first visible completion, or click another suggestion |
| Ctrl+Z / Ctrl+Shift+Z | Undo / Redo |
| Ctrl+F | Format indentation and trailing whitespace; undoable, never auto-saves |
| Ctrl+K / Ctrl+L | Run `blood check` / `blood lint` for the saved file |
| Ctrl+N | Cycle diagnostic output, jumping to matching file locations |
| Ctrl+D | Go to definition, including another project file |
| Ctrl+E | Fold the innermost enclosing range / expand the current fold |
| Ctrl+Q | Quit |

## Blood language server

Put `blood` on PATH and open a **trusted** Blood project. Aorta automatically starts `blood lsp` from the enclosing `workspace.blood` or `package.blood` directory. The status button reads **Blood LSP** when initialized. Click it to restart the server. **Local** means no project was detected; **LSP offline** means the server could not start or disconnected. Editing and local tools remain available.

- **Live diagnostics:** Aorta sends unsaved text after a 160 ms typing pause. Hover over underlines for details. Ctrl+N cycles live issues, then uses manual command output when there are no live issues.
- **Hover and definition:** Hover over a symbol to see its server signature and documentation. Ctrl+D follows definitions across files. Aorta asks about unsaved changes before switching files.
- **Outline and workspace search:** Open a `.blood` file to initialize the project index. The lower sidebar lists document symbols. Type into **Workspace symbols** to search across the project, click a result to navigate, or clear the query to restore the outline.
- **Folding:** Ctrl+E hides one server-provided range at a time without deleting text. Editing or navigating expands it.

Blood 0.0.19 does not advertise LSP completion or formatting. Aorta supplies local prefix suggestions, syntax colors, keyword help and a brace-based formatter. Check and Lint are separate, synchronous commands on the saved file, with a 15-second timeout.

## Build

Tested on 64-bit Linux with Blood 0.0.19, Clang, GTK 3 and GtkSourceView 4. Install the development libraries (Debian/Ubuntu: `libgtk-3-dev libgtksourceview-4-dev`), then:

```sh
blood check
blood lint
blood test --engine native
blood build -o ./aorta
```

On this Nix host, set these variables **before** testing or building so the linker and runtime use compatible GTK and Pango versions:

```sh
sourceview=$(nix-build '<nixpkgs>' --no-out-link -A gtksourceview4)
gtk=$(nix-build '<nixpkgs>' --no-out-link -A gtk3)
glib=$(nix-build '<nixpkgs>' --no-out-link -A glib.out)
export NIX_LDFLAGS="-L$sourceview/lib -rpath $sourceview/lib:$gtk/lib:$glib/lib"
```

The integration test starts a real `blood lsp` in a temporary package. The native widget test exercises formatting and undo when a graphical display is available. Use Xvfb for headless verification; without a display the widget test returns early. Set `BLOOD_NO_VERDICT_CACHE=1` to force a fresh run.

## Design and limits

- `screen.blood` builds and styles the window; `gtk.blood` declares the native API.
- `explorer.blood` handles directory browsing. `insight.blood` indexes current-buffer declarations and resolves hover text. `completion.blood` supplies prefix suggestions.
- `desktop.blood` handles events, file dialogs, syntax tags and cursor synchronization. GtkSourceView owns interactive editing and undo history.
- `main.blood` handles startup and atomic saves. `document.blood` converts Unicode and byte positions. `language.blood` implements lexical tools and compiler commands.
- `server.blood` manages the child process. `lsp_wire.blood` handles nonblocking stdio, JSON-RPC framing, file URIs and UTF-16 positions. `lsp.blood` manages requests, versions and notifications. `lsp_ui.blood` connects replies to the editor.
- Designed for small files: the server uses full-text sync and local highlighting rescans the buffer. Local fallback lookup uses the first declaration, not lexical scope. Review formatter changes before saving.

See [editor research](docs/editors.md) for the VS Code, Zed, Helix and Neovim comparisons.
