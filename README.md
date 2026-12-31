<p align="center">
  <img src="docs/assets/hemo.png" width="170" alt="Hemo-chan, the blood drop character from Blood's website, waving">
</p>

<h1 align="center">Blood Docs</h1>

<p align="center">
  Unofficial documentation for the <a href="https://github.com/anomalyco/blood">Blood</a> programming language.<br>
  Not affiliated with or endorsed by the Blood language project.
</p>

<p align="center">
  <a href="https://github.com/anomalyco/blood"><img alt="Blood 0.0.29" src="https://img.shields.io/badge/Blood-0.0.29-7f1d1d"></a>
  <a href="#build"><img alt="474 examples tested" src="https://img.shields.io/badge/examples-474%20tested-b91c1c"></a>
  <img alt="Unofficial" src="https://img.shields.io/badge/unofficial-not%20affiliated-444">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-444"></a>
  <a href="https://lab.blooddocs.dev/#z=VY9LS8NAFIX38ysOoYsEakxL7KKYFAQXrhU3KpLHTDsQ75R5aMow_12SNLXe5b3fuYfv6GoYq11j8aLUg9zDg7ZwmxyBMUE4VN03j6dVgptyPIlKdgZ-jgR4BgBSgFBilWXwI3P1EwFhhAi3WLPA2NHVEISvSlKcgDhvh5fGtqk5mfTZtlIhXKrm_ZN61FrpS2fHLXqzxStv7t0mL1HgbZUtcZdlS-TrjxESSqOHJPTmHJujnSSOAlaf4BEt_KTbJ7sQIaCpbHP485w0inIAKUAaWKVQy310dhvmn0D6o6Xln8rZOFoMXe8UJbuRDSywXw&n=Typed%20failures&run" title="Run a program with a typed failure in the Blood Lab"><img alt="Lab results" src="https://blooddocs.dev/assets/lab-badge.svg"></a>
  <a href="https://bloodroot.blooddocs.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/dbettin/blood-root/main/docs/assets/made-with-bloodroot-dark.svg"><img src="https://raw.githubusercontent.com/dbettin/blood-root/main/docs/assets/made-with-bloodroot.svg" height="32" alt="Made with Bloodroot"></picture></a>
</p>

<p align="center">
  <a href="#build">Build</a> ·
  <a href="#deploy">Deploy</a> ·
  <a href="#keeping-up-with-blood">Keeping up with Blood</a> ·
  <a href="#license">License</a>
</p>

