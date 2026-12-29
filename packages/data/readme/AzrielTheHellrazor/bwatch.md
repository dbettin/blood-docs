# bwatch

A minimal, fast, cross-platform file watcher and command runner written in [Blood](https://github.com/anomalyco/blood) (`v0.0.26`) on top of Blood's zero-C `pkg/watch` (`FSEvents` on macOS, `inotify` + `epoll` on Linux, `ReadDirectoryChangesExW` + IOCP on Windows).

## Features

- Native recursive filesystem watching with zero C source files
- `.gitignore` / `.ignore` support enabled by default (plus `-i/--ignore`)
- Extension filtering (`-e blood,md`), configurable debounce (`-d 150`), screen clear (`-c`), postpone (`-p`), and `--once`
- Prints trigger summary, command output, exit code, and run duration in ms

## Usage

```sh
bwatch -- blood test
bwatch -w src -e blood -c -- blood test -k parser
bwatch -w . -i "*.log" -d 200 -- make build
```

## Build & Test

Requires Blood `0.0.26+`.

```sh
blood check
blood lint
blood test
blood build -o ./bwatch
```
