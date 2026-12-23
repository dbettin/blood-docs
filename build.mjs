// Builds the docs into dist/: one HTML page per file in content/, plus the home page and a search index.

import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { Marked } from 'marked'
import { highlight } from './lib/highlight.mjs'
import { parseInfo, visible, compiled, snippetId } from './lib/snippets.mjs'
import { NAV, CUSTOM } from './nav.mjs'

const root = new URL('.', import.meta.url).pathname
const dist = join(root, 'dist')
const VERSION = '0.0.19'

// Blocks with a main that build in the playground (node gen-runnable.mjs).
const runnable = existsSync(join(root, 'data', 'runnable.json')) ? JSON.parse(readFileSync(join(root, 'data', 'runnable.json'), 'utf8')) : {}
const verified = existsSync(join(root, 'verified.json')) ? JSON.parse(readFileSync(join(root, 'verified.json'), 'utf8')) : { results: {} }

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const slugify = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[`'"]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function frontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n/)
  if (!m) return [{}, src]
  const meta = Object.fromEntries(m[1].split('\n').map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] }))
  return [meta, src.slice(m[0].length)]
}

// The generated std reference (node gen-std.mjs) becomes its own sidebar section.
const GEN = join(root, 'gen', 'std')
const stdRef = existsSync(join(GEN, 'index.json')) ? JSON.parse(readFileSync(join(GEN, 'index.json'), 'utf8')) : null
if (stdRef) NAV.push({ section: 'Std reference', pages: stdRef.pages, ref: true })

// Load pages.
const pages = []
for (const { section, pages: slugs } of NAV) {
  for (const slug of slugs) {
    if (CUSTOM[slug]) { pages.push({ slug, section, ...CUSTOM[slug], custom: true, body: '' }); continue }
    const file = [join(root, 'content', `${slug}.md`), join(root, 'gen', 'agents', `${slug}.md`), join(GEN, `${slug}.md`)].find((f) => existsSync(f)) || join(GEN, `${slug}.md`)
    if (!existsSync(file)) { console.warn(`missing content/${slug}.md`); continue }
    const [meta, body] = frontmatter(readFileSync(file, 'utf8'))
    pages.push({ slug, section, title: meta.title || slug, description: meta.description || '', body, ref: file.startsWith(GEN) })
  }
}
const known = new Set([...readdirSync(join(root, 'content')).map((f) => f.replace(/\.md$/, '')), ...Object.keys(CUSTOM), 'blood-guide', ...(stdRef ? stdRef.pages : [])])

function render(page) {
  const toc = []
  const marked = new Marked({ gfm: true })
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens)
        const id = slugify(html)
        if (depth === 2 || depth === 3) toc.push({ depth, id, html })
        if (depth === 1) return ''
        return `<h${depth} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true">#</a>${html}</h${depth}>\n`
      },
      code({ text, lang }) {
        if (lang === 'blood sig') return `<pre class="ref-sig"><code>${highlight(text, 'blood')}</code></pre>\n`
        const info = parseInfo(lang)
        const shown = visible(text)
        const body = highlight(shown, info.lang || 'text')
        let badge = ''
        if (info.mode === 'check' || info.mode === 'refused') {
          const r = verified.results[snippetId(page.slug, text)]
          if (info.mode === 'refused') {
            badge = `<span class="badge refused" title="blood check refuses this program${r?.ok ? ', verified' : ''}">refused: ${esc(info.refused.replace(/,/g, ', '))}</span>`
          } else if (r?.ok) {
            badge = `<span class="badge ok" title="Compiled${r.tests ? ' and tested' : ''} with blood ${VERSION}">${r.tests ? 'tested' : 'compiles'}</span>`
          }
        }
        const run = info.mode === 'check' && runnable[snippetId(page.slug, text)]
          ? `<a class="run" href="playground.html#code=${encodeURIComponent(compiled(text))}" title="Compile this program to WebAssembly and run it in your browser">run ▸</a>`
          : ''
        const label = info.title || ({ blood: 'blood', sh: 'shell', text: '', toml: 'toml' }[info.lang] ?? info.lang)
        return `<figure class="code${info.mode === 'refused' ? ' is-refused' : ''}"><figcaption><span class="lang">${esc(label)}</span>${badge}${run}<button class="copy" type="button" aria-label="Copy code">copy</button></figcaption><pre><code>${body}</code></pre></figure>\n`
      },
      blockquote({ tokens }) {
        const html = this.parser.parse(tokens)
        const m = html.match(/^<p>\[!(NOTE|TIP|WARNING|RUST|COMING)\]\s*/)
        if (!m) return `<blockquote>${html}</blockquote>\n`
        const kind = m[1].toLowerCase()
        const label = { note: 'Note', tip: 'Tip', warning: 'Careful', rust: 'Coming from Rust', coming: 'Not built yet' }[kind]
        return `<aside class="callout ${kind}"><div class="callout-label">${label}</div>${html.replace(m[0], '<p>')}</aside>\n`
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens)
        let url = href
        const m = href.match(/^([a-z0-9_-]+)(#.*)?$/)
        if (m && known.has(m[1])) url = `${m[1]}.html${m[2] || ''}`
        const ext = /^https?:/.test(url)
        return `<a href="${esc(url)}"${title ? ` title="${esc(title)}"` : ''}${ext ? ' target="_blank" rel="noopener"' : ''}>${text}${ext ? '<span class="ext">↗</span>' : ''}</a>`
      },
      table(token) {
        return `<div class="table-wrap">${defaultTable.call(this, token)}</div>`
      },
    },
  })
  const html = marked.parse(page.body)
  return { html, toc }
}

