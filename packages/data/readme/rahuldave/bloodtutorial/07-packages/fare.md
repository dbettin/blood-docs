# bloodtutorial

Learn Blood through small programs with visible source, tests, and compile commands. [Smalldocs](https://docs.smallish.dev/) turns the Markdown into a website with live examples compiled to WebAssembly.

Read [the published tutorial](https://rahuldave.com/bloodtutorial/). The site uses the Folio theme, with light and dark modes.

Start with [the tutorial](index.md). Each numbered folder contains an example. The [terminal counter](10-ui/terminal-app/index.md) has a separate folder and native run instructions.

## Get and run the examples

Use Blood 0.0.19 and Clang 16 or newer. See [installation and platform requirements](index.md#install-the-tools) before compiling.

```sh
git clone https://github.com/rahuldave/bloodtutorial.git
cd bloodtutorial
cd 01-first-program
blood test
blood run
```

## Build the tutorial

The build commands need `make` and Node.js. Browser builds also need LLVM Clang 20 or newer with the `wasm32` target and `wasm-ld`. Rendering uses `uv` to run Smalldocs 0.5.13. The [setup page](index.md) gives the exact commands.

From the repository root:

```sh
make test
make render
make preview
```

Stop `make preview` with Ctrl-C after checking the pages.

`blood guide list` lists Blood's built-in guide topics. Each topic has a chapter. Read [Sources and coverage](sources.md) for the topic map, captured guides, and writing credits.

Read [the exercise solutions](exercises/index.md) for a tested version of every chapter exercise. To check the native programs, exercises, compiled Wasm, and rendered browser controls together, run:

```sh
npm ci
npx playwright install chromium
make verify
```

Blood runs the tests again instead of reusing saved results. The [Linux workflow](https://github.com/rahuldave/bloodtutorial/actions/workflows/verify.yml) runs the same checks on Ubuntu.

## Publish updates

Commit and push your source changes. Then publish from the repository root:

```sh
make publish
```

The command builds and checks the site, then pushes the rendered pages to the `gh-pages` branch. GitHub Pages serves that branch at the published address above.

## Edit an example

Edit the actual `.blood` files in the example's folder, then run its native tests. The source blocks in Markdown are regenerated from those files.

If you deliberately change a browser example's answers, update its `cases` entry in `lessons.json`. Each case pairs an input with its expected result. Both `make test` and `make render` check those pairs.

Run `make test` to update the captured outputs and compiled modules. Run `make render` to rebuild the site. In a numbered example folder at the repository root, restore any code that you intentionally broke before the full build. Keep the deliberate errors in the separate `exercises/` folders.

Generated code blocks come from the same source files that Blood compiles. Browser panels call the compiled modules. JavaScript supplies the controls and display.
