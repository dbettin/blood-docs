# Blood सीखो

Learn the [Blood](https://github.com/anomalyco/blood) programming language in Hindi. Fifteen short lessons, in Devanagari or Roman Hinglish, for people who already know some JavaScript.

![Blood सीखो](og.png)

- Every Blood example is compiled, tested and run on Blood 0.0.20.
- Each lesson has a JavaScript version. For lessons 1 to 9 and 11 to 14, both print exactly the same output.
- The rangoli on the home page is drawn live by a 9 KB WebAssembly module written in Blood.
- Six lessons break the code on purpose and show Blood's real error.

## Lessons

1. Hello world
2. Variables and refinement types
3. `if`, `enum` and `match`
4. Loops
5. `Vec` and `Map`
6. Structs, methods and JSON
7. Errors: `fails`, `?` and `??`
8. Ownership
9. Services: `needs` and `provide`
10. A web server
11. SQLite
12. Concurrency, tested with a simulated clock
13. Property tests that find and shrink bugs
14. A command-line tool
15. Blood in the browser

## Run it

```sh
cd lessons/01-namaste && blood test && blood run
./check.sh          # check every lesson (needs blood and node)
python3 build.py    # rebuild index.html from the lessons
```

Lesson 15 needs Clang 20 or newer. We couldn't build it with Clang 18:

```sh
BLOOD_CC=clang-20 BLOOD_WASM_LD=$(which wasm-ld-20) ./check.sh
```

`index.html` is the whole site. Host it, with `og.png` beside it, anywhere that serves static files. Set your own address in `SITE` at the top of `build.py`.

Blood is pre-alpha, so new versions may break these lessons. If one does, please open an issue. Hindi corrections are welcome too.

This is an unofficial course and isn't affiliated with Anomaly. Made by Aakash Singh at [SinghJi Tech](https://singhjitech.com). [MIT license](LICENSE).