// Keep marked's own table output, wrapped so wide tables scroll.
function defaultTable(token) {
  let header = ''
  for (const cell of token.header) header += `<th${cell.align ? ` style="text-align:${cell.align}"` : ''}>${this.parser.parseInline(cell.tokens)}</th>`
  let body = ''
  for (const row of token.rows) {
    body += '<tr>' + row.map((cell) => `<td${cell.align ? ` style="text-align:${cell.align}"` : ''}>${this.parser.parseInline(cell.tokens)}</td>`).join('') + '</tr>'
  }
  return `<table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table>`
}

const LOGO = readFileSync(join(root, 'assets', 'blood.svg'), 'utf8').replace('<svg ', '<svg class="wordmark" aria-label="Blood" ')

function sidebar(current) {
  return NAV.map(({ section, pages: slugs, ref }) => {
    const items = slugs.map((slug) => {
      const p = pages.find((x) => x.slug === slug)
      if (!p) return ''
      return `<li><a href="${slug}.html"${slug === current ? ' aria-current="page"' : ''}>${esc(p.title)}</a></li>`
    }).join('')
    if (ref) {
      const open = slugs.includes(current)
      return `<details class="nav-group nav-ref"${open ? ' open' : ''}><summary class="nav-title">${esc(section)}</summary><ul>${items}</ul></details>`
    }
    return `<div class="nav-group"><div class="nav-title">${esc(section)}</div><ul>${items}</ul></div>`
  }).join('')
}

