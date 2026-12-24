# Blood benchmark: crows

The same flock of crows written three times, in [Blood](https://github.com/anomalyco/blood),
Rust and JavaScript, and drawn over a lake at dusk with WebGL2. All three follow the same rules
and stay identical bit for bit, so you can switch between them mid-flight and compare only the
speed.

**[See it live](https://eridervishi.github.io/blood-benchmark-crows/)**

[![Crows leaving a tree at sunset](screenshot.jpg)](https://eridervishi.github.io/blood-benchmark-crows/)

Click to startle the crows, drag to look around, scroll to zoom. Keys: R roost, K hawk, E next
engine, C compare, Space pause, H hide the panels.

## Results

| Median time per step in Chrome | Blood | Rust | JavaScript |
|---|---:|---:|---:|
| 4,000 crows | 2.50 ms | 2.35 ms | 6.05 ms |
| 20,000 crows | 26.0 ms | 24.9 ms | 63.7 ms |

| WebAssembly module | Blood | Rust |
|---|---:|---:|
| Gzipped | 5.0 kB | 3.5 kB |

In short: Blood comes close to Rust here, and both are about 2.5 times as fast as JavaScript.

Before you quote these:

- They come from one laptop (M2 Pro, Blood 0.0.19, Rust 1.100.1) that was busy with other work.
  Rust was slightly ahead in most runs and Blood in some, and the gap varied a lot.
- The Rust port was built with the standard library when it was timed. It has since moved to
  `no_std` to make it smaller. The flock code is the same apart from how it calls the square root.
- This is one program, mostly 32-bit float arithmetic over flat arrays. It says little about
  strings, allocation or anything else.
- JavaScript rounds every step to 32 bits to match the other two.

Press Compare on the page to get numbers for your own machine.

## Run

The built modules are included, so a static file server is enough:

    python3 -m http.server 8766 --bind 127.0.0.1 -d web

Then open http://127.0.0.1:8766.

## Build

    ./build.sh

This needs Blood in `~/.blood`, a clang with the wasm32 target, and Rust with the
`wasm32-unknown-unknown` target.

## Check

    export PATH="$HOME/.blood/bin:$PATH"
    blood test && blood check && blood lint
    node --no-maglev compare.mjs same 5000    # do the engines agree bit for bit?
    node --no-maglev compare.mjs time 5000    # CPU time per step, outside the browser

`flock.blood` is the original. `rust/src/lib.rs` and `web/engine.js` are ports of it, so change
all three together and then run `compare.mjs same`. The Blood test also fails if a step ever
allocates on the heap.

## License

[MIT](LICENSE)
