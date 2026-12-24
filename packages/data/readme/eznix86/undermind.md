

<p align="center"><img src="art/banner.png" alt="Undermind: an isometric kraken in a block of water lifts the web, worker and cleanup processes above the surface"></p>

# Undermind

[![CI](https://github.com/eznix86/undermind/actions/workflows/ci.yml/badge.svg)](https://github.com/eznix86/undermind/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/eznix86/undermind)](https://github.com/eznix86/undermind/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-d3202a)](LICENSE)

Run your Procfile and your cron jobs from one small binary, on Linux, on macOS and in containers.

<div align="center">

https://github.com/user-attachments/assets/1a85abbb-c993-4487-a003-443b14f97d07

</div>

## Install

```sh
curl -fsSL https://raw.githubusercontent.com/eznix86/undermind/main/install.sh | sh
```

Works on Linux (amd64 and arm64) and on Apple silicon Macs. To choose the directory, replace `sh` with `INSTALL_PATH="$HOME/bin" sh`.

## Use

Put a `Procfile` in your project. This one is for a Laravel app:

```
web: frankenphp php-server --listen :$PORT --root public/
worker: php artisan queue:work
cleanup: php artisan queue:prune-failed
```

Start it, with `cleanup` every day at 03:00. Undermind sets `PORT`, from 3000 up:

```sh
undermind start --cron "cleanup=0 3 * * *"
```

Then, from another terminal:

```sh
undermind status          # what is running
undermind restart worker  # restart one process
undermind run cleanup     # run a job now
```

If a process exits, Undermind stops the others and exits too, so your container platform can restart it.

## Docker

```dockerfile
FROM dunglas/frankenphp
COPY --from=ghcr.io/eznix86/undermind:0.1.0 /undermind /usr/local/bin/undermind
COPY . /app
WORKDIR /app
ENTRYPOINT ["undermind", "start", "--cron", "cleanup=0 3 * * *"]
```

The image has amd64 and arm64 versions. Each commit that passes the tests also gets one, tagged with the first 7 characters of its hash.

As PID 1, Undermind forwards signals and cleans up zombies, so you don't need tini or `--init`.

## More

- [All commands, flags and limits](docs/reference.md)
- [Examples](examples)
- [Build and test](docs/development.md)

Undermind is young, and so is [Blood](https://blood-lang.org), the language it is written in. Don't use it for critical production yet.

## Inspiration

[tini](https://github.com/krallin/tini), [Hivemind](https://github.com/DarthSim/hivemind) and [Overmind](https://github.com/DarthSim/overmind).

## License

[MIT](LICENSE)