function shell({ title, description, body, current, bodyClass = '' }) {
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="generator" content="Unofficial Blood docs, not affiliated with the Blood language project">
<meta name="description" content="${esc(description)}">
<link rel="icon" href="assets/favicon.svg">
<link rel="preload" href="assets/fonts/openmono-kinky-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/site.css">
<link rel="alternate" type="text/plain" href="llms.txt" title="llms.txt">${current ? `\n<link rel="alternate" type="text/markdown" href="${current}.md">` : ''}
<script>try{const t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<header class="topbar">
  <button class="menu-btn" type="button" aria-label="Open navigation" aria-expanded="false"><span></span><span></span><span></span></button>
  <a class="brand" href="index.html" aria-label="Blood docs home">${LOGO}<span class="brand-docs">docs</span></a>
  <span class="unofficial" title="Not affiliated with the Blood language project">unofficial</span>
  <button class="search-btn" type="button" aria-label="Search the docs"><svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13l4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Search</span><kbd>/</kbd></button>
  <nav class="top-links" aria-label="External">
    <a class="version" href="releases.html" title="Release notes for this version">v${VERSION}</a>
    <a href="playground.html">Playground</a>
    <a href="benchmarks.html">Benchmarks</a>
    <a href="llms.txt" title="These docs as Markdown for AI agents">llms.txt</a>
    <a href="https://blood-lang.org" target="_blank" rel="noopener">blood-lang.org</a>
    <a href="https://github.com/anomalyco/blood" target="_blank" rel="noopener">GitHub</a>
    <button class="theme-btn" type="button" aria-label="Switch light or dark theme"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g></svg></button>
  </nav>
</header>
<div class="layout">
  <aside class="sidebar" aria-label="Docs"><nav>${sidebar(current)}</nav></aside>
  ${body}
</div>
<footer class="site-note"><b>Unofficial.</b> These docs are a community project. They are not affiliated with, endorsed by or maintained by the Blood language project or Anomaly. For the official site, see <a href="https://blood-lang.org" target="_blank" rel="noopener">blood-lang.org</a> and <a href="https://github.com/anomalyco/blood" target="_blank" rel="noopener">github.com/anomalyco/blood</a>.</footer>
<div class="search" hidden>
  <div class="search-panel" role="dialog" aria-modal="true" aria-label="Search">
    <input type="search" placeholder="Search: effects, race, linear, @derive…" autocomplete="off" spellcheck="false">
    <ol class="search-results"></ol>
    <div class="search-hint"><kbd>↑</kbd><kbd>↓</kbd> move <kbd>↵</kbd> open <kbd>esc</kbd> close</div>
  </div>
</div>
<script src="assets/site.js" defer></script>
</body>
</html>
`
}

rmSync(dist, { recursive: true, force: true })
mkdirSync(dist, { recursive: true })
cpSync(join(root, 'assets'), join(dist, 'assets'), { recursive: true })

const index = []
const bench = JSON.parse(readFileSync(join(root, 'data', 'benchmarks.json'), 'utf8'))
pages.forEach((page, i) => {
  if (page.custom) {
    const body = readFileSync(join(root, 'pages', `${page.slug}.html`), 'utf8') +
      (page.script ? `<script src="assets/${page.script}" defer></script>` : `<script type="application/json" id="bench-data">${JSON.stringify(bench).replace(/</g, '\\u003c')}</script><script src="assets/bench.js" defer></script>`)
    writeFileSync(join(dist, `${page.slug}.html`), shell({ title: `${page.title} · Blood docs`, description: page.description, body, current: page.slug, bodyClass: 'home' }))
    index.push({ t: page.title, s: page.section, u: `${page.slug}.html`, x: page.description })
    return
  }
  const { html, toc } = render(page)
  const prev = pages[i - 1]
  const next = pages[i + 1]
  const tocHtml = toc.length > 1
    ? `<nav class="toc" aria-label="On this page"><div class="toc-title">On this page</div><ul>${toc.map((t) => `<li class="d${t.depth}"><a href="#${t.id}">${t.html.replace(/<a[^>]*>|<\/a>/g, '')}</a></li>`).join('')}</ul></nav>`
    : '<nav class="toc"></nav>'
  const body = `<main id="main" class="content">
    <article>
      <div class="page-head">
        <div class="eyebrow">${esc(page.section)}</div>
        <div class="agent-actions" data-md="${page.slug}.md" data-title="${esc(page.title)}">
          <button type="button" class="act" data-act="copy-md" title="Copy this page as Markdown for an AI agent">Copy for agent</button>
          <button type="button" class="act" data-act="copy-prompt" title="Copy a prompt that points an agent at this page">Copy prompt</button>
          <a class="act" href="${page.slug}.md" title="This page as plain Markdown">.md</a>
        </div>
      </div>
      <h1>${esc(page.title)}</h1>
      ${page.description ? `<p class="lede">${esc(page.description)}</p>` : ''}
      ${html}
    </article>
    <nav class="pager" aria-label="Next and previous">
      ${prev ? `<a class="prev" href="${prev.slug}.html"><span>Previous</span>${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a class="next" href="${next.slug}.html"><span>Next</span>${esc(next.title)}</a>` : '<span></span>'}
    </nav>
    <footer class="foot">Every <span class="badge ok">tested</span> block on this page was compiled and its tests run with blood ${VERSION}. <a href="https://github.com/anomalyco/blood/tree/main/docs/guide" target="_blank" rel="noopener">Upstream guides</a></footer>
  </main>
  ${tocHtml}`
  writeFileSync(join(dist, `${page.slug}.html`), shell({ title: `${page.title} · Blood docs`, description: page.description, body, current: page.slug }))

  // Search index: one entry per page and per heading, with nearby text.
  const plain = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim()
  const sections = html.split(/(?=<h[23] id=)/)
  index.push({ t: page.title, s: page.section, u: `${page.slug}.html`, x: plain(page.description + ' ' + sections[0]).slice(0, 400) })
  for (const sec of sections.slice(1)) {
    const id = sec.match(/id="([^"]+)"/)[1]
    const h = plain(sec.match(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/)[1]).replace(/^#/, '')
    index.push({ t: h, s: page.title, u: `${page.slug}.html#${id}`, x: plain(sec.replace(/<h[23][\s\S]*?<\/h[23]>/, '')).slice(0, 400) })
  }
})
if (stdRef) for (const [name, url] of stdRef.items) index.push({ t: name, s: 'Std reference', u: url, x: '' })
writeFileSync(join(dist, 'assets', 'search.json'), JSON.stringify(index))

