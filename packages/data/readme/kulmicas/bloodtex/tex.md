# bloodtex

LaTeX math, typeset in a terminal. Written from the ground up in [Blood](https://github.com/anomalyco/blood): the
parser, the layout, the font reader, the painter. No TeX, no KaTeX, no C, no helper process.

![A page of linear algebra homework in Ghostty](shots/matrices.jpg)

Give it `\frac{a}{b}` and the bytes of a math font. It gives you pixels, how many cells they cover, and what to write to the
terminal so that they scroll, split and clip like text. A formula takes about 0.1 ms the first time and nothing after that.

## Use it

```
blood pkg add github:kulmicas/bloodtex@v0.1.0 --path tex
```

```
// The library reads no files. The first of tex.FONT_PATHS that exists will do.
let f = tex.Font.open(bytes)?
let shelf = tex.Shelf.new(1)             // remembers the pictures the terminal has
let cell = tex.Cell.guess(16, 34)        // the size of the terminal's cells in pixels
let ask = tex.Ask { display: true, em: cell.em(), cell, text: 0xBFBDB6, faint: 0x565B66, cols: 80 }

let p = shelf.show(mut f, source, ask, mut wire)   // send `wire` first
for r in 0..p.rows() { for c in 0..p.cols { /* write tex.cell_text(r, c) in the colour p.id */ } }
```

[`example/main.blood`](example/main.blood) is a whole program of 50 lines. [`demo/stage.blood`](demo/stage.blood) and
[`demo/page.blood`](demo/page.blood) do it with a screen, scrolling and split panes.

| To | Call |
|---|---|
| find the math in Markdown | `tex.find_math(text, at)` |
| know how many cells it takes, without drawing | `shelf.measure` |
| draw it, once | `shelf.show`, then `shelf.sweep` at the end of each frame |
| use `\newcommand`s from the whole page | `shelf.set_macros(tex.Macros.read_page(text), mut wire)` |
| break a long inline formula over rows | `shelf.break_before` |
| break a long display formula | set `cols` in `Ask` |
| say what is wrong, and where | `tex.parse(source, display).notes` |
| go from a click to the source, or back | `shelf.study`, then `formula.under` and `formula.region` |
| go from a cursor to its node | `tree.at_source` |
| jump to the next empty place | `tree.slots()` |
| complete a command | `tex.commands("var")` |
| get plain pixels, without a terminal | `tex.typeset`, `formula.place`, `formula.paint` |

## What it needs

- A terminal with [kitty's pictures and Unicode placeholders](https://sw.kovidgoyal.net/kitty/graphics-protocol/) and true
  colour. Tried in Ghostty and Rex on macOS. Send `tex.send_question` to find out, and show the source if no answer comes.
- An OpenType font with a MATH table. macOS has STIX Two Math. On Arch, `noto-fonts` has Noto Sans Math.

## What it reads

Nearly everything KaTeX does: 570 symbols, matrices, `cases`, `aligned` and its kin, arrays with lines, row operations over arrows,
`\newcommand`, `\text` with math inside, colours, `\cancel`, `\boxed`. Not: commutative diagrams (`CD`), automatic equation numbers,
`\verb`, macros with delimited arguments, HTML commands.

It never fails. What it cannot read is shown in red with a note such as *There is no command \alhpa. Did you mean \alpha?*, and
what is only half typed is marked as unfinished, so an editor can stay quiet about it.

## Try it

```
mkdir -p build
blood build demo.main -o build/demo
./build/demo page pages/matrices.md      # j k d u scroll, s splits, t theme, + - weight, q leaves
./build/demo type                        # type a formula and see it at every key
blood test --engine native
```

[NOTES.md](NOTES.md) has the measurements, the tests and what is not covered. [BLOOD.md](BLOOD.md) lists where Blood got in the way,
and [IDEAS.md](IDEAS.md) what could come next.
