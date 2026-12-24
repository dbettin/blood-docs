# jetbrains_mono

[JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) Regular, Bold and Italic built into your
program, for when you draw text and can't count on a font being installed. Each one you use adds about
170 KB to the binary, and those you don't use add nothing.

```sh
blood pkg add github:tachote/bloodshot@v0.1.0 --name jetbrains_mono --path pkg/jetbrains_mono
```

```blood
let ttf = jetbrains_mono.regular()?     // or bold(), or italic()
```

They return the TrueType file as a `Vec<u8>`, ready for [`truetype`](../truetype). Every call unpacks it
again, so keep the result. It has Latin, Greek, Cyrillic, box drawing and many symbols, but no CJK or
emoji.

The font is under the [SIL Open Font License 1.1](OFL.txt), which you must ship with it. The code
around it is under the [MIT license](LICENSE).