// Markdown for agents: one file per page, an llms.txt index and everything in llms-full.txt.
function toMarkdown(page) {
  const body = page.body
    .replace(/^```([^\n]*)\n([\s\S]*?)^```[ \t]*$/gm, (_, info, code) => {
      const i = parseInfo(info)
      const head = i.mode === 'refused' ? `The checker refuses this program with \`${i.refused}\`:\n\n` : ''
      const title = i.title ? `${i.title}:\n\n` : ''
      return `${title}${head}\`\`\`${i.lang}\n${visible(code)}\`\`\``
    })
    .replace(/\]\(([a-z0-9_-]+)(#[^)]*)?\)/g, (m, slug, hash) => (known.has(slug) ? `](${slug}.md${hash || ''})` : m))
    .replace(/<span class="badge ok">tested<\/span>/g, '"tested"')
    .replace(/<span class="badge refused">refused<\/span>/g, '"refused"')
    .replace(/^> \[!(\w+)\]\n/gm, (_, k) => `> **${{ NOTE: 'Note', TIP: 'Tip', WARNING: 'Careful', RUST: 'Coming from Rust', COMING: 'Not built yet' }[k] || k}:**\n`)
  return `# ${page.title}\n\n> ${page.description}\n\n_Unofficial. This site is a community project and is not affiliated with, endorsed by or maintained by the Blood language project or Anomaly. For the official site, see blood-lang.org._\n\n${body.trim()}\n`
}
function benchMarkdown(page) {
  const t = (x) => (x >= 10 ? x.toFixed(0) : x.toFixed(2))
  const f = (v) => (v < 1000 ? `${v.toFixed(v < 10 ? 2 : 1)} ms` : `${(v / 1000).toFixed(2)} s`)
  let md = `# ${page.title}\n\n> ${page.description}\n\n_Unofficial. This site is a community project and is not affiliated with, endorsed by or maintained by the Blood language project or Anomaly. For the official site, see blood-lang.org._\n\nSources: ${bench.sources.site} and the receipts in ${bench.sources.receipts} (Blood ${bench.tabs.version}; WebAssembly size from Blood ${bench.tabs.size.version}). Ratios are rival time divided by Blood time; above 1 means Blood is faster. Ties are inside the measurement noise.\n\n## Headlines\n\n`
  for (const h of bench.headlines) {
    const r = bench.tabs[h.id].rows[h.headline]
    md += `- ${t(r.rival / r.blood)}× ${h.text}\n`
  }
  for (const h of bench.headlines) {
    const size = h.id === 'size'
    md += `\n## ${h.tab}\n\n| ${h.rows} | Blood | ${h.rival} | Ratio |\n|---|---|---|---|\n`
    for (const r of bench.tabs[h.id].rows) md += `| ${r.label} | ${size ? Math.round(r.blood / 1000) + ' kB' : f(r.blood)} | ${size ? Math.round(r.rival / 1000) + ' kB' : f(r.rival)} | ${r.tie ? 'tie' : t(r.rival / r.blood) + '×'} |\n`
  }
  md += `\n## Edit, then check (1.045M-line workspace, provisional)\n\n| Workflow | Blood | Cargo | Ratio |\n|---|---|---|---|\n`
  for (const c of bench.compile) md += `| ${c.label} | ${f(c.blood)} | ${f(c.rival)} (${c.rivalName}) | ${t(c.rival / c.blood)}× |\n`
  md += `\n## Every measured workload\n\n| Suite | Workload | Blood | Rival | Ratio | Verdict |\n|---|---|---|---|---|---|\n`
  for (const r of bench.rows) md += `| ${r.suite} | ${r.workload.replace(/\|/g, '/')} | ${r.blood} | ${r.rival} | ${r.rel}× | ${r.verdict} |\n`
  md += `\nMethod: identical output is verified before timing; both sides target x86-64-v3 without AVX-512; bbench interleaves runs (ABBA, at least 10) on a quiet machine and records instruction counts. The 0.0.17 receipts ran on a shared 8-vCPU VM and are tagged exploratory.\n`
  return md
}
const full = []
for (const page of pages) {
  const md = page.slug === 'playground'
    ? `# ${page.title}\n\n> ${page.description}\n\nThe playground page sends a program to the docs server, which compiles it with \`blood build --target wasm32-wasip1\` in a package with \`caps: [.Stdio]\` and no C symbols. The browser runs the module in a worker. To run Blood yourself, install it: see [Install](install.md).\n`
    : page.custom ? benchMarkdown(page) : toMarkdown(page)
  writeFileSync(join(dist, `${page.slug}.md`), md)
  if (!page.ref) full.push(md.replace(/^# /, `<!-- ${page.slug}.md -->\n# `))
}
const llms = [
  '# Blood',
  '',
  '> Unofficial community documentation for the Blood programming language. Not affiliated with, endorsed by or maintained by the Blood language project or Anomaly. The official site is https://blood-lang.org and the official repository is https://github.com/anomalyco/blood.',
  '',
  '> Blood is a systems programming language that compiles to native code and WebAssembly. It has typed effects (functions list the services they use in `needs` and the errors they raise in `fails`; tests swap services with `provide`), ownership checked at compile time without lifetime annotations, linear types, refinement types, structured concurrency and built-in property testing. Early pre-alpha: syntax changes between releases.',
  '',
  `These docs match blood ${VERSION}. Every Blood code block was compiled, and its tests run, when the docs were built. Install with \`curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh\`. After installing, \`blood guide\`, \`blood guide std\` and \`blood show --sig NAME\` give exact, offline answers for the installed version. The agent skill is https://github.com/anomalyco/blood/blob/main/skills/blood/SKILL.md.`,
  '',
  'Rules that trip up newcomers: no imports (use full dotted paths like `std.sys.Fs`); `let` is always reassignable and bare integer literals need a type from context (`let n: u64 = 3`); variants are written `.Some(x)`, never bare `Some(x)`; parameters are read borrows unless `mut` or `move`, and call sites repeat `mut`/`move`; closures are written `{ x => ... }` and cannot be stored in variables; no `as` casts (`x.to_u64()`); no `+` on strings (`"$a${b}"` or `push`); return type comes before `needs` and `fails`.',
  '',
  ...NAV.flatMap(({ section, pages: slugs }) => [
    `## ${section}`,
    '',
    ...slugs.map((slug) => pages.find((p) => p.slug === slug)).filter(Boolean).map((p) => `- [${p.title}](${p.slug}.md): ${p.description}`),
    '',
  ]),
  '## Optional',
  '',
  '- [llms-full.txt](llms-full.txt): every page above in one file',
  '- [Blood repository](https://github.com/anomalyco/blood): compiler, standard library, packages and examples',
  '',
].join('\n')
writeFileSync(join(dist, 'llms.txt'), llms)
writeFileSync(join(dist, 'llms-full.txt'), `${llms}\n\n${full.join('\n\n---\n\n')}`)

// Home page.
const home = (readFileSync(join(root, 'home.html'), 'utf8')
  + `<script type="application/json" id="bench-data">${JSON.stringify(bench).replace(/</g, '\\u003c')}</script><script src="assets/fast.js" defer></script><script src="assets/demos.js" defer></script>`)
  .replace(/<!--blood:([\s\S]*?)-->/g, (_, code) => highlight(code.replace(/^\n|\n$/g, ''), 'blood'))
  .replace('{{LOGO}}', LOGO)
writeFileSync(join(dist, 'index.html'), shell({ title: 'Blood docs', description: 'Documentation for Blood, a fast systems language with typed effects, ownership without lifetimes and built-in verification.', body: home, current: '', bodyClass: 'home' }))

console.log(`built ${pages.length} pages and the home page into dist/`)