- **Tested examples.** 272 Blood examples are compiled, and their tests run, before the site is built. The ones that are wrong on purpose have to fail with the error the page names.
- **A tour you can run.** 26 short lessons, from `main` to channels and property tests, and 28 deep dives for readers who want more on a topic, each with a program you can edit and run in the browser as WebAssembly. The tour fills the whole window at `/tour/`, and it can be the home page of a host name of its own. The Lab works the same way.
- **The whole standard library,** generated from the compiler and searchable down to single functions.
- **Reference pages** for the `blood` command, the package format and the changelog, where you pick a release to see what changed.
- **Made for agents too.** Every page has a Markdown copy, and the site has an `llms.txt` and an MCP server at `/mcp`. Agents can search the docs, read the tour, and compile and run Blood with it. [`/mcp.html`](https://blooddocs.dev/mcp.html) has the setup.
- **View source on every page.** The `</>` button in the top bar lists the files that make the page, from its Markdown to the Blood code that builds and serves it, highlighted and linked to GitHub. Std pages and package pages start with the Blood code they document. The MCP server's `view_source` tool returns the same files.
- **Vials, the Blood package browser,** in [`packages/`](packages/) and live at [vials.blooddocs.dev](https://vials.blooddocs.dev): search, a page and a score for each of about 16,000 Blood packages, their source, ratings and its own MCP server.
- **Built with Blood.** The tools that build, test, serve and update the site are written in it.

<p align="center">
  <img src="docs/assets/tour.jpg" width="820" alt="The ownership lesson in the tour, with its text on the left and a program to run on the right">
</p>

## Build

The tools that build, check and serve the site are written in Blood, as one workspace: programs in [`apps/`](apps), and the library they share in [`pkg/`](pkg). You only need [Blood](https://github.com/anomalyco/blood#get-started).

```sh
blood test                               # the tools' own tests
blood lint                               # lint the tools and examples, as CI does
blood run doctest.main                   # compile and test every example, writes verified.json
blood run render.main                    # write the site to dist/
blood run server.main -- site 4321 dist # serve the site, the Lab and MCP
```

| Package | What it does |
|---|---|
| `pkg/manual` | Sidebar order, the changelog's data and the Lab's package, shared by the others |
| `pkg/chrome` | The frame around every page, shared with Vials |
| `apps/render` | The pages, search index, per-page Markdown, `llms.txt`, `sitemap.xml` and the View source copies in `source/` |
| `apps/doctest` | Compiles every example and runs its tests |
| `apps/extract` | `std`, `packages`, `api`, `guide` and `runnable`: the pages in `gen/` and `packages/gen/`, and `data/runnable.json` |
| `examples` | The API reference's examples, one file per page, as Blood that builds and runs: `blood run examples.std_time.main` |
| `apps/upgrade` | Looks for a new Blood release and updates the site for it |
| `apps/server` | The web server, the Lab's compile endpoint and the docs MCP server (`site`, `http` or `stdio`), whose tools search and read the docs, run programs and take the tour |

The API reference pages, the Markdown renderer and the code highlighting come from [Bloodroot](https://bloodroot.blooddocs.dev), which has [its own repository](https://github.com/dbettin/blood-root).

Both sites are built with [blood-web](https://github.com/anomalyco/blood-web), pinned to one commit in the package files. `chrome.frame` draws the top bar, sidebar and footer with its views, and its `web.build` writes the pages and gives the stylesheets and scripts names with their hash, so browsers can keep them. The page content still comes from `chrome.render` and `bloodroot`. The package pages are written 400 at a time, which keeps the build under about 120 MB.

`gen/` holds pages generated from the installed compiler. Rebuild them with:

```sh
blood run extract.main -- std    # the std reference
blood run extract.main -- guide  # the blood guide cards
```

## Deploy

The live copy runs on a Linux machine with systemd. To install or update one, pack the site here, copy `deploy.tar.xz` and `deploy/setup.sh` to `/tmp` on the machine, and run the script there with `sudo bash`:

```sh
sh deploy/pack.sh
```

It sets up the server on port 8000 and an [hourly job](#keeping-up-with-blood) that follows Blood's releases. Pushing to GitHub doesn't deploy anything: [CI](.github/workflows/ci.yml) only tests the tools and examples, builds the site, and checks that it's served.

Vials installs on its own. Run `sh deploy/pack-packages.sh` here, copy `pk-up.tar` and `deploy/install-packages.sh` to `/tmp` on the machine, stop `blood-packages-refresh.timer` and wait for a running scan to end, then run `sudo bash /tmp/install-packages.sh` and start the timer again. It keeps the ratings, the package list and the API pages the server's hourly scan made, and uses the committed API pages in `packages/gen/api` only for a repository the server has none for. Until the new server answers, the old one comes back by itself if anything fails. After that, only the old programs stay in `/opt/blood-packages.prev`, because the old pages take 1.5 GB.

To run the server on its own, build a binary once with `blood build server.main -o server`, then run `server site PORT DIST` from the site folder. It serves the site, the Lab's compile endpoint and the docs MCP server at `/mcp`, all on one port. `$PORT` overrides the port argument. The compile endpoint needs Linux, because it caps each compile with `prlimit`. The MCP server's `run_code` and `run_lesson` tools run the compiled program with [wasmtime](https://wasmtime.dev): `$WASMTIME` or `wasmtime` on the `PATH`. Without it, they compile the program and say they can't run it. `deploy/setup.sh` installs a pinned wasmtime next to the server. `apps/server` uses the [Bloody MCP SDK](https://github.com/dbettin/bloody-mcp), pinned to a commit from its `main` branch.

Set `DOCS_HOSTS` to the host names people reach the server by, separated by commas, such as `docs.example.com`. `/mcp` answers `403` to any other name except `localhost`, which keeps other websites from reaching a server on your own machine. Pages on those hosts can call it from a browser.

The tour is at `/tour/` on the docs. To serve it as the home page of its own name, such as `tour.example.com`, point that name at the same server and add it to `TOUR_HOSTS`, separated by commas like `DOCS_HOSTS`. A request for `/` on that name gets the tour, and every other path is the same file as on the docs. `PLAY_HOSTS` does the same for the Lab. `SITES` pairs names with docs sites Bloodroot wrote, such as `SITES=mcp.example.com=/opt/sdk-docs`: that name serves the folder, with the docs' own files for any path the folder lacks, and the site's own MCP server at `/docs/mcp`. `deploy/pack-sites.sh` builds the live site's two, and `deploy/setup.sh` installs them. `/mcp` is the same on every name. With `PACKAGES_PORT` set, the names in `VIALS_HOSTS` get Vials from that local port, except `/source/` and `/api/build`, which the docs serve for its View source and Run buttons. On the other names, `/packages/` and everything under it moves to the same path on the first of them. `/packages/mcp` and POSTs under `/packages/` still go to Vials there, because an MCP client doesn't follow a redirect. `MOVED_HOSTS` sends every request on an old name to the same path on a new one, written `old=new`. The live site uses tour.blooddocs.dev, lab.blooddocs.dev for the Lab (play.blooddocs.dev moves there), vials.blooddocs.dev for Vials, bloodroot.blooddocs.dev and mcp.blooddocs.dev, the Bloodroot and Bloody MCP docs, whose `/mcp` is still the docs MCP server. Run and the stylesheets work because they come from the same server. The tour's links to the docs go to `$DOCS_URL` at build time, `https://blooddocs.dev` by default. On `/tour/` they stay on the docs' own host.

## Keeping up with Blood

`upgrade SITE STATE` is meant to run every hour. It asks GitHub for Blood's newest release. When there's a new one, it installs it in `STATE`, regenerates `gen/` and runs every example on a copy of the site. If they all pass, it rebuilds the site and points `STATE/dist` at the new build. If any fail, the pages stay on the release before, with a notice on the changelog, until you install fixed sources and delete `STATE/held`. Each run also refreshes the changelog's list of commits that aren't released yet.

Put the four binaries (`upgrade`, `render`, `extract`, `doctest`) in one folder, because `upgrade` runs the others from its own. `render` reads `data/releases.json`, which `upgrade` writes.

blood-web has no releases, so a [daily job](.github/workflows/blood-web.yml) follows its default branch instead. It runs CI with blood-web pinned to its newest commit. When CI passes, it opens a pull request from `follow-blood-web` with the new pin and blood-web's commits since the last one, or updates the open one. When CI fails, it opens an issue. Pull requests the job opens don't start CI again, because the job's run already tested that pin. Turn on "Allow GitHub Actions to create and approve pull requests" in the repository's Actions settings, or the job can't open them. To move the pin by hand, run `sh deploy/web-bump.sh [REV]`.

The browser scripts in `assets/` are plain JavaScript.

A new Blood install compiles its standard library for WebAssembly on the first Lab build, which takes longer than the 20 s compile limit. Build any program with `blood build --target wasm32-wasip1` once after installing, or every Run fails until you do.

## License

MIT. See [LICENSE](LICENSE), which also covers the material copied from Blood and blood-lang.org. Hemo-chan's rig comes from Blood's website.
