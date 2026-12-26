// The book: lays the chapters into fixed-size pages, then shows them as spreads you turn.
(() => {
  "use strict"
  const $ = (s, r = document) => r.querySelector(s)
  const el = (tag, cls, html) => {
    const e = document.createElement(tag)
    if (cls) e.className = cls
    if (html != null) e.innerHTML = html
    return e
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
  const PAGE_W = 520, PAGE_H = 760
  const roman = (n) => [["m", 1000], ["cm", 900], ["d", 500], ["cd", 400], ["c", 100], ["xc", 90], ["l", 50], ["xl", 40], ["x", 10], ["ix", 9], ["v", 5], ["iv", 4], ["i", 1]].reduce((s, [r, v]) => { while (n >= v) { s += r; n -= v } return s }, "")
  const ORDINALS = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth", "Eleventh", "Twelfth", "Thirteenth", "Fourteenth", "Fifteenth", "Sixteenth", "Seventeenth", "Eighteenth"]
  const BLANKS = ["This page intentionally left blank.", "This page intentionally left blank.", "This page intentionally left blank.<br><span>It was not blank when we found it.</span>", "This page intentionally left blank.", "This page intentionally left blank.<br><span>Do not read the next page aloud.</span>"]

  // A small seeded random, so every page keeps the same stains on every visit.
  const rand = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)

  // ---------- pages ----------

  /** A page shell. `kind` styles it; `body` gets the content. */
  function makePage(kind, info = {}) {
    const p = el("div", `page ${kind}`)
    p.innerHTML = `<div class="paper"></div><div class="pg-inner"><div class="rh"></div><div class="pg-body"></div><div class="folio"></div></div>`
    p.info = info
    return p
  }

  // The measuring page: invisible, same size and styles as a real page.
  const measure = makePage("text recto")
  measure.classList.add("measure")
  document.body.appendChild(measure)
  const mBody = $(".pg-body", measure)
  const fits = () => mBody.scrollHeight <= mBody.clientHeight + 0.5

  const isHeading = (n) => n.nodeType === 1 && /^H[1-6]$/.test(n.tagName)

  function splitKind(n) {
    if (n.nodeType !== 1) return null
    const t = n.tagName
    if (t === "PRE") return "lines"
    if (t === "TABLE") return "rows"
    if (t === "P" || t === "TD" || t === "TH") return "inline"
    if (t === "LI") return [...n.children].some((c) => /^(P|UL|OL|FIGURE|PRE|TABLE|BLOCKQUOTE|ASIDE|DIV)$/.test(c.tagName)) ? "block" : "inline"
    if (/^(UL|OL|BLOCKQUOTE|ASIDE|DIV|FIGURE|SECTION)$/.test(t)) return "block"
    return null
  }

  function inlineTokens(n) {
    const toks = []
    for (const c of n.childNodes) {
      if (c.nodeType === 3) for (const w of c.data.match(/\s*\S+\s*|\s+/g) || []) toks.push(document.createTextNode(w))
      else toks.push(c)
    }
    return toks
  }

  /**
   * Puts `node` into `box`, which is inside the measuring page. Returns null when it all fit,
   * or what is left over for the next page (the node itself when none of it fit).
   * `force` places at least something, for content taller than a whole page.
   */
  function place(box, node, force) {
    box.appendChild(node)
    if (fits()) return null
    box.removeChild(node)
    const kind = splitKind(node)
    if (!kind) {
      if (force) { box.appendChild(node); return null }
      return node
    }
    if (kind === "inline") {
      const toks = inlineTokens(node)
      const shell = node.cloneNode(false)
      box.appendChild(shell)
      let lo = force ? 1 : 0, hi = toks.length - 1
      const fill = (k) => shell.replaceChildren(...toks.slice(0, k).map((t) => t.cloneNode(true)))
      // Largest k that fits.
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1
        fill(mid)
        if (fits()) lo = mid
        else hi = mid - 1
      }
      // Leave at least two words for the next page, and don't strand a lone line here.
      let k = Math.min(lo, toks.length - 2)
      if (force) k = Math.max(k, 1)
      if (k < 3 && !force) { box.removeChild(shell); return node }
      if (k >= toks.length) { box.replaceChild(node, shell); return null }
      fill(k)
      shell.classList.add("split-head")
      const tail = node.cloneNode(false)
      tail.removeAttribute("id")
      tail.classList.add("cont")
      const rest = toks.slice(k)
      if (rest[0] && rest[0].nodeType === 3) rest[0] = document.createTextNode(rest[0].data.replace(/^\s+/, ""))
      tail.append(...rest)
      return tail
    }
    let shell, target, pieces
    if (kind === "lines") {
      const code = node.firstElementChild
      shell = node.cloneNode(false)
      target = code.cloneNode(false)
      shell.appendChild(target)
      pieces = [...code.children]
      box.appendChild(shell)
      let lo = 0, hi = pieces.length - 1
      const fill = (k) => target.replaceChildren(...pieces.slice(0, k).map((t) => t.cloneNode(true)))
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1
        fill(mid)
        if (fits()) lo = mid
        else hi = mid - 1
      }
      let k = Math.min(lo, pieces.length - 2)
      if (k < 3 && !force) { box.removeChild(shell); return node }
      if (k < 1) k = 1
      if (k >= pieces.length) { box.replaceChild(node, shell); return null }
      fill(k)
      const tail = node.cloneNode(false)
      const tcode = code.cloneNode(false)
      tcode.append(...pieces.slice(k).map((t) => t.cloneNode(true)))
      tail.appendChild(tcode)
      return tail
    }
    if (kind === "rows") {
      shell = node.cloneNode(false)
      const head = node.tHead
      if (head) shell.appendChild(head.cloneNode(true))
      target = el("tbody")
      shell.appendChild(target)
      pieces = [...node.querySelectorAll(":scope > tbody > tr")]
    } else {
      shell = node.cloneNode(false)
      target = shell
      pieces = [...node.childNodes].filter((c) => c.nodeType === 1 || c.data.trim())
    }
    pieces = pieces.map((p) => p.cloneNode(true))
    box.appendChild(shell)
    let i = 0, rem = null
    for (; i < pieces.length; i++) {
      // A caption never sits alone at the foot of a page.
      if (pieces[i].tagName === "FIGCAPTION") {
        target.appendChild(pieces[i])
        continue
      }
      rem = place(target, pieces[i], force && i === 0)
      if (rem) break
    }
    if (!rem) return null
    const placed = [...target.children].filter((c) => c.tagName !== "THEAD" && c.tagName !== "FIGCAPTION")
    const nothing = placed.length === 0 || (kind === "rows" && target.children.length === 0)
    if (nothing || (kind !== "rows" && placed.length === 1 && isHeading(placed[0]))) {
      box.removeChild(shell)
      if (force) { box.appendChild(node); return null }
      return node
    }
    // Keep a heading with what follows it.
    const last = target.lastElementChild
    const carry = []
    if (last && isHeading(last) && rem === pieces[i]) { target.removeChild(last); carry.push(last) }
    const tail = node.cloneNode(false)
    tail.removeAttribute("id")
    if (kind === "rows") {
      if (node.tHead) tail.appendChild(node.tHead.cloneNode(true))
      const tb = el("tbody")
      tb.append(rem, ...pieces.slice(i + 1))
      tail.appendChild(tb)
    } else {
      if (rem !== pieces[i] && rem.nodeType === 1) rem.classList.add("cont")
      tail.append(...carry, rem, ...pieces.slice(i + 1))
      if (node.tagName === "OL") tail.start = (node.start || 1) + i
    }
    tail.classList.add("cont")
    return tail
  }

  /** Lays `nodes` into as many page bodies as they need. `opener` goes at the top of the first. */
  function flow(nodes, opener, cls = "") {
    const clsFor = typeof cls === "function" ? cls : () => cls
    const bodies = []
    measure.className = `page text recto measure ${clsFor(0)}`
    mBody.replaceChildren()
    if (opener) mBody.appendChild(opener)
    const commit = () => {
      bodies.push([...mBody.childNodes])
      mBody.replaceChildren()
      measure.className = `page text recto measure ${clsFor(bodies.length)}`
    }
    const queue = [...nodes]
    while (queue.length) {
      const node = queue.shift()
      const empty = mBody.childNodes.length === 0
      const rem = place(mBody, node, empty)
      if (!rem) continue
      queue.unshift(rem)
      if (rem === node) {
        // Nothing of it fit: take a trailing heading along to the next page.
        const tail = mBody.lastElementChild
        if (tail && isHeading(tail) && mBody.children.length > 1) {
          mBody.removeChild(tail)
          queue.unshift(tail)
        }
      }
      commit()
    }
    if (mBody.childNodes.length) commit()
    return bodies
  }

  // ---------- assembling the book ----------

  const book = { pages: [], anchors: new Map(), chapters: [] }

  function ornament() {
    return `<div class="orn" aria-hidden="true"><svg viewBox="0 0 120 16"><path d="M2 8 H48 M72 8 H118" stroke="currentColor" stroke-width=".8"/><path d="M60 1 C56 5 52 7 50 8 C52 9 56 11 60 15 C64 11 68 9 70 8 C68 7 64 5 60 1Z" fill="currentColor"/></svg></div>`
  }

  function drips(seed, longest = 120) {
    const r = rand(seed)
    let d = ""
    let x = 6 + r() * 30
    while (x < 512) {
      const w = 5 + r() * 10
      const len = r() < 0.35 ? 30 + r() * (longest - 30) : 4 + r() * 22
      d += `M${x} 0 L${x} ${len - w / 2} C${x} ${len + w * 0.6} ${x + w} ${len + w * 0.6} ${x + w} ${len - w / 2} L${x + w} 0Z `
      x += w + 18 + r() * 70
    }
    return `<svg class="drips" viewBox="0 0 520 170" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H520 V5 C400 9 300 3 200 7 C120 10 60 4 0 8Z ${d}"/></svg>`
  }

  function stains(page, seed) {
    const r = rand(seed)
    const spots = []
    const n = Math.floor(r() * 3)
    for (let i = 0; i < n; i++) spots.push(`radial-gradient(circle at ${(r() * 100).toFixed(0)}% ${(r() * 100).toFixed(0)}%, rgba(120,80,30,${(0.05 + r() * 0.06).toFixed(3)}) 0, rgba(120,80,30,0) ${(10 + r() * 50).toFixed(0)}px)`)
    if (spots.length) $(".paper", page).style.setProperty("--fox", spots.join(","))
    if (r() < 0.07) {
      const m = el("div", r() < 0.5 ? "smear print" : "smear spatter")
      m.style.cssText = `${r() < 0.5 ? "left" : "right"}:${(4 + r() * 10).toFixed(0)}px;${r() < 0.5 ? "top" : "bottom"}:${(8 + r() * 40).toFixed(0)}px;transform:rotate(${(r() * 360).toFixed(0)}deg)`
      page.appendChild(m)
    }
  }

  function nodesOf(html) {
    const t = document.createElement("template")
    t.innerHTML = html
    return [...t.content.childNodes].filter((n) => n.nodeType === 1 || n.data.trim())
  }

  function build(data) {
    const P = book.pages
    const add = (p) => { P.push(p); return p }
    const blank = (seed) => {
      const p = add(makePage("blank"))
      $(".pg-body", p).innerHTML = `<p class="blank-note">${BLANKS[seed % BLANKS.length]}</p>`
      return p
    }
    const toRecto = (seed) => { if (P.length % 2 === 1) blank(seed) }

    // Front matter.
    const cover = add(makePage("cover"))
    $(".pg-inner", cover).innerHTML = `
      ${drips(7, 78)}
      <div class="cover-top">An Unofficial Companion</div>
      <h1 class="cover-title">Blood</h1>
      <div class="cover-sub">A Novel Account of the Blood Programming Language</div>
      <div class="cameo"><div class="hemo" data-hemo title="Hemo-chan, Blood's mascot. She has noticed you."></div></div>
      <div class="cover-cap">featuring Hemo-chan, who is watching</div>
      <button type="button" class="cover-hint">Open the book</button>
      <div class="cover-foot">Unofficial. Not affiliated with the Blood language project.</div>`
    add(makePage("endpaper"))
    const title = add(makePage("titlepage"))
    $(".pg-body", title).innerHTML = `
      <div class="tp-kicker">The Unofficial Companion to</div>
      <h1 class="tp-title">Blood</h1>
      <div class="tp-sub">being a full account of its effects, its ownership,<br>and other things that bind</div>
      ${ornament()}
      <div class="tp-ver">${data.version ? `Set against blood ${data.version}` : ""}</div>
      <div class="tp-pub">Printed for the curious · ${data.built.slice(0, 4)}</div>`
    const colo = add(makePage("colophon"))
    $(".pg-body", colo).innerHTML = `
      <p class="notice"><strong>Unofficial.</strong> This book is a community project. It is not affiliated with, endorsed by or maintained by the Blood language project or Anomaly. For the official site, see <a class="out" href="https://blood-lang.org" target="_blank" rel="noopener">blood-lang.org</a> and <a class="out" href="https://github.com/anomalyco/blood" target="_blank" rel="noopener">github.com/anomalyco/blood</a>.</p>
      <p>The text is the unofficial Blood docs site, <a class="out" href="${data.docs}" target="_blank" rel="noopener">${data.docs.replace("https://", "")}</a>, bound as a book.${data.version ? ` Its examples were compiled and tested with blood ${data.version}.` : ""} Blood is pre-alpha and changes fast; where this book and the compiler disagree, believe the compiler.</p>
      <p>Some things don't survive the trip onto paper. The playground, the animated benchmarks and the generated reference of every std item live on the docs site.</p>
      <p class="howto"><strong>Reading this book.</strong> Click a page to turn it, or take it by the edge and drag. The arrow keys and swipes work too, and <kbd>+</kbd> and <kbd>−</kbd> zoom. The tabs on the edge of the book open each part, and <kbd>M</kbd> opens the contents.</p>
      <p class="howto"><strong>Marking it.</strong> The ribbon in the top corner of a page bookmarks it, and you can write a note on the bookmark. Select any text to underline it or write a note beside it. <kbd>/</kbd> searches every page. Your marks stay in this browser.</p>
      <p class="small">Blood and Hemo-chan are © their authors, MIT licensed; Hemo-chan is drawn live by her own rig from the Blood site. The docs text is MIT licensed. Set in EB Garamond, IM Fell English, Courier Prime and Caveat.</p>`

    // Contents, laid out with placeholder numbers so we know how many pages it takes.
    const tocNodes = [el("h2", "toc-title", "Contents")]
    data.parts.forEach((part, pi) => {
      tocNodes.push(el("div", "toc-part", `<a data-go="part-${pi}">Part the ${ORDINALS[pi] || pi + 1} · ${part.title}</a><span class="toc-sec">${part.section}</span>`))
      for (const ch of part.chapters) tocNodes.push(el("div", "toc-ch", `<a data-go="${ch.slug}"><span class="toc-no">${ch.no}</span><span class="toc-name">${ch.title}</span><span class="dots"></span><span class="toc-pg" data-pg="${ch.slug}">000</span></a>`))
    })
    tocNodes.push(el("div", "toc-part", `<a data-go="index">Index</a>`))
    const tocBodies = flow(tocNodes, null, "toc")
    const tocStart = P.length
    tocBodies.forEach((b) => {
      const p = add(makePage("text toc"))
      $(".pg-body", p).append(...b)
    })
    book.tocPage = tocStart
    toRecto(1)
    const bodyStart = P.length

    // The parts and chapters.
    data.parts.forEach((part, pi) => {
      toRecto(pi)
      const pp = add(makePage("part", { part: pi }))
      book.anchors.set(`part-${pi}`, P.length - 1)
      $(".pg-body", pp).innerHTML = `
        <div class="part-no">Part the ${ORDINALS[pi] || pi + 1}</div>
        <h2 class="part-title">${part.title}</h2>
        ${ornament()}
        <p class="part-epi">${part.epigraph}</p>
        <div class="part-sec">${part.section}</div>`
      blank(pi + 2).classList.add("after-part")
      for (const ch of part.chapters) {
        const opener = el("header", "ch-head", `<div class="ch-no">Chapter ${ch.no}</div><h1 class="ch-title">${ch.title}</h1>${ch.description ? `<p class="ch-desc">${ch.description}</p>` : ""}${ornament()}`)
        const nodes = nodesOf(ch.html)
        const firstP = nodes.find((n) => n.tagName === "P")
        if (firstP && nodes.indexOf(firstP) < 2) firstP.classList.add("first")
        const bodies = flow(nodes, opener)
        book.chapters.push({ slug: ch.slug, title: ch.title, no: ch.no, part: pi, start: P.length })
        bodies.forEach((b, k) => {
          const p = add(makePage(k === 0 ? "text ch-start" : "text", { chapter: book.chapters.length - 1 }))
          if (k === 0) p.prepend(el("div", "drip-wrap", drips(ch.slug.length * 131 + pi)))
          $(".pg-body", p).append(...b)
        })
      }
    })
    const bodyEnd = P.length

    // Where every id landed.
    for (let i = bodyStart; i < bodyEnd; i++) for (const e of P[i].querySelectorAll("[id]")) if (!book.anchors.has(e.id)) book.anchors.set(e.id, i)
    for (const ch of book.chapters) book.anchors.set(ch.slug, ch.start)

    // Index: two columns per page, page numbers from where each term first shows in a chapter.
    const pageNo = (i) => i - bodyStart + 1
    const ixNodes = []
    let letter = ""
    for (const t of data.index) {
      const pages = [...new Set(t.refs.map((r) => book.anchors.get(r)).filter((x) => x != null))].sort((a, b) => a - b)
      if (!pages.length) continue
      const L = t.term.replace(/^[@.]/, "")[0].toUpperCase()
      if (L !== letter) { letter = L; ixNodes.push(el("h3", "ix-letter", /[A-Z]/.test(L) ? L : "#")) }
      const e = el("div", "ix-e")
      e.innerHTML = `<code></code> <span class="ix-p">${pages.map((p) => `<a data-page="${p}">${pageNo(p)}</a>`).join(", ")}</span>`
      e.firstChild.textContent = t.term
      ixNodes.push(e)
    }
    toRecto(3)
    const ixStart = P.length
    book.anchors.set("index", ixStart)
    // The first two columns sit under the "Index" title, so they are shorter.
    const cols = flow(ixNodes, null, (k) => (k < 2 ? "ixcol ixfirst" : "ixcol"))
    for (let c = 0; c < cols.length; c += 2) {
      const p = add(makePage("text ixpage"))
      const body = $(".pg-body", p)
      if (c === 0) body.appendChild(el("h2", "ix-title", "Index"))
      const a = el("div", "ix-col"), b = el("div", "ix-col")
      a.append(...cols[c])
      if (cols[c + 1]) b.append(...cols[c + 1])
      body.append(el("div", "ix-cols"))
      body.lastChild.append(a, b)
    }
    toRecto(4)
    const end = add(makePage("theend"))
    $(".pg-body", end).innerHTML = `<div class="end-word">The End</div>${ornament()}<div class="end-hemo"><div class="hemo" data-hemo></div></div><p class="end-q">…or is it? Blood is pre-alpha, and the next release is already being written.</p>`
    add(makePage("endpaper"))
    if (P.length % 2 === 0) add(makePage("endpaper"))
    const back = add(makePage("backcover"))
    $(".pg-inner", back).innerHTML = `
      <p class="blurb">“Some languages hide what your code touches.<br>This one makes it <em>confess</em>.”</p>
      ${ornament()}
      <p class="back-copy">Effects declared in every signature. Ownership without a single lifetime. Tests that shrink each failure to its smallest form. Read it by candlelight, if you dare.</p>
      <div class="back-foot">Unofficial. Not affiliated with the Blood language project.</div>`

    // Finish each page: sides, running heads, folios, stains.
    P.forEach((p, i) => {
      p.classList.add(i % 2 === 0 ? "recto" : "verso")
      p.dataset.i = i
      const ch = p.info.chapter != null ? book.chapters[p.info.chapter] : null
      p.info.label = i >= bodyStart && i < bodyEnd ? String(pageNo(i)) : i >= tocStart && i < bodyStart ? roman(i - 1) : i >= bodyEnd && i < ixStart ? "" : i >= ixStart && p.classList.contains("ixpage") ? String(pageNo(i)) : ""
      if (p.classList.contains("text") && !p.classList.contains("ch-start") && !$(".toc-title, .ix-title", p)) {
        $(".rh", p).innerHTML = p.classList.contains("toc") ? "Contents" : p.classList.contains("ixpage") ? "Index" : i % 2 ? "Blood" : ch ? ch.title : ""
      }
      if (p.info.label && !/cover|endpaper|part|blank/.test(p.className)) $(".folio", p).textContent = p.info.label
      if (ch) p.info.title = `Chapter ${ch.no} · ${ch.title}`
      else if (p.classList.contains("part")) p.info.title = `Part the ${ORDINALS[p.info.part]} · ${data.parts[p.info.part].title}`
      else if (i >= tocStart && i < bodyStart) p.info.title = "Contents"
      else if (i >= ixStart && i < ixStart + Math.ceil(cols.length / 2)) p.info.title = "Index"
      else p.info.title = i === 0 ? "Cover" : i === P.length - 1 ? "Back cover" : ""
      if (!/cover|endpaper/.test(p.className)) stains(p, i * 7919 + 13)
      // A ribbon in the top outer corner bookmarks the page.
      if (/text|part|titlepage|colophon|theend/.test(p.className)) p.appendChild(el("button", "bm", `<span class="bm-tail"></span>`)).setAttribute("aria-label", "Bookmark this page")
    })
    // Carry chapter titles across part pages and blanks, for the status line.
    let lastTitle = ""
    P.forEach((p) => { if (p.info.title) lastTitle = p.info.title; else p.info.title = lastTitle })

    for (let i = tocStart; i < bodyStart; i++) for (const s of P[i].querySelectorAll("[data-pg]")) s.textContent = pageNo(book.anchors.get(s.dataset.pg))
    book.partStarts = data.parts.map((_, k) => book.anchors.get(`part-${k}`))
    book.partTitles = data.parts.map((p) => p.title)
    book.bodyStart = bodyStart
    book.ixStart = ixStart
    book.pageNo = pageNo

    // Search text, one entry per page.
    // Code lines and table cells are separate blocks, so give them spaces between.
    book.text = P.map((p) => {
      const b = ($(".pg-body", p) || p).cloneNode(true)
      for (const e of b.querySelectorAll(".ln, p, li, td, th, h1, h2, h3, h4, figcaption, .toc-ch, .ix-e")) e.append(" ")
      return b.textContent.replace(/\s+/g, " ").trim()
    })
  }

  // ---------- showing and turning ----------

  const stage = $("#stage"), bookEl = $("#book")
  const slotL = $("#slotL"), slotR = $("#slotR")
  let single = false, cur = 0, busy = false, pending = null

  // Zoom is a multiple of the size that fits the window; 1 means fit.
  const ZOOMS = [0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3]
  let zoom = 1
  try { zoom = ZOOMS.includes(+localStorage.getItem("blood-book:zoom:v1")) ? +localStorage.getItem("blood-book:zoom:v1") : 1 } catch {}
  function layout() {
    const vw = innerWidth, vh = innerHeight - $("#bar").offsetHeight - 16
    single = vw < 760 || vw / vh < 1.05
    document.body.classList.toggle("single", single)
    const w = single ? PAGE_W : PAGE_W * 2
    const fit = Math.min((vw - (single ? 16 : 150)) / w, (vh - 48) / PAGE_H, 1.6)
    const s = fit * zoom
    // The candle only stands on the desk when there's room beside the book.
    document.body.classList.toggle("candlelit", !single && zoom <= 1 && (vw - w * s) / 2 > 190)
    document.body.classList.toggle("zoomed", zoom > 1)
    // Keep the point at the middle of the window where it was.
    const cx = (stage.scrollLeft + stage.clientWidth / 2) / Math.max(1, stage.scrollWidth)
    const cy = (stage.scrollTop + stage.clientHeight / 2) / Math.max(1, stage.scrollHeight)
    bookEl.style.setProperty("--s", s)
    stage.style.height = vh + "px"
    const room = $("#room")
    room.style.setProperty("--rw", Math.ceil((w + (single ? 90 : 180)) * s) + "px")
    room.style.setProperty("--rh", Math.ceil(PAGE_H * s + 48) + "px")
    stage.scrollLeft = cx * stage.scrollWidth - stage.clientWidth / 2
    stage.scrollTop = cy * stage.scrollHeight - stage.clientHeight / 2
    $("#z-fit").textContent = Math.round(zoom * 100) + "%"
    $("#z-out").disabled = zoom <= ZOOMS[0]
    $("#z-in").disabled = zoom >= ZOOMS[ZOOMS.length - 1]
    if (!busy) show(cur)
  }
  function setZoom(z) {
    z = Math.max(ZOOMS[0], Math.min(ZOOMS[ZOOMS.length - 1], z))
    if (z === zoom) return
    // The book scales from the middle of the window without its slow turn-the-page transition.
    bookEl.style.transition = "none"
    zoom = z
    layout()
    void bookEl.offsetWidth
    bookEl.style.transition = ""
    try { localStorage.setItem("blood-book:zoom:v1", String(z)) } catch {}
  }
  const zoomStep = (d) => setZoom(ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, ZOOMS.indexOf(zoom) + d))])

  const spreadOf = (i) => (single ? i : Math.floor((i + 1) / 2))
  const leftOf = (i) => { const s = Math.floor((i + 1) / 2); return 2 * s - 1 }
  const pageAt = (i) => (i >= 0 && i < book.pages.length ? book.pages[i] : null)
  const put = (slot, p) => { slot.replaceChildren(...(p ? [p] : [])) }

  function show(i) {
    cur = Math.max(0, Math.min(book.pages.length - 1, i))
    clearMarks()
    if (single) {
      put(slotL, null)
      put(slotR, pageAt(cur))
      bookEl.classList.toggle("closed", false)
      bookEl.classList.toggle("back", false)
    } else {
      const L = leftOf(cur)
      put(slotL, pageAt(L))
      put(slotR, pageAt(L + 1))
      bookEl.classList.toggle("closed", L < 0)
      bookEl.classList.toggle("back", L + 1 >= book.pages.length)
    }
    updateEdges()
    updateBar()
    onShow()
  }

  function updateEdges() {
    const n = book.pages.length
    const done = cur / (n - 1)
    bookEl.style.setProperty("--left-stack", (done * 14).toFixed(1) + "px")
    bookEl.style.setProperty("--right-stack", ((1 - done) * 14).toFixed(1) + "px")
  }

  /**
   * Starts turning toward `target` and returns a handle: `set(p)` poses the leaf at progress p
   * (0 = not turned, 1 = turned), `end(commit)` lands it or lays it back.
   */
  function startFlip(target) {
    const forward = target > cur
    clearMarks()
    const leaf = el("div", `leaf ${forward ? "fwd" : "bwd"}`)
    const front = el("div", "face front"), backF = el("div", "face backface")
    const gloss = el("div", "gloss")
    leaf.append(front, backF, gloss)
    const shadeL = el("div", "shade sl"), shadeR = el("div", "shade sr"), cast = el("div", "cast")
    if (single) {
      // One page at a time: the leaf swings off to the left, or back in from it.
      if (forward) { front.appendChild(pageAt(cur)); put(slotR, pageAt(target)) }
      else { front.appendChild(pageAt(target)); put(slotR, pageAt(cur)) }
      leaf.classList.add("on-right")
    } else {
      const L = leftOf(cur), TL = leftOf(target)
      if (forward) {
        front.appendChild(pageAt(L + 1) || el("div"))
        backF.appendChild(pageAt(TL) || el("div"))
        put(slotR, pageAt(TL + 1))
        leaf.classList.add("on-right")
      } else {
        front.appendChild(pageAt(L) || el("div"))
        backF.appendChild(pageAt(TL + 1) || el("div"))
        put(slotL, pageAt(TL))
        leaf.classList.add("on-left")
      }
      bookEl.classList.toggle("closed", false)
      bookEl.classList.toggle("back", false)
    }
    bookEl.append(leaf, shadeL, shadeR, cast)
    const set = (p) => {
      p = Math.max(0, Math.min(1, p))
      const lift = Math.sin(Math.PI * p)
      if (single) {
        const a = forward ? -100 * p : -100 * (1 - p)
        leaf.style.transform = `rotateY(${a}deg)`
        leaf.style.opacity = forward ? 1 - p * p : 1 - (1 - p) * (1 - p)
      } else {
        // A slight bow in the paper while it is in the air.
        leaf.style.transform = `rotateY(${(forward ? -180 : 180) * p}deg) skewY(${(forward ? -1 : 1) * 0.6 * lift}deg)`
      }
      gloss.style.opacity = lift * 0.9
      gloss.style.setProperty("--g", `${(forward ? 100 - p * 100 : p * 100).toFixed(1)}%`)
      shadeL.style.opacity = shadeR.style.opacity = lift
      cast.style.opacity = lift * 0.8
    }
    const end = (commit) => {
      leaf.remove(); shadeL.remove(); shadeR.remove(); cast.remove()
      show(commit ? target : cur)
      if (commit) history.replaceState(null, "", "#" + hashFor(target))
    }
    set(0)
    return { set, end, forward }
  }

  // Runs a flip from progress `from` to `to` with an ease, then lands it.
  function animateFlip(f, from, to, dur, done) {
    const t0 = performance.now()
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur)
      f.set(from + (to - from) * ease(t))
      if (t < 1) requestAnimationFrame(step)
      else done()
    }
    requestAnimationFrame(step)
  }

  function turn(target) {
    target = Math.max(0, Math.min(book.pages.length - 1, target))
    if (spreadOf(target) === spreadOf(cur)) { cur = target; updateBar(); return }
    if (busy) { pending = target; return }
    if (reduced) { show(target); history.replaceState(null, "", "#" + hashFor(target)); afterTurn && afterTurn(); afterTurn = null; saveSpot(); return }
    busy = true
    const far = Math.abs(target - cur) > 2
    const f = startFlip(target)
    if (far) riffle(f.forward)
    animateFlip(f, 0, 1, far ? 650 : 900, () => landed(f, true))
  }

  function landed(f, commit) {
    f.end(commit)
    busy = false
    if (commit) {
      // Zoomed in, a turn starts you at the top of the new pages.
      if (zoom > 1) stage.scrollTo({ top: 0, left: f.forward || single ? 0 : stage.scrollLeft, behavior: reduced ? "auto" : "smooth" })
      afterTurn && afterTurn(); afterTurn = null; saveSpot()
    }
    if (pending != null) { const p = pending; pending = null; turn(p) }
  }
  let afterTurn = null

  // A few pages flutter past when you jump far.
  function riffle(forward) {
    for (let k = 0; k < 3; k++) {
      const f = el("div", `leaf ghost ${forward ? "on-right" : "on-left"}`)
      f.appendChild(el("div", "face front", `<div class="page text"><div class="paper"></div></div>`))
      bookEl.appendChild(f)
      const a = f.animate(forward ? [{ transform: "rotateY(0deg)" }, { transform: "rotateY(-180deg)" }] : [{ transform: "rotateY(0deg)" }, { transform: "rotateY(180deg)" }], { duration: 420, delay: 60 + k * 70, easing: "ease-in-out", fill: "backwards" })
      a.onfinish = () => f.remove()
    }
  }

  const next = () => turn(single ? cur + 1 : leftOf(cur) + 2)
  const prev = () => turn(single ? cur - 1 : leftOf(cur) - 1)

  function hashFor(i) {
    for (const ch of book.chapters) if (ch.start === i) return ch.slug
    if (i === book.ixStart) return "index"
    if (i === book.tocPage) return "contents"
    return "p" + i
  }

  function go(id) {
    if (id === "contents") return turn(book.tocPage)
    if (/^p\d+$/.test(id)) return turn(+id.slice(1))
    let i = book.anchors.get(id)
    if (i == null && id.includes("--")) i = book.anchors.get(id.split("--")[0])
    if (i == null) return
    afterTurn = () => flash(id)
    turn(i)
    if (spreadOf(i) === spreadOf(cur)) { afterTurn(); afterTurn = null }
  }

  function flash(id) {
    const t = document.getElementById(id)
    if (!t || !bookEl.contains(t) || book.chapters.some((c) => c.slug === id)) return
    t.classList.remove("flash")
    void t.offsetWidth
    t.classList.add("flash")
  }

  // ---------- search ----------

  const sBox = $("#search"), sInput = $("#q"), sResults = $("#results")
  function openSearch() {
    sBox.hidden = false
    sInput.focus()
    sInput.select()
  }
  function closeSearch() { sBox.hidden = true }
  function runSearch() {
    const q = sInput.value.trim().toLowerCase()
    sResults.replaceChildren()
    if (q.length < 2) { sResults.innerHTML = `<p class="s-none">Type at least two letters. The book will look for every word.</p>`; return }
    const words = q.split(/\s+/)
    const hits = []
    book.text.forEach((t, i) => {
      const low = t.toLowerCase()
      if (!words.every((w) => low.includes(w))) return
      const at = low.indexOf(q) >= 0 ? low.indexOf(q) : low.indexOf(words[0])
      let score = low.split(words[0]).length - 1
      if (low.includes(q)) score += 5
      const pg = book.pages[i]
      if (pg.classList.contains("toc") || pg.classList.contains("ixpage")) score -= 20
      hits.push({ i, at, score })
    })
    if (!hits.length) { sResults.innerHTML = `<p class="s-none">Nothing. The pages are silent on “${q.replace(/</g, "&lt;")}”.</p>`; return }
    hits.sort((a, b) => b.score - a.score || a.i - b.i)
    const head = el("p", "s-count", `${hits.length} page${hits.length > 1 ? "s" : ""} speak of it`)
    sResults.appendChild(head)
    for (const h of hits.slice(0, 80)) {
      const t = book.text[h.i]
      const from = Math.max(0, h.at - 60)
      let snip = (from ? "…" : "") + t.slice(from, h.at + 110) + "…"
      const wre = new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "gi")
      let out = "", last = 0
      snip.replace(wre, (m, off) => { out += esc(snip.slice(last, off)) + `<mark>${esc(m)}</mark>`; last = off + m.length })
      snip = out + esc(snip.slice(last))
      const p = book.pages[h.i]
      const b = el("button", "s-hit", `<span class="s-where">${p.info.title || ""}<span class="s-pg">${p.info.label ? "p. " + p.info.label : ""}</span></span><span class="s-snip">${snip}</span>`)
      b.onclick = () => {
        closeSearch()
        afterTurn = () => markWords(h.i, words)
        if (spreadOf(h.i) === spreadOf(cur)) { cur = h.i; updateBar(); afterTurn(); afterTurn = null } else turn(h.i)
      }
      sResults.appendChild(b)
    }
  }
  let searchTimer = 0
  sInput.addEventListener("input", () => { clearTimeout(searchTimer); searchTimer = setTimeout(runSearch, 120) })
  sInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { const f = $(".s-hit", sResults); if (f) f.click() } })
  sBox.addEventListener("click", (e) => { if (e.target === sBox) closeSearch() })
  $("#s-close").onclick = closeSearch

  function markWords(i, words) {
    const body = $(".pg-body", book.pages[i])
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT)
    const nodes = []
    while (walker.nextNode()) nodes.push(walker.currentNode)
    const re = new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "gi")
    for (const n of nodes) {
      if (!re.test(n.data)) continue
      re.lastIndex = 0
      const frag = document.createDocumentFragment()
      let last = 0
      n.data.replace(re, (m, off) => {
        frag.append(n.data.slice(last, off), Object.assign(el("mark", "found"), { textContent: m }))
        last = off + m.length
      })
      frag.append(n.data.slice(last))
      n.replaceWith(frag)
    }
  }
  function clearMarks() {
    for (const m of document.querySelectorAll("mark.found")) m.replaceWith(m.textContent)
  }

  // ---------- the bar ----------

  const slider = $("#slider"), where = $("#where"), pgno = $("#pgno")
  // The pages showing now: one, or the two of a spread.
  const visiblePages = () => (single ? [cur] : [leftOf(cur), leftOf(cur) + 1]).filter((i) => pageAt(i))
  function updateBar() {
    const vis = visiblePages().map(pageAt)
    const labels = vis.map((x) => x.info.label).filter(Boolean)
    pgno.textContent = labels.length ? (labels.length > 1 ? `pp. ${labels.join("–")}` : `p. ${labels[0]}`) : ""
    where.textContent = (vis[vis.length - 1] && vis[vis.length - 1].info.title) || ""
    slider.max = book.pages.length - 1
    slider.value = cur
  }
  slider.addEventListener("input", () => {
    const p = pageAt(+slider.value)
    pgno.textContent = p.info.label ? `p. ${p.info.label}` : ""
    where.textContent = p.info.title
  })
  slider.addEventListener("change", () => turn(+slider.value))
  function drawTicks() {
    const n = book.pages.length - 1
    $("#ticks").innerHTML = book.partStarts.map((i, k) => `<i style="left:${((i / n) * 100).toFixed(2)}%" title="${book.partTitles[k]}"></i>`).join("")
  }

  // ---------- Hemo-chan ----------
  // Blood's mascot, drawn by her own rig: a Blood program compiled to WebAssembly that emits
  // Canvas2D commands each frame. The replay below follows replayHemoCommands on the Blood site.

  let hemoModule = null
  const hemos = []
  async function hemoRig() {
    if (!hemoModule) hemoModule = WebAssembly.compileStreaming ? WebAssembly.compileStreaming(fetch("hemo/blood_hemo_rig.wasm")).catch(async () => WebAssembly.compile(await (await fetch("hemo/blood_hemo_rig.wasm")).arrayBuffer())) : fetch("hemo/blood_hemo_rig.wasm").then((r) => r.arrayBuffer()).then((b) => WebAssembly.compile(b))
    const inst = new WebAssembly.Instance(await hemoModule, {})
    const w = inst.exports
    if (w.__wasm_call_ctors) w.__wasm_call_ctors()
    w.blood_hemo_init(((Math.random() * 0xfffffffe) >>> 0) + 1)
    const ptr = w.blood_hemo_cmd_ptr() >>> 0, cap = w.blood_hemo_cmd_cap() | 0
    let view = new Float32Array(w.memory.buffer, ptr, cap)
    return { w, cmds: () => (view.buffer === w.memory.buffer ? view : (view = new Float32Array(w.memory.buffer, ptr, cap))) }
  }
  const rgba = (r, g, b, a) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`
  function replay(c, cmds, len, awakened) {
    let i = 0, previous = -1, eyeDepth = 0, iris = null
    const grad = (g) => { const n = cmds[i++] | 0; for (let s = 0; s < n; s++) g.addColorStop(cmds[i++], rgba(cmds[i++], cmds[i++], cmds[i++], cmds[i++])); return g }
    while (i < len) {
      const op = cmds[i++] | 0
      switch (op) {
        case 1: if (eyeDepth) eyeDepth++; c.save(); break
        case 2: if (eyeDepth && --eyeDepth === 0) iris = null; c.restore(); break
        case 3:
          c.translate(cmds[i++], cmds[i++])
          // The cursed eyes: the Blood site tints them like this once Hemo-chan is "awakened".
          if (awakened && previous === 5 && cmds[i - 1] === 0) {
            eyeDepth = 1
            iris = c.createRadialGradient(0, 0, 0, 0, 0, 3.8)
            iris.addColorStop(0, "#fffad2"); iris.addColorStop(0.43, "#ffbe28"); iris.addColorStop(0.7, "#e50035"); iris.addColorStop(1, "#69051b")
            c.shadowColor = "#ff123e"; c.shadowBlur = 4
          }
          break
        case 4: c.rotate(cmds[i++]); break
        case 5: c.scale(cmds[i++], cmds[i++]); break
        case 6: c.transform(cmds[i++], cmds[i++], cmds[i++], cmds[i++], cmds[i++], cmds[i++]); break
        case 7: c.globalAlpha = cmds[i++]; break
        case 8: c.beginPath(); break
        case 9: c.moveTo(cmds[i++], cmds[i++]); break
        case 10: c.lineTo(cmds[i++], cmds[i++]); break
        case 11: c.quadraticCurveTo(cmds[i++], cmds[i++], cmds[i++], cmds[i++]); break
        case 12: c.bezierCurveTo(cmds[i++], cmds[i++], cmds[i++], cmds[i++], cmds[i++], cmds[i++]); break
        case 13: c.ellipse(cmds[i++], cmds[i++], cmds[i++], cmds[i++], cmds[i++], 0, Math.PI * 2); break
        case 14: c.arc(cmds[i++], cmds[i++], cmds[i++], cmds[i++], cmds[i++]); break
        case 15: c.closePath(); break
        case 16: c.clip(); break
        case 17: c.fillStyle = iris ?? rgba(cmds[i], cmds[i + 1], cmds[i + 2], cmds[i + 3]); i += 4; c.fill(); break
        case 18: c.fillStyle = grad(c.createRadialGradient(cmds[i++], cmds[i++], cmds[i++], cmds[i++], cmds[i++], cmds[i++])); c.fill(); break
        case 19: c.fillStyle = grad(c.createLinearGradient(cmds[i++], cmds[i++], cmds[i++], cmds[i++])); c.fill(); break
        case 20: { const rx = cmds[i++], ry = cmds[i++], rw = cmds[i++], rh = cmds[i++]; c.fillStyle = grad(c.createLinearGradient(cmds[i++], cmds[i++], cmds[i++], cmds[i++])); c.fillRect(rx, ry, rw, rh); break }
        case 21: c.strokeStyle = iris ?? rgba(cmds[i], cmds[i + 1], cmds[i + 2], cmds[i + 3]); i += 4; c.lineWidth = cmds[i++]; break
        case 22: c.stroke(); break
        case 23: c.strokeStyle = rgba(cmds[i++], cmds[i++], cmds[i++], cmds[i++]); c.lineWidth = cmds[i++]; c.stroke(); break
        default: return
      }
      previous = op
    }
  }
  async function mountHemo(slot) {
    const canvas = el("canvas")
    slot.appendChild(canvas)
    const c = canvas.getContext("2d")
    const h = { slot, rig: null, ptr: { dx: 0, dy: 0, near: 0, hover: 0 }, last: 0 }
    hemos.push(h)
    try { h.rig = await hemoRig() } catch { slot.classList.add("no-rig"); return }
    slot.addEventListener("click", (e) => { e.stopPropagation(); h.rig.w.blood_hemo_tap(performance.now() / 1000) })
    h.paint = (dt) => {
      const r = slot.getBoundingClientRect()
      const px = Math.max(1, Math.round(slot.offsetWidth * Math.min(2.5, devicePixelRatio * Math.max(1, r.width / slot.offsetWidth))))
      if (canvas.width !== px) canvas.width = canvas.height = px
      const k = px / 160
      c.setTransform(k, 0, 0, k, 30 * k, 40 * k)
      c.clearRect(-30, -40, 160, 160)
      c.lineCap = c.lineJoin = "round"
      const n = h.rig.w.blood_hemo_step(dt, h.ptr.dx, h.ptr.dy, h.ptr.hover, h.ptr.near, reduced ? 1 : 0) | 0
      replay(c, h.rig.cmds(), n, true)
    }
  }
  // She looks at the pointer while she's on a visible page.
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return
    for (const h of hemos) {
      const r = h.slot.getBoundingClientRect()
      if (!r.width) continue
      const k = h.slot.offsetWidth / r.width
      h.ptr.dx = (e.clientX - r.left - r.width / 2) * k
      h.ptr.dy = (e.clientY - r.top - r.height * 0.57) * k
      const d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height * 0.57) / r.width
      const x = Math.max(0, Math.min(1, (1.85 - d) / 1.14))
      h.ptr.near = x * x * (3 - 2 * x)
      h.ptr.hover = 1
    }
  })
  let hemoLast = 0
  function hemoFrame(now) {
    const dt = Math.min(0.05, hemoLast ? (now - hemoLast) / 1000 : 0.016)
    hemoLast = now
    for (const h of hemos) if (h.paint && bookEl.contains(h.slot)) h.paint(dt)
    requestAnimationFrame(hemoFrame)
  }

  // ---------- thumb tabs, one per part ----------

  const tabsEl = $("#tabs")
  function drawTabs() {
    const n = book.partStarts.length
    const h = Math.min(46, 680 / n)
    tabsEl.innerHTML = book.partStarts.map((i, k) => `<button type="button" class="tab" data-page="${i}" style="top:${40 + k * h}px;height:${h - 3}px" title="Part the ${ORDINALS[k]} · ${book.partTitles[k]}"><b>${roman(k + 1).toUpperCase()}</b><span>${book.partTitles[k]}</span></button>`).join("")
    tabsEl.onclick = (e) => { const t = e.target.closest(".tab"); if (t) { e.stopPropagation(); turn(+t.dataset.page) } }
  }
  function placeTabs() {
    // Every tab stays on the right edge. Parts you have read past are shaded, like worn tabs.
    const right = single ? -1 : leftOf(cur) + 1
    const at = single ? cur : Math.max(0, leftOf(cur))
    let here = -1
    book.partStarts.forEach((p, k) => { if (p <= Math.max(at, right)) here = k })
    for (const [k, t] of [...tabsEl.children].entries()) {
      const p = +t.dataset.page
      t.classList.toggle("read", p <= Math.max(at, right) && k !== here && cur > 0)
      t.classList.toggle("here", k === here && cur > 0)
    }
  }

  // ---------- the drawer: contents, bookmarks, notes ----------

  const drawer = $("#drawer"), scrim = $("#scrim")
  function openDrawer(tab) {
    if (tab) pickTab(tab)
    drawToc()
    drawMarks()
    drawer.classList.add("open")
    drawer.setAttribute("aria-hidden", "false")
    scrim.hidden = false
    const here = $(".dr-ch.here", drawer)
    if (here) here.scrollIntoView({ block: "center" })
  }
  function closeDrawer() {
    drawer.classList.remove("open")
    drawer.setAttribute("aria-hidden", "true")
    scrim.hidden = true
  }
  function pickTab(tab) {
    for (const [id, panel] of [["dt-toc", "dr-toc"], ["dt-marks", "dr-marks"]]) {
      const on = id === tab
      $("#" + id).setAttribute("aria-selected", on)
      $("#" + panel).hidden = !on
    }
  }
  function drawToc() {
    const at = single ? cur : Math.max(0, leftOf(cur) + (leftOf(cur) < 0 ? 1 : 0))
    let html = `<button type="button" class="dr-ch dr-front" data-page="${book.tocPage}"><span class="dr-name">Contents page</span><span class="dr-pg">${pageAt(book.tocPage).info.label}</span></button>`
    book.data.parts.forEach((part, k) => {
      html += `<div class="dr-part"><button type="button" data-page="${book.partStarts[k]}"><span class="dr-pn">Part ${roman(k + 1).toUpperCase()}</span> ${part.title}</button><span class="dr-sec">${part.section}</span></div>`
      for (const ch of book.chapters.filter((c) => c.part === k)) {
        const end = (book.chapters[book.chapters.indexOf(ch) + 1] || { start: book.ixStart }).start
        const hereCls = at >= ch.start && at < end ? " here" : ""
        const marked = marks.bookmarks.some((b) => b.page >= ch.start && b.page < end) || marks.notes.some((b) => b.page >= ch.start && b.page < end)
        html += `<button type="button" class="dr-ch${hereCls}" data-page="${ch.start}"><span class="dr-no">${ch.no}</span><span class="dr-name">${ch.title}</span>${marked ? `<span class="dr-dot" title="You marked this chapter"></span>` : ""}<span class="dr-pg">${pageAt(ch.start).info.label}</span></button>`
      }
    })
    html += `<div class="dr-part"><button type="button" data-page="${book.ixStart}">Index</button></div>`
    $("#dr-toc").innerHTML = html
  }
  function drawMarks() {
    const box = $("#dr-marks")
    const all = [...marks.bookmarks.map((m) => ({ ...m, kind: "bm" })), ...marks.notes.map((m) => ({ ...m, kind: "hl" }))].sort((a, b) => a.page - b.page || a.at - b.at)
    const io = `<div class="dr-io"><p>Saved only in this browser. Export a copy to keep it safe or move it to another device.</p><div><button type="button" data-io="export"${all.length ? "" : " disabled"}>Export</button><button type="button" data-io="import">Import</button></div></div>`
    if (!all.length) {
      box.innerHTML = `<div class="dr-empty"><p>Nothing is marked yet.</p><p>Click the ribbon in the top corner of a page to keep your place, or select a few words to underline them or write a note beside them.</p></div>` + io
      return
    }
    box.innerHTML = io + all.map((m) => {
      const p = pageAt(m.page)
      const where = `${p.info.label ? "p. " + p.info.label : ""}<span>${p.info.title || ""}</span>`
      const note = m.note ? `<p class="dr-note">${esc(m.note)}</p>` : ""
      if (m.kind === "bm") return `<div class="dr-mark bm-item" data-id="${m.id}"><button type="button" class="dr-go" data-page="${m.page}"><span class="dr-where"><i class="ic-bm"></i>${where}</span>${note || `<p class="dr-snip">${esc(book.text[m.page].slice(0, 110))}…</p>`}</button><button type="button" class="dr-x" data-del="${m.id}" aria-label="Remove bookmark">×</button></div>`
      return `<div class="dr-mark hl-item" data-id="${m.id}"><button type="button" class="dr-go" data-page="${m.page}" data-hl="${m.id}"><span class="dr-where"><i class="ic-hl"></i>${where}</span><q>${esc(m.quote.length > 160 ? m.quote.slice(0, 160) + "…" : m.quote)}</q>${note}</button><button type="button" class="dr-x" data-del="${m.id}" aria-label="Remove note">×</button></div>`
    }).join("")
  }
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  drawer.addEventListener("click", (e) => {
    const io = e.target.closest("[data-io]")
    if (io) { io.dataset.io === "export" ? exportMarks() : $("#import-file").click(); return }
    const del = e.target.closest("[data-del]")
    if (del) { removeMark(del.dataset.del); drawMarks(); return }
    const b = e.target.closest("[data-page]")
    if (!b) return
    const i = +b.dataset.page
    if (b.dataset.hl) afterTurn = () => flashMark(b.dataset.hl)
    closeDrawer()
    if (spreadOf(i) === spreadOf(cur)) { cur = i; updateBar(); afterTurn && afterTurn(); afterTurn = null } else turn(i)
  })
  $("#dt-toc").onclick = () => pickTab("dt-toc")
  $("#dt-marks").onclick = () => { drawMarks(); pickTab("dt-marks") }
  $("#dr-close").onclick = closeDrawer
  scrim.onclick = closeDrawer
  $("#goto").addEventListener("submit", (e) => {
    e.preventDefault()
    const n = +$("#goto-n").value
    if (!n) return
    closeDrawer()
    turn(Math.min(book.pages.length - 1, book.bodyStart + n - 1))
  })

  // ---------- bookmarks and notes ----------
  // Saved in this browser. Each mark remembers the start of its page's text, so it finds its
  // page again after the book is rebuilt with new text.

  const MARKS = "blood-book:marks:v1", SPOT = "blood-book:spot:v1"
  let marks = { bookmarks: [], notes: [] }
  const sigOf = (i) => book.text[i].slice(0, 90)
  const uid = () => Math.random().toString(36).slice(2, 10)
  function locate(m) {
    const q = m.quote ? m.quote.replace(/\s+/g, " ").trim() : ""
    const ok = (i) => book.text[i] && book.text[i].startsWith(m.sig) && (!q || book.text[i].includes(q))
    if (ok(m.page)) return m.page
    const j = book.text.findIndex((_, i) => ok(i))
    if (j >= 0) return j
    if (q) { const k = book.text.findIndex((t) => t.includes(q)); if (k >= 0) return k }
    return Math.min(m.page, book.pages.length - 1)
  }
  function loadMarks() {
    try { marks = Object.assign({ bookmarks: [], notes: [] }, JSON.parse(localStorage.getItem(MARKS) || "{}")) } catch {}
    for (const m of [...marks.bookmarks, ...marks.notes]) m.page = locate(m)
    for (const h of marks.notes) paintHighlight(h)
    refreshMarks()
  }
  function saveMarks() {
    try { localStorage.setItem(MARKS, JSON.stringify(marks)) } catch {}
    refreshMarks()
  }
  // Export writes the marks to a file; import adds a file's marks to these, skipping any already here.
  function exportMarks() {
    const data = { format: "blood-book-marks", version: 1, exported: new Date().toISOString(), bookmarks: marks.bookmarks, notes: marks.notes }
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }))
    a.download = `blood-book-notes-${data.exported.slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  async function importMarks(file) {
    let data
    try { data = JSON.parse(await file.text()) } catch { data = null }
    if (!data || data.format !== "blood-book-marks" || !Array.isArray(data.bookmarks) || !Array.isArray(data.notes)) {
      alert("That file isn't a Blood book notes export.")
      return
    }
    const have = new Set([...marks.bookmarks, ...marks.notes].map((m) => m.id))
    const fine = (m) => m && typeof m.id === "string" && !have.has(m.id) && Number.isInteger(m.page) && typeof m.sig === "string" && (m.note == null || typeof m.note === "string")
    const bms = data.bookmarks.filter(fine).map((m) => ({ id: m.id, page: m.page, sig: m.sig, note: m.note || "", at: +m.at || Date.now() }))
    const hls = data.notes.filter((m) => fine(m) && typeof m.quote === "string" && m.quote).map((m) => ({ id: m.id, page: m.page, sig: m.sig, quote: m.quote, nth: +m.nth || 0, note: m.note || "", at: +m.at || Date.now() }))
    for (const m of [...bms, ...hls]) m.page = locate(m)
    // A page holds one bookmark, so an imported one on a page already marked is dropped.
    const newBms = bms.filter((m, k) => !marks.bookmarks.some((b) => b.page === m.page) && bms.findIndex((x) => x.page === m.page) === k)
    marks.bookmarks.push(...newBms)
    marks.notes.push(...hls)
    for (const h of hls) paintHighlight(h)
    saveMarks()
    const n = newBms.length + hls.length
    alert(n ? `Added ${n} ${n === 1 ? "mark" : "marks"}.` : "Everything in that file is already here.")
  }
  $("#import-file").addEventListener("change", (e) => {
    const f = e.target.files[0]
    e.target.value = ""
    if (f) importMarks(f)
  })
  function saveSpot() { try { localStorage.setItem(SPOT, String(cur)) } catch {} }
  function refreshMarks() {
    for (const p of book.pages) p.classList.remove("marked")
    for (const b of marks.bookmarks) pageAt(b.page)?.classList.add("marked")
    const n = marks.bookmarks.length + marks.notes.length
    const count = $("#mark-count")
    count.hidden = !n
    count.textContent = n
    updateMarkButton()
    if (drawer.classList.contains("open")) { drawMarks(); drawToc() }
  }
  // The bar's bookmark button marks the right-hand page, or the only one showing.
  const markTarget = () => { const v = visiblePages().filter((i) => pageAt(i).querySelector(".bm")); return v.length ? v[v.length - 1] : -1 }
  function updateMarkButton() {
    const t = markTarget()
    const on = visiblePages().some((i) => marks.bookmarks.some((b) => b.page === i))
    $("#b-mark").setAttribute("aria-pressed", on)
    $("#b-mark").disabled = t < 0
  }
  function toggleBookmark(i, anchor) {
    const have = marks.bookmarks.find((b) => b.page === i)
    if (have) return editNote(have, "bm", anchor)
    const m = { id: uid(), page: i, sig: sigOf(i), note: "", at: Date.now() }
    marks.bookmarks.push(m)
    saveMarks()
    const page = pageAt(i)
    page.classList.add("just-marked")
    setTimeout(() => page.classList.remove("just-marked"), 900)
    editNote(m, "bm", anchor, true)
  }
  function removeMark(id) {
    const h = marks.notes.find((m) => m.id === id)
    if (h) unpaintHighlight(h)
    marks.bookmarks = marks.bookmarks.filter((m) => m.id !== id)
    marks.notes = marks.notes.filter((m) => m.id !== id)
    saveMarks()
  }

  // Text positions inside a page body, so a highlight can be found again by its quote.
  function textNodes(root) {
    const out = []
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    while (w.nextNode()) out.push(w.currentNode)
    return out
  }
  function paintHighlight(h) {
    const body = $(".pg-body", pageAt(h.page))
    if (!body) return
    const nodes = textNodes(body)
    const full = nodes.map((n) => n.data).join("")
    let at = -1
    for (let k = 0, from = 0; k <= (h.nth || 0); k++) { at = full.indexOf(h.quote, from); if (at < 0) break; from = at + 1 }
    if (at < 0) at = full.indexOf(h.quote)
    if (at < 0) return
    const end = at + h.quote.length
    let pos = 0
    const spans = []
    for (const n of nodes) {
      const s = pos, e = pos + n.data.length
      pos = e
      if (e <= at || s >= end) continue
      spans.push([n, Math.max(0, at - s), Math.min(n.data.length, end - s)])
    }
    spans.forEach(([n, a, b], k) => {
      if (!n.data.slice(a, b).trim() && spans.length > 1) return
      const r = document.createRange()
      r.setStart(n, a)
      r.setEnd(n, b)
      const m = el("mark", "hl" + (h.note ? " has-note" : "") + (k === spans.length - 1 ? " hl-end" : ""))
      m.dataset.hl = h.id
      r.surroundContents(m)
    })
  }
  function unpaintHighlight(h) {
    for (const m of book.pages[h.page].querySelectorAll(`mark.hl[data-hl="${h.id}"]`)) m.replaceWith(...m.childNodes)
    $(".pg-body", book.pages[h.page])?.normalize()
  }
  function repaintHighlight(h) { unpaintHighlight(h); paintHighlight(h) }
  function flashMark(id) {
    for (const m of document.querySelectorAll(`mark.hl[data-hl="${id}"]`)) { m.classList.remove("flash"); void m.offsetWidth; m.classList.add("flash") }
  }

  // The note card.
  const noteBox = $("#note"), noteText = $("#nt-text")
  let editing = null
  function editNote(m, kind, anchor, fresh) {
    editing = { m, kind }
    const p = pageAt(m.page)
    $("#nt-title").innerHTML = kind === "bm" ? `${fresh ? "Bookmarked" : "Bookmark"} · ${p.info.label ? "p. " + p.info.label : p.info.title}` : `Note · ${p.info.label ? "p. " + p.info.label : ""}`
    $("#nt-quote").hidden = kind === "bm"
    $("#nt-quote").textContent = m.quote || ""
    $("#nt-del").textContent = kind === "bm" ? "Remove bookmark" : "Remove"
    noteText.value = m.note || ""
    noteText.placeholder = kind === "bm" ? "Add a note to this bookmark, if you like…" : "Write in the margin…"
    noteBox.hidden = false
    const r = (anchor || bookEl).getBoundingClientRect()
    const w = noteBox.offsetWidth, h = noteBox.offsetHeight
    let x = r.left + r.width / 2 - w / 2, y = r.bottom + 10
    if (y + h > innerHeight - 70) y = r.top - h - 10
    noteBox.style.left = Math.max(10, Math.min(innerWidth - w - 10, x)) + "px"
    noteBox.style.top = Math.max(10, y) + "px"
    setTimeout(() => noteText.focus(), 30)
  }
  function closeNote(save) {
    if (!editing) return
    if (save) {
      editing.m.note = noteText.value.trim()
      if (editing.kind === "hl") repaintHighlight(editing.m)
      saveMarks()
    }
    editing = null
    noteBox.hidden = true
  }
  $("#nt-save").onclick = () => closeNote(true)
  $("#nt-close").onclick = () => closeNote(true)
  $("#nt-del").onclick = () => { const id = editing.m.id; editing = null; noteBox.hidden = true; removeMark(id) }
  noteText.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); closeNote(true) }
    if (e.key === "Escape") { e.preventDefault(); closeNote(true) }
  })
  document.addEventListener("pointerdown", (e) => {
    if (editing && !noteBox.contains(e.target) && !e.target.closest(".bm, mark.hl, #b-mark, #seltool")) closeNote(true)
  }, true)

  // Selecting text offers to underline it or write a note.
  const selTool = $("#seltool")
  let selInfo = null
  function checkSelection() {
    const sel = getSelection()
    if (!sel.rangeCount || sel.isCollapsed || busy) { selTool.hidden = true; selInfo = null; return }
    const r = sel.getRangeAt(0)
    const body = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer.closest(".pg-body") : r.commonAncestorContainer.parentElement.closest(".pg-body")
    const quote = r.toString()
    if (!body || !bookEl.contains(body) || !quote.trim() || quote.length > 1200) { selTool.hidden = true; selInfo = null; return }
    const page = body.closest(".page")
    const pre = document.createRange()
    pre.setStart(body, 0)
    pre.setEnd(r.startContainer, r.startOffset)
    const before = pre.toString().length
    const full = body.textContent
    let nth = 0, from = 0, k
    while ((k = full.indexOf(quote, from)) >= 0 && k < before) { nth++; from = k + 1 }
    selInfo = { page: +page.dataset.i, quote, nth }
    // In a code listing the bubble sits outside the whole listing, so it never covers a line of code.
    const fig = (r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement).closest("figure.code")
    const rect = r.getBoundingClientRect(), box = fig ? fig.getBoundingClientRect() : rect
    selTool.hidden = false
    selTool.style.left = Math.max(8, Math.min(innerWidth - selTool.offsetWidth - 8, rect.left + rect.width / 2 - selTool.offsetWidth / 2)) + "px"
    const above = box.top - selTool.offsetHeight - 10
    const below = selTool.offsetHeight + 10 + box.bottom <= innerHeight - $("#bar").offsetHeight
    const flip = above < 8 && below
    selTool.classList.toggle("below", flip)
    selTool.style.top = (flip ? box.bottom + 10 : Math.max(8, above)) + "px"
  }
  document.addEventListener("selectionchange", () => { clearTimeout(checkSelection.t); checkSelection.t = setTimeout(checkSelection, 160) })
  selTool.addEventListener("pointerdown", (e) => e.preventDefault())
  selTool.addEventListener("click", (e) => {
    const b = e.target.closest("button")
    if (!b || !selInfo) return
    const h = { id: uid(), page: selInfo.page, sig: sigOf(selInfo.page), quote: selInfo.quote, nth: selInfo.nth, note: "", at: Date.now() }
    getSelection().removeAllRanges()
    selTool.hidden = true
    marks.notes.push(h)
    paintHighlight(h)
    saveMarks()
    if (b.dataset.act === "note") editNote(h, "hl", document.querySelector(`mark.hl[data-hl="${h.id}"]`))
  })

  // Hovering a note shows it, in ink, without opening anything.
  const peek = $("#peek")
  bookEl.addEventListener("pointerover", (e) => {
    const m = e.target.closest && e.target.closest("mark.hl.has-note")
    if (!m) { peek.hidden = true; return }
    const h = marks.notes.find((x) => x.id === m.dataset.hl)
    if (!h || !h.note || editing) return
    peek.textContent = h.note
    peek.hidden = false
    const r = m.getBoundingClientRect()
    peek.style.left = Math.max(8, Math.min(innerWidth - peek.offsetWidth - 8, r.left)) + "px"
    peek.style.top = (r.bottom + 6 + peek.offsetHeight > innerHeight - 70 ? r.top - peek.offsetHeight - 6 : r.bottom + 6) + "px"
  })

  function onShow() {
    placeTabs()
    updateMarkButton()
    peek.hidden = true
  }

  // ---------- running the examples ----------
  // Blood programs with `pub fn main` have a Run button. The editor sends the code to the playground compiler (/api/build),
  // which builds it to WebAssembly, and it runs here in a worker, like the docs playground.
  // Examples without main are tests; the book doesn't run those.

  const runner = $("#runner"), rSrc = $("#r-src"), rHl = $("#r-hl"), rOut = $("#r-out"), rStatus = $("#r-status")
  let rSnip = null
  const hlBlood = (t) => esc(t)
    .replace(/(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*")|(@\w+)|\b(\d[\d_]*(?:\.\d+)?(?:[iuf]\d+)?)\b|\b(namespace|pub|priv|fn|struct|enum|type|where|service|layer|provide|needs|fails|fail|try|catch|match|if|else|is|let|for|in|while|loop|continue|break|return|test|assert|mut|move|view|linear|impl|trait|const|defer|scope|fork|race|all|true|false|requires|ensures|self)\b|\b([A-Z]\w*|u8|u16|u32|u64|i8|i16|i32|i64|f32|f64|bool|str)\b/g,
      (m, c, s, a, n, k, ty) => c ? `<span class="t-com">${c}</span>` : s ? `<span class="t-str">${s}</span>` : a ? `<span class="t-attr">${a}</span>` : n ? `<span class="t-num">${n}</span>` : k ? `<span class="t-kw">${k}</span>` : `<span class="t-ty">${ty}</span>`) + "\n"
  const paintSrc = () => { rHl.innerHTML = hlBlood(rSrc.value) }
  rSrc.addEventListener("input", () => { paintSrc(); $("#r-reset").disabled = rSrc.value === rSnip.code })
  rSrc.addEventListener("scroll", () => { rHl.parentElement.scrollTop = rSrc.scrollTop; rHl.parentElement.scrollLeft = rSrc.scrollLeft })
  rSrc.addEventListener("keydown", (e) => {
    if (e.key === "Tab") { e.preventDefault(); document.execCommand("insertText", false, "    ") }
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); runIt() }
    if (e.key === "Escape") { e.preventDefault(); closeRunner() }
  })
  function openRunner(i, fig) {
    rSnip = book.data.snippets[i]
    const p = fig.closest(".page")
    $("#r-title").textContent = rSnip.title || `An incantation from ${p.info.label ? "p. " + p.info.label : p.info.title}`
    rSrc.value = rSnip.code
    paintSrc()
    $("#r-reset").disabled = true
    rOut.textContent = ""
    rOut.className = "r-out"
    rStatus.textContent = "Press Run to hear what it prints."
    runner.hidden = false
    scrim.hidden = false
    setTimeout(() => rSrc.focus(), 30)
  }
  function closeRunner() { runner.hidden = true; if (!drawer.classList.contains("open")) scrim.hidden = true }
  $("#r-close").onclick = closeRunner
  $("#r-reset").onclick = () => { rSrc.value = rSnip.code; paintSrc(); $("#r-reset").disabled = true; rSrc.focus() }
  $("#r-run").onclick = () => runIt()
  scrim.addEventListener("click", () => { if (!runner.hidden) closeRunner() })

  const WORKER = `onmessage = async (e) => {
    let mem, buf = ''
    const flush = () => { if (buf) { postMessage({ out: buf }); buf = '' } }
    class Exit { constructor(c) { this.code = c } }
    const imports = { env: new Proxy({ write: (fd, p, n) => { buf += new TextDecoder().decode(new Uint8Array(mem.buffer, p >>> 0, n >>> 0)); if (buf.length > 4096) flush(); return n } }, { get: (t, k) => t[k] || (() => { throw new Error('the program called ' + String(k) + ', which the book does not provide') }) }),
      wasi_snapshot_preview1: new Proxy({ proc_exit: (c) => { throw new Exit(c) },
        fd_write: (fd, iov, n, out) => { const v = new DataView(mem.buffer); let total = 0
          for (let i = 0; i < n; i++) { const p = v.getUint32(iov + i * 8, true), l = v.getUint32(iov + i * 8 + 4, true); buf += new TextDecoder().decode(new Uint8Array(mem.buffer, p, l)); total += l }
          v.setUint32(out, total, true); if (buf.length > 4096) flush(); return 0 } }, { get: (t, k) => t[k] || (() => 52) }) }
    try {
      const { instance } = await WebAssembly.instantiate(e.data, imports)
      mem = instance.exports.memory
      try { instance.exports._start(); flush(); postMessage({ code: 0 }) }
      catch (x) { flush(); if (x instanceof Exit) postMessage({ code: x.code }); else postMessage({ code: 101, err: String(x.message || x) }) }
    } catch (x) { postMessage({ code: -1, err: String(x.message || x) }) }
  }`
  let workerUrl
  function runWasm(bytes, onOut) {
    workerUrl ||= URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" }))
    return new Promise((resolve) => {
      const w = new Worker(workerUrl)
      const stop = setTimeout(() => { w.terminate(); resolve({ code: 124, err: "stopped after 5 seconds" }) }, 5000)
      w.onmessage = (e) => {
        if (e.data.out) return onOut(e.data.out)
        clearTimeout(stop); w.terminate(); resolve(e.data)
      }
      w.postMessage(bytes, [bytes])
    })
  }
  let running = false
  async function runIt() {
    if (running) return
    running = true
    const btn = $("#r-run")
    btn.disabled = true
    rOut.className = "r-out"
    rOut.textContent = ""
    rStatus.textContent = "The candle gutters. The compiler is reading…"
    runner.classList.add("busy")
    const src = rSrc.value === rSnip.code && rSnip.compiled ? rSnip.compiled : rSrc.value
    try {
      // The docs site's playground compiler: 200 with the wasm module, or an error text (422 when
      // the checker refuses the program). From /book/ this is /api/build.
      const res = await fetch("../api/build", { method: "POST", body: src })
      const r = res.ok ? { kind: "wasm", bytes: await res.arrayBuffer() } : { kind: "refused", text: await res.text(), status: res.status }
      if (r.kind === "refused") {
        rOut.classList.add("bad")
        rOut.textContent = r.text || `the server answered ${r.status}`
        rStatus.textContent = r.status === 422 ? "The checker refused it." : r.status === 503 ? "The compiler is busy. Try again in a moment." : r.status === 413 ? "That program is too long for the compiler (32 KB at most)." : "The book could not compile it."
      } else if (r.kind === "wasm") {
        rStatus.textContent = "It runs…"
        const done = await runWasm(r.bytes, (t) => { rOut.textContent += t })
        if (done.code === 0) { rStatus.textContent = "It ran, and it returned."; rOut.classList.add("good") }
        else {
          rOut.classList.add("bad")
          rOut.textContent += (rOut.textContent ? "\n" : "") + (done.err || `exit ${done.code}`) + (done.code === 101 && !done.err ? " (a trap: overflow, an index out of bounds or a broken contract)" : "")
          rStatus.textContent = done.code === 101 ? "It trapped." : `It exited with ${done.code}.`
        }
        if (!rOut.textContent) rOut.textContent = "(it printed nothing)"
      } else {
        rOut.textContent = r.text || ""
        if (r.ok) { rOut.classList.add("good"); rStatus.textContent = `${r.passed} of ${r.picked} test${r.picked === 1 ? "" : "s"} passed. It is absolved.` }
        else if (!r.picked) { rStatus.textContent = "There were no tests to run. Add a test block, or a pub fn main."; }
        else { rOut.classList.add("bad"); rStatus.textContent = `${r.failed} failed${r.refused ? `, ${r.refused} refused` : ""}, ${r.passed} passed.` }
      }
    } catch (e) {
      rOut.classList.add("bad")
      rOut.textContent = String(e.message || e)
      rStatus.textContent = "The book could not reach its compiler."
    } finally {
      running = false
      btn.disabled = false
      runner.classList.remove("busy")
    }
  }
  function addRunButtons() {
    for (const p of book.pages) for (const fig of p.querySelectorAll("figure.code[data-run]")) {
      // Only the first part of a listing that spans pages gets the button.
      if (fig.classList.contains("cont")) continue
      const sn = book.data.snippets[+fig.dataset.run]
      if (!/\bpub fn main\s*\(/.test(sn.compiled || sn.code)) {
        const n = el("span", "run-note", "test it with <code>blood test</code>")
        n.title = "The book only runs programs with a pub fn main. Run tests on your own machine."
        fig.appendChild(n)
        continue
      }
      const b = el("button", "run-btn", `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4l10 6-10 6z"/></svg>Run`)
      b.type = "button"
      b.title = "Edit and run this example"
      b.dataset.run = fig.dataset.run
      fig.appendChild(b)
    }
  }

  // ---------- input ----------

  function wire() {
    $("#z-in").onclick = () => zoomStep(1)
    $("#z-out").onclick = () => zoomStep(-1)
    $("#z-fit").onclick = () => setZoom(1)
    // Pinching a trackpad, or Ctrl and the wheel, zooms the book instead of the whole page.
    stage.addEventListener("wheel", (e) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      const now = performance.now()
      if (now - (wire.zt || 0) < 140) return
      wire.zt = now
      zoomStep(e.deltaY < 0 ? 1 : -1)
    }, { passive: false })
    $("#b-prev").onclick = prev
    $("#b-next").onclick = next
    $("#b-menu").onclick = () => (drawer.classList.contains("open") ? closeDrawer() : openDrawer("dt-toc"))
    $("#b-notes").onclick = () => openDrawer("dt-marks")
    $("#b-search").onclick = openSearch
    $("#b-mark").onclick = (e) => { const t = markTarget(); if (t >= 0) toggleBookmark(t, e.currentTarget) }
    document.addEventListener("keydown", (e) => {
      if (!sBox.hidden) { if (e.key === "Escape") closeSearch(); return }
      if (!runner.hidden) { if (e.key === "Escape") closeRunner(); return }
      if (e.key === "Escape") { if (drawer.classList.contains("open")) closeDrawer(); selTool.hidden = true; return }
      if (e.target.matches("input, textarea") || e.metaKey || e.ctrlKey && e.key !== "k" || e.altKey) return
      const k = e.key
      if (k === "ArrowRight" || k === "PageDown" || k === " " && !e.shiftKey) { e.preventDefault(); next() }
      else if (k === "ArrowLeft" || k === "PageUp" || k === " " && e.shiftKey) { e.preventDefault(); prev() }
      else if (k === "Home") turn(0)
      else if (k === "End") turn(book.pages.length - 1)
      else if (k === "+" || k === "=") zoomStep(1)
      else if (k === "-" || k === "_") zoomStep(-1)
      else if (k === "0") setZoom(1)
      else if (k === "m" || k === "M") $("#b-menu").click()
      else if (k === "c" || k === "C") go("contents")
      else if (k === "i" || k === "I") go("index")
      else if (k === "b" || k === "B") $("#b-mark").click()
      else if (k === "n" || k === "N") openDrawer("dt-marks")
      else if (k === "/" || (e.ctrlKey && k === "k")) { e.preventDefault(); openSearch() }
    })

    // Click a page to turn it. Take it by its outer edge, or anywhere on a touch screen, and drag.
    let press = null, drag = null, dragged = false
    const W = () => PAGE_W * +getComputedStyle(bookEl).getPropertyValue("--s")
    bookEl.addEventListener("pointerdown", (e) => {
      dragged = false
      if (e.button !== 0 || busy || e.target.closest("a, button:not(.zone), mark.hl, input, textarea, .hemo, pre")) return
      const page = e.target.closest(".page") || e.target.closest(".side")?.querySelector(".slot > .page")
      if (!page) return
      const r = page.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const verso = page.classList.contains("verso") && !single
      const edge = (e.pointerType === "touch" && zoom <= 1) || page.classList.contains("cover") || page.classList.contains("backcover") || (verso ? x < 0.22 : x > 0.78) || (single && x < 0.22)
      press = { x: e.clientX, y: e.clientY, t: performance.now(), page, verso, edge, hadSel: !getSelection().isCollapsed, id: e.pointerId, back: single ? x < 0.5 : verso }
      if (edge) { e.preventDefault(); bookEl.setPointerCapture(e.pointerId) }
    })
    bookEl.addEventListener("pointermove", (e) => {
      if (!press || !press.edge || e.pointerId !== press.id) return
      const dx = e.clientX - press.x
      if (!drag) {
        if (busy) return
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - press.y)) return
        const back = single ? dx > 0 : press.verso
        const target = back ? (single ? cur - 1 : leftOf(cur) - 1) : (single ? cur + 1 : leftOf(cur) + 2)
        if (target < 0 || target >= book.pages.length || (back ? dx < 0 : dx > 0)) return
        getSelection().removeAllRanges()
        busy = true
        drag = { f: startFlip(target), target, back, p: 0, v: 0, lt: performance.now(), lp: 0 }
        dragged = true
      }
      // In a spread the page turns about the spine, so its free edge follows the pointer.
      const w = W()
      let p
      if (single) p = Math.abs(dx) / w
      else {
        const spine = bookEl.querySelector(".side.right").getBoundingClientRect().left
        const rel = drag.back ? (spine - e.clientX) / w : (e.clientX - spine) / w
        p = Math.acos(Math.max(-1, Math.min(1, rel))) / Math.PI
      }
      const now = performance.now()
      drag.v = (p - drag.lp) / Math.max(1, now - drag.lt)
      drag.lp = p; drag.lt = now
      drag.p = Math.max(0, Math.min(1, p))
      drag.f.set(drag.p)
    })
    const release = (e) => {
      if (!press || e.pointerId !== press.id) return
      press = null
      if (!drag) return
      const d = drag
      drag = null
      const commit = e.type !== "pointercancel" && (d.p > 0.5 || d.v > 0.0015)
      animateFlip(d.f, d.p, commit ? 1 : 0, 260 + 500 * (commit ? 1 - d.p : d.p), () => landed(d.f, commit))
    }
    bookEl.addEventListener("pointerup", release)
    bookEl.addEventListener("pointercancel", release)

    bookEl.addEventListener("click", (e) => {
      const a = e.target.closest("a")
      if (a) {
        if (a.dataset.go) { e.preventDefault(); go(a.dataset.go) }
        else if (a.dataset.page) { e.preventDefault(); turn(+a.dataset.page) }
        return
      }
      const rb = e.target.closest(".run-btn")
      if (rb) { e.stopPropagation(); return openRunner(+rb.dataset.run, rb.closest("figure")) }
      const bm = e.target.closest(".bm")
      if (bm) { e.stopPropagation(); return toggleBookmark(+bm.closest(".page").dataset.i, bm) }
      const hl = e.target.closest("mark.hl")
      if (hl) { const h = marks.notes.find((x) => x.id === hl.dataset.hl); if (h) editNote(h, "hl", hl); return }
      if (e.target.closest(".cover-hint")) return turn(spot > 2 && cur === 0 ? spot : 1)
      if (!dragged && e.target.closest(".zone.next")) return next()
      if (!dragged && e.target.closest(".zone.prev")) return prev()
      if (dragged || busy || editing || !getSelection().isCollapsed || e.target.closest(".tabs")) return
      const page = e.target.closest(".page")
      if (!page) return
      if (single) {
        const r = page.getBoundingClientRect()
        return (e.clientX - r.left) / r.width < 0.3 ? prev() : next()
      }
      if (page.classList.contains("recto")) next()
      else prev()
    })
    addEventListener("resize", () => { clearTimeout(wire.t); wire.t = setTimeout(layout, 80) })
    addEventListener("hashchange", () => { const h = decodeURIComponent(location.hash.slice(1)); if (h && h !== hashFor(cur)) go(h) })
  }

  // ---------- start ----------

  let spot = 0
  async function start() {
    const res = await fetch("book.json")
    const data = await res.json()
    await Promise.all(["400 15px 'EB Garamond'", "italic 400 15px 'EB Garamond'", "600 15px 'EB Garamond'", "400 15px 'IM Fell English'", "italic 400 15px 'IM Fell English'", "400 15px 'IM Fell English SC'", "400 12px 'Courier Prime'", "700 12px 'Courier Prime'", "italic 400 12px 'Courier Prime'", "400 18px Caveat"].map((f) => document.fonts.load(f)))
    await document.fonts.ready
    await new Promise((r) => setTimeout(r, 30))
    const t0 = performance.now()
    build(data)
    book.data = data
    measure.remove()
    console.log(`laid out ${book.pages.length} pages in ${Math.round(performance.now() - t0)} ms`)
    loadMarks()
    addRunButtons()
    try { spot = +localStorage.getItem(SPOT) || 0 } catch {}
    if (spot > 2 && spot < book.pages.length) {
      const hint = $(".cover-hint", book.pages[0])
      hint.innerHTML = `Continue reading <small>${pageAt(spot).info.label ? "from p. " + pageAt(spot).info.label : ""}</small>`
    }
    drawTabs()
    drawTicks()
    wire()
    const h = decodeURIComponent(location.hash.slice(1))
    layout()
    if (h) {
      if (/^p\d+$/.test(h)) show(+h.slice(1))
      else if (h === "contents") show(book.tocPage)
      else if (book.anchors.has(h) || book.anchors.has(h.split("--")[0])) show(book.anchors.get(h) ?? book.anchors.get(h.split("--")[0]))
    }
    for (const slot of document.querySelectorAll("[data-hemo]")) mountHemo(slot)
    for (const p of book.pages) for (const slot of p.querySelectorAll("[data-hemo]")) if (!hemos.some((x) => x.slot === slot)) mountHemo(slot)
    requestAnimationFrame(hemoFrame)
    document.body.classList.add("ready")
    setTimeout(() => $("#loading").remove(), 1200)
  }
  start().catch((e) => {
    $("#loading .ld-text").textContent = "The book would not open: " + e.message
    console.error(e)
  })
})()
