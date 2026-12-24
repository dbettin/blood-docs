# leech

An embeddable HTML and CSS renderer written in [Blood](https://blood-lang.org). Early: it reads fonts,
HTML and CSS, but does not lay out or draw pages yet. [AGENTS.md](AGENTS.md) has the plan and the
current state, [docs/findings.md](docs/findings.md) what was measured and learned so far.

    blood build -o leech
    ./leech check bench/pages/08-container.html
    ./leech text bench/fonts/Inter-SemiBold.otf "Hello" out.png
