<img src="assets/icon.svg" width="64" height="64" alt="">

# bloodhound

A Chrome and Firefox extension that highlights [Blood](https://github.com/anomalyco/blood) code on GitHub and explains its keywords, functions, types and libraries. It covers `.blood` files, their blame pages, code search results, and `blood` code blocks in READMEs, issues and comments. It runs on github.com and ghe.com, and you can add other GitHub Enterprise domains.

## Use

- Click the blood drop in the bottom right corner to switch between the look of code on [blood-lang.org](https://blood-lang.org), which is the default, and GitHub's colors, with tooltips like GitHub's own. The extension remembers your choice for each domain. The drop only appears on pages with highlighted Blood code.
- Move the pointer over code to shine a blacklight on it. Words that have an explanation show up as glowing fingerprints.
- Point at one of those words to see what it does, with a link to the Blood docs. Functions, types and services show their signature, their doc comment if they have one, and a link to the line that defines them. Names from Blood's own library also link to code that uses them and to their package's guide, where there is one. The word you're pointing at stays lit while its tooltip is open. Press Escape to dismiss it.
- In `package.blood` and `workspace.blood`, point at a field, permission or setting to see what it means there. Dependencies say what the package is, where it comes from and which version is pinned, with links to its source. Workspace members link to their folders, and `entry` links to the function that runs first.
- Click the extension's toolbar button to open its options. There you can turn the Blood theme on or off for every site, and add domains for the extension to run on. Your browser asks for permission for each domain you add.

Names are looked up in the file you're reading, the rest of its repository, Blood's standard library and Blood's own packages. In search results, only the file each result comes from and Blood's own names are looked up. In code blocks, repository names aren't looked up. Methods called on a value (`x.len()`), enum variants written as `.Name`, struct fields and names with several possible definitions aren't explained.

If your system is set to reduce motion, tooltips open and close without the animation and the light doesn't flicker or drift.

## Install

**Chrome 128 or later**: add it from the [Chrome Web Store](https://chromewebstore.google.com/detail/bloodhound/jiomjgnnfgoinnmnodmpblgpajcnceha).

**Firefox 153 or later**: it isn't in Firefox Add-ons yet, so load it from a release.

1. Download `bloodhound-firefox-VERSION.zip` from the [latest release](https://github.com/dylang/bloodhound/releases/latest) and keep it zipped.
2. Open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on** and pick the zip.

Firefox removes it when you quit, because Mozilla hasn't signed it yet.

## Build

You need Blood 0.0.24, and `clang` and `wasm-ld` from LLVM. On Ubuntu 24.04:

```sh
sudo apt install -y ca-certificates clang curl git libc6-dev lld
curl -fsSLO https://github.com/anomalyco/blood/raw/v0.0.24/tools/install/install.sh
sh install.sh --version 0.0.24
export PATH="$HOME/.blood/bin:$PATH"
```

On a Mac, replace the first line with `xcode-select --install` and `brew install lld`.

Then build both versions. The first command is only needed once:

```sh
blood pkg fetch
./build.sh
```

- **Chrome 128 or later**: open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and pick the `dist` folder. After a rebuild, press the extension's reload button and refresh the GitHub page.
- **Firefox 153 or later**: open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and pick `dist-firefox/manifest.json`. Firefox removes it when you quit.

The two builds differ only in `manifest.json` and in the font's address in `colors.css`.

The add-on in the Firefox store is built on Ubuntu 24.04, whose `wasm-ld` is version 18. Other versions work, but `bloodhound.wasm` comes out slightly different. To get exactly the same files, use the steps above on Ubuntu 24.04, or Docker on any system:

```sh
docker build --file store/firefox.Dockerfile --output dist-firefox .
```

## How it works

- `bloodhound/` holds the page rules, colors and tooltip text, draws the light and the liquid, and uses Blood's own `syntax` package to read the code. `manifest.blood` reads `package.blood` and `workspace.blood`, and has the text of their tooltips.
- `browser/` is the program that's built to WebAssembly. It reads a question from its standard input, such as how to color some text, and writes the answer from `bloodhound/` to its standard output. `web/wasm.js` runs it.
- `pack/` is a Blood program that writes the extension's manifest and stylesheet.
- `web/bridge.js` passes page text to the highlighter and shows the result with the [CSS Custom Highlight API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API), so the code's HTML isn't changed.
- `web/options.html` is the options page. `web/worker.js` runs the extension on the domains you add there.
- `web/overlay.js` handles the drop, moves the light and decides when tooltips open and close.
- `web/names.js` finds where names are defined. It starts when the pointer first reaches the code, so it doesn't delay the page. It then reads up to 150 of the repository's other `.blood` files, nearest folder first, from raw.githubusercontent.com or the site's own raw file pages. For a manifest, it reads the manifests of the packages it names instead.
- `site/` is the web site. `site/page.blood` fills in the template `site/index.html` with code read from this repository. The demos run the extension's own scripts and WebAssembly.
- `mist/` is the blood mist behind the web site, a small fluid simulation in Blood. It's a separate WebAssembly program, run the same way, so the extension doesn't carry it.
- `library/` lists the names in Blood's standard library and packages, and where to see each one used, so those need no requests. `./library.sh v0.0.24` rebuilds it for a Blood release.
- `assets/fonts/` holds OpenMono Kinky, the font blood-lang.org uses for code, under the [Open Font License](assets/fonts/OpenMono-OFL.txt).

## Release

```sh
bun store.ts publish   # Chrome Web Store
bun store.ts firefox   # Firefox Add-ons
bun store.ts release   # GitHub
```

All three test and build the extension first. The first uploads it and submits it for review. The second makes the two zips to upload to Mozilla by hand. The third tags the commit and puts the zips for both browsers in a GitHub release. [store/README.md](store/README.md) covers the setup, the first upload and the listing.

## Web site

```sh
./build.sh
./build-site.sh
```

This writes the site to `public/`. To see it, open `public/index.html`. It's online at https://bloodhound-investigator.vercel.app. To update it, build it and run `npx vercel deploy --prod`. Vercel can't run Blood, so this uploads the `public/` you built, and `vercel.json` says to serve it as it is. It also stops Vercel from deploying pushes to GitHub, which don't have `public/` and would replace the site with nothing.

The download links have the version in `pack/pack.blood`, so run `bun store.ts release` for that version before you deploy. The addresses of the releases and the share image are the constants `RELEASES` and `SHARE` in `site/page.blood`. If you edit `site/investigate/`, update the line numbers and search results in `site/index.html`. If you add a dependency to the `package.blood` example there, add its library file in `build-site.sh`.

## Change it

To build in another GitHub Enterprise domain, so nobody has to add it in the options, add it to `GITHUB` in `bloodhound/site.blood` (and raise the size of `hosts`), then rebuild.

To add or change a tooltip, edit `TIPS` in `bloodhound/tips.blood` (and its size, if you add one). Tooltips for `package.blood` and `workspace.blood` are in `FACTS` in `bloodhound/manifest.blood`.

Run the tests with `blood test`.

## Updates

[Renovate](https://docs.renovatebot.com) opens pull requests for new versions of Blood and of the GitHub Actions, once a week and at least 3 days after a release. It doesn't know Blood, so `renovate.json` lists the places that have Blood's version. If you write the version somewhere new, add that there.

After Renovate changes the version, the **Blood update** workflow updates `package.lock` and `library/`, runs the tests, builds everything and adds the result to the pull request. If a step fails, it adds nothing and its check on the pull request is red. To do the same by hand, change the version, then run `blood pkg update` and `./library.sh` with the new tag.

## Security

[SECURITY.md](SECURITY.md) says how to report a vulnerability. GitHub runs [Blood Scanner](https://github.com/hashgraph-online/blood-scanner) on each pull request and each push to `main`.

There's no C code and no `ffi` here. The WebAssembly programs can only read their input and write their output: `caps` in `browser/package.blood` and `mist/package.blood` allows them nothing else. The WebAssembly isn't in the repository, so build it from source as above.

## License

[MIT](LICENSE). The text in `library/` comes from [Blood](https://github.com/anomalyco/blood) and keeps [its MIT license](library/LICENSE.txt). The fonts are under the Open Font License: [OpenMono](assets/fonts/OpenMono-OFL.txt), [Bowlby One](site/web/fonts/BowlbyOne-OFL.txt).

Created in [T3 Code](https://t3.codes).
