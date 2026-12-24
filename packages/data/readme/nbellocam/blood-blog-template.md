# Blood blog template

**This blog is written in Blood.** Literally.

A static blog generator and theme written in [Blood](https://github.com/anomalyco/blood).
Write Markdown, push, and GitHub Actions publishes the site to GitHub Pages or
Firebase Hosting. No Node, no bundler, and a build that takes milliseconds.

- Markdown (GFM) with build-time syntax highlighting, image carousels and Mermaid diagrams
- Tags, categories, related posts, pagination, reading time and full-text search
- One or several languages, each with its own RSS feed
- Resized covers with `srcset`, sitemap, Open Graph, JSON-LD
- Optional comments (giscus) and Google Analytics

## Use it

1. Create your repository from this one (**Use this template** on GitHub).
2. Edit [`site.yaml`](site.yaml): name, author, languages, social links.
3. Replace the examples in `content/posts` and `content/pages`, and your images in
   `public/favicon` and `public/og-card.jpg`.
4. Choose where to [publish](#publish).

## Run it locally

You need Blood 0.0.19 ([install](https://github.com/anomalyco/blood/releases)) and Clang 16+.

```sh
blood pkg fetch                   # download the dependencies, once
blood build blog.main -o ./blog   # compile the engine, once
./blog dev                        # http://127.0.0.1:3000, rebuilds when content changes
./blog build                      # write the static site to dist/
python3 tools/check_links.py      # every internal link, image and #anchor in dist/
```

`./blog build` doesn't delete old files: remove `dist/` first if you renamed or
unpublished something. The workflows always start from an empty folder.

## Write

A post is a folder with an `index.md`; the folder's name is its URL.

```
content/
  posts/my-post/index.md    -> /blog/my-post
  posts/my-post/cover.jpg
  pages/about.md            -> /about (linked from the footer)
public/                     copied as is
```

```yaml
---
title: 'My post'
date: '2026-06-01'      # YYYY-MM-DD
published: true         # anything else keeps it out of the site
cover: ./cover.jpg      # optional, JPEG or PNG
excerpt: 'A summary'    # optional
updated: '2026-06-02'   # optional
categories: [Notes]
tags: [hello, world]
lang: en                # a code from site.yaml; the first one by default
---
```

The example posts show everything the Markdown supports. Footnotes and math aren't supported.

## Publish

[`deploy.yml`](.github/workflows/deploy.yml) runs on every push to `main`: it tests
and compiles the engine, builds `dist/`, checks the links and deploys. Pull
requests get the same build without the deploy.

### GitHub Pages (default)

In **Settings > Pages**, set **Source** to **GitHub Actions**. That's all: the
workflow finds the address by itself, including `user.github.io/repo` and custom domains.

GitHub Pages can't set HTTP headers. Under `user.github.io/repo`, search engines
don't read `robots.txt` either (only the one at the domain root counts).

### Firebase Hosting

1. Set `url` in `site.yaml` to your site's address.
2. Create a service account key for your Firebase project. `firebase init hosting:github`
   does it, but it also writes its own workflows and secret name: delete the
   workflows and keep the key.
3. In **Settings > Secrets and variables > Actions**, add:
   - secret `FIREBASE_SERVICE_ACCOUNT`: the key's JSON
   - variable `FIREBASE_PROJECT_ID`: the project's id
   - variable `DEPLOY_TARGET`: `firebase`

[`firebase.json`](firebase.json) has the clean URLs, caching and security headers.
Pull requests also get a preview address.

### Anywhere else

`dist/` is plain files. The host must serve `/tags` from `tags.html`. For a
subfolder, build with `./blog build --url https://example.com/my-blog`.

## Change the design

A classic blog (dark header, waves, serif titles, cards) with a transfusion from
[blood-lang.org](https://blood-lang.org): the red, the stamps, the monospace. All of it is in
[`public/_static/css/site.css`](public/_static/css/site.css): plain CSS, no build
step. The colors, including the ones of the code, are variables at the top. The
HTML is in `src/views`; after changing it, compile the engine again.

`wordplay: false` in `site.yaml` turns off the blood puns.

## How it works

`src/build.blood` runs the whole thing: settings (`config`), posts (`site`, `post`),
Markdown to HTML (`render`, `html/dom`, `highlight*`), reading time (`meta`,
`readability`), covers (`covers`, cached in `.cache/covers`), pages (`views/`), then
feeds, sitemap and search index (`outputs`, `search`). `cli/` is the command line.

```sh
blood check && blood test
```

## License

[MIT](LICENSE). The bundled fonts, DM Sans, Fraunces and OpenMono Kinky (a Latin subset), are under the SIL Open
Font License ([licenses](licenses)). Your posts are yours.
