# blood-editor

**The headless core of a code editor for Blood.** A text buffer with cursor and selection, auto-indent, word and line movement, undo/redo, find and replace, line operations and bracket matching. No UI and no file IO: you feed it keystrokes and draw what it holds.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "editor", source: .Git { url: "https://github.com/msalexms/blood-editor", tag: "v0.1.1" } }
]
```

Then run `blood pkg lock`.

## Use

```blood
let e = editor.Editor.new("fn main() {}\r\n", editor.Config.default())
e.set_cursor(11)
e.newline()                       // opens the block and indents
e.insert("greet()")
let _ = e.find("greet", false, true)
let _ = e.toggle_comment("//")
let _ = e.undo()
let out = e.to_text()             // CRLF again
```

## Positions and text

- The buffer holds `\n` line breaks only. `text()` returns that form and `to_text()` returns the form of the source (CRLF if the source had any CRLF).
- Every position is a byte offset into `text()`. Positions passed in are clamped and rounded down to a UTF-8 character boundary, so a character is never split.
- Columns count characters (Unicode scalar values), starting at 1 in `line_column`.

## API

| `Editor` method | What it does |
| --- | --- |
| `new(source, config)` | A buffer with the cursor at the start |
| `text`, `to_text`, `is_crlf`, `is_dirty`, `mark_saved`, `prepare_save` | Contents and saving (`prepare_save` can trim trailing blanks and add a final line break) |
| `cursor`, `anchor`, `selection`, `selected_text`, `select`, `set_cursor`, `select_all` | Selection |
| `insert`, `newline`, `backspace`, `delete_forward`, `delete_word_left`, `delete_word_right` | Editing |
| `move_left`, `move_right`, `move_word_left`, `move_word_right`, `move_up`, `move_down`, `move_line_start`, `move_line_end`, `move_doc_start`, `move_doc_end` | Movement; `extend: true` selects |
| `goto_line`, `line_column`, `line_count` | Lines |
| `indent`, `outdent`, `toggle_comment(prefix)`, `duplicate_lines`, `delete_lines`, `move_lines_up`, `move_lines_down` | Operations on the selected lines |
| `undo`, `redo`, `can_undo`, `can_redo` | History, `UNDO_LIMIT` (100) steps |
| `find`, `replace_next`, `replace_all`, `count_matches` | Plain-text search, with or without case |
| `matching_bracket` | The bracket next to the cursor and its partner |

`editor.find_in(text, query, from, match_case, forward, wrap)` searches any string.

`Config` has `tab_width` (1 to 16), `use_spaces` and `auto_indent`.

Typed characters undo one word at a time; runs of Backspace or Delete undo together; moving the cursor starts a new step; pastes and line operations are one step each.

## Limits

- One cursor and one selection.
- Characters are Unicode scalar values, not grapheme clusters: an emoji sequence or a letter followed by a combining accent takes several keystrokes to cross or delete.
- Case-insensitive search folds ASCII letters only. There are no regular expressions.
- Bracket matching does not skip strings or comments.
- A file with mixed line breaks is written back as CRLF throughout.
- Meant for files of ordinary size: each edit copies the text, and search is a plain scan.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
