# subtitle

Read, write, convert and shift SubRip (`.srt`) and WebVTT (`.vtt`) subtitles in [Blood](https://github.com/anomalyco/blood).

It has no dependencies, uses no C code and asks for no capabilities. It comes with `subs`, a small command-line tool.

> Blood is pre-alpha, so a new compiler version can break this package. Tested with Blood 0.0.22 on Windows.

## Use the library

```sh
blood pkg add github:Sepinz/blood-subtitle@v0.1.1 --name subtitle
```

```rust
test "convert and delay subtitles" {
    let track = subtitle.parse("1\n00:00:01,000 --> 00:00:02,000\n<i>Hello</i> & welcome\n")?
    track.shift(1500)
    assert track.cues[0].start == 2500
    assert subtitle.write(track, .Vtt) == "WEBVTT\n\n00:00:02.500 --> 00:00:03.500\n<i>Hello</i> &amp; welcome\n"
}
```

| Function | What it does |
|---|---|
| `subtitle.parse(text)` | Reads either format and works out which it is |
| `subtitle.parse_srt(text)`, `subtitle.parse_vtt(text)` | Read one format |
| `subtitle.write(track, format)` | Writes `.Srt` or `.Vtt`, converting markup if needed |
| `subtitle.write_srt(track)`, `subtitle.write_vtt(track)` | Write one format |
| `track.shift(ms)` | Moves every cue later, or earlier if negative |
| `subtitle.decode(bytes)` | Turns a file's bytes into text: UTF-8, UTF-16 or Windows-1252 |
| `subtitle.detect_encoding(bytes)` | Says which of those it is |
| `subtitle.has_bad_bytes(bytes)` | Says whether `decode` has to replace or leave out bytes it can't read |

A `Track` holds `cues`. Each `Cue` has a `start` and `end` in milliseconds and its `text`.

## Use the command-line tool

From a clone of this repository:

```sh
blood build subs.main -o subs
```

On Windows, use `-o subs.exe`.

```sh
subs film.srt -o film.vtt               # convert
subs film.srt --shift 1.5 -o fixed.srt  # 1.5 seconds later
subs film.srt --shift=-0.8 -o fixed.srt # 0.8 seconds earlier
subs film.vtt --to srt                  # print to standard output
```

`-o` replaces the file if it exists, but never with a file that has no cues.

## What it accepts

SubRip has no official standard, so files vary. `parse_srt` accepts any line ending, missing or wrong cue numbers, `.` instead of `,`, times without hours, and cues with no blank line between them.

If a line looks like a cue's times but can't be read, parsing fails and names the line, so a cue doesn't go missing without you knowing.

```text
subs: film.srt: line 6: expected two times, such as 00:00:01,000 --> 00:00:02,000
```

`parse_vtt` is stricter, because WebVTT does have a standard. It keeps text that a blank line has cut off from its cue, though browsers don't show it, and fails on other text outside a cue.

## Encodings

A file that is not UTF-8 or UTF-16 is read as Windows-1252, which suits most older Western European files. Other old encodings, such as Windows-1250 (Polish), 1251 (Russian) and 1254 (Turkish), can't be told apart from it, so **their letters come out wrong**. Convert those files to UTF-8 first.

`subs` prints a warning when it reads a file this way, and won't replace the original. It does the same for a file with bytes it can't read. In your own program, check for `.Windows1252` from `subtitle.detect_encoding`, and check `subtitle.has_bad_bytes`.

## What converting changes

- **Both ways:** `<b>`, `<i>` and `<u>` are kept.
- **SRT to VTT:** `<font>`, `<s>` and `{\an8}` style codes are removed, but not the text inside tags. `&`, `<` and `>` are escaped.
- **VTT to SRT:** all other tags are removed, including speaker names such as `<v Ann>`. So are the header, styles, regions, cue identifiers and cue settings. SubRip can't mark text as plain, so `&lt;i&gt;` becomes a real `<i>`.
- **VTT comments** (`NOTE`) are never kept.
- **SRT position coordinates** (`X1:10 X2:20 Y1:1 Y2:2` after the times) are never kept.
- **Blank lines inside a cue** are removed when writing, because players read them as the end of the cue.

## Known problems

These need an unusual or damaged file:

- A damaged time can be read as text if there is no blank line before the cue, and either little is left of its arrow or its times have no hours or milliseconds.
- If there is no blank line between two cues and their numbers don't follow on, such as 1 and then 5, the number stays in the text.
- If a cue's last line is the number the next cue should have, and that cue has no number, the line is lost.
- A line of text that starts with two times and an arrow, such as `10:00:00 -> 18:00:00`, can be refused as a damaged time. After a blank line, so can shorter times, and two times with milliseconds and no arrow.
- Text on the same line as the times is an error, but only if it starts with a letter or a digit. If its first word looks like a setting, such as `Ann:hello` or `line`, the text is left out.

## Develop

```sh
blood check
blood test
blood lint
```

On Windows, keep the folder path short. Blood can fail with `No such file or directory` when a path goes past 260 characters.

## License

[MIT](LICENSE)
